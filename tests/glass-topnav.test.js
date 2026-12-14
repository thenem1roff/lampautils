/* Glass (test): top navigation defaults, order and submenu return focus. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass.js'),'utf8');
const focus=source.slice(source.indexOf('    function settingsReturnIndex('),source.indexOf('    // Standard Lampa top-level settings sections'));
const order=source.slice(source.indexOf('    function getStoredTopnavActions('),source.indexOf('    function syncGlareClass('));
function fixture(realStorage=false){
  const rows=['about','performance','agnative_open_topnav_settings','size','agnative_open_hero_settings','cache','agnative_open_settings_hide'].map(name=>({getAttribute:()=>name}));
  const calls=[], map={}, tasks=[];
  let synced=0, patched=0;
  const Lampa={Settings:{create:(name,params)=>calls.push({name,params})},Storage:{get:(k,d)=>Object.hasOwn(map,k)?map[k]:(realStorage?(d||''):d),set:(k,v)=>map[k]=v}};
  const window={Lampa};
  const funcs=new Function('window','Lampa','qsa','SETTINGS_COMPONENT','TOPNAV_SETTINGS_COMPONENT','HERO_SETTINGS_COMPONENT','SETTINGS_HIDE_COMPONENT','ADVANCED_COMPONENT','SERVICE_COMPONENT','TOPNAV_ITEMS_KEY','topnavSettingsOpen','schedulePatch','setTimeout','getAvailableTopnavItems','t',focus+order+';return {openTopnavSettingsSection,openHeroSettingsSection,openSettingsHideSection,getStoredTopnavActions,setStoredTopnavActions,syncTopnavPositions};')(
    window,Lampa,sel=>sel==='.settings__body .selector'?rows:[],'parent','top','hero','hide','appearance','service','items',false,()=>patched++,fn=>tasks.push(fn),
    ()=>['main','movie','cartoon','tv','anime'].map(action=>({action})),x=>x);
  return {calls,map,tasks,funcs,patched:()=>patched};
}
test('default menu is main movie cartoon tv and other items hidden',()=>{
  const f=fixture();assert.deepEqual(f.funcs.getStoredTopnavActions(),['main','movie','cartoon','tv']);
  f.funcs.syncTopnavPositions();assert.equal(f.map.agnative_topnav_item_cartoon,'p3');assert.equal(f.map.agnative_topnav_item_tv,'p4');assert.equal(f.map.agnative_topnav_item_anime,'off');
});
test('existing custom order remains and shifted selector values stay in sync',()=>{
  const f=fixture();f.funcs.setStoredTopnavActions(['tv','anime','movie']);
  assert.deepEqual(f.funcs.getStoredTopnavActions(),['tv','anime','movie']);
  assert.equal(f.map.agnative_topnav_item_tv,'p1');assert.equal(f.map.agnative_topnav_item_movie,'p3');assert.equal(f.map.agnative_topnav_item_main,'off');
});
test('all three submenus restore their own parent row',()=>{
  for(const [method,child,index] of [['openTopnavSettingsSection','top',2],['openHeroSettingsSection','hero',4],['openSettingsHideSection','hide',6]]){
    const f=fixture();f.funcs[method]();f.tasks.shift()();assert.equal(f.calls[0].name,child);f.calls[0].params.onBack();
    assert.deepEqual(f.calls[1],{name:child==='hide'?'service':'appearance',params:{last_index:index}});
  }
});
test('removed topnav controls and obsolete helpers are absent',()=>{
  assert.equal(/TOPNAV_ENABLE_KEY|TOPNAV_ICONS_ORDER_KEY|topnavEnabled\(|getTopnavIconsOrder\(|removeTopnavUi\(/.test(source),false);
  assert.equal(source.includes('var endDefs = [searchDef, menuDef, favoriteDef];'),true);
});

test('profile icon and its dedicated handlers are removed',()=>{
  assert.equal(/ensureProfileButton|triggerProfile|iconProfile|getProfileButtonHtml|agnative-topnav-right__profile/.test(source),false);
});
test('reload always ends top navigation actions, after settings when present',()=>{
  const code=source.slice(source.indexOf("      var searchDef ="),source.indexOf("      syncTopnavSize();\n      registerTopnavController(shell);"));
  for(const panel of [false,true]){
    const buttons=[], calls=[];
    const handler=new Function('window',source.slice(source.indexOf('    function triggerReload('),source.indexOf('    function triggerSettings('))+';return triggerReload;')({location:{reload:()=>calls.push('reload')}});
    new Function('iconSearch','iconMenu','iconFavorite','iconSettings','iconReload','triggerSearch','triggerLeftdock','triggerFavorite','triggerSettings','triggerReload','controlPanelEnabled','t','rightWrap','buildIconButton',code)(
      ()=>'',()=>'',()=>'',()=>'',()=>'',()=>{},()=>calls.push('menu'),()=>{},()=>{},handler,()=>panel,x=>x,{appendChild:b=>buttons.push(b)},d=>d);
    assert.deepEqual(buttons.map(b=>b.role),panel?['search','menu','favorite','reload']:['search','menu','favorite','settings','reload']);
    buttons[1].handler();buttons[buttons.length-1].handler();assert.deepEqual(calls,['menu','reload']);
  }
});

test('native Lampa missing key, empty string and stale row defaults are corrected',()=>{
  const f=fixture(true);
  for(const raw of [undefined,'','   ']){
    if(raw===undefined) delete f.map.items; else f.map.items=raw;
    for(const action of ['main','movie','cartoon','tv']) f.map['agnative_topnav_item_'+action]='off';
    assert.deepEqual(f.funcs.getStoredTopnavActions(),['main','movie','cartoon','tv']);
    f.funcs.syncTopnavPositions();
    for(const [i,action] of ['main','movie','cartoon','tv'].entries()) assert.equal(f.map['agnative_topnav_item_'+action],'p'+(i+1));
  }
});
test('intentionally empty saved menu stays empty',()=>{
  const f=fixture(true);
  for(const raw of [[], '[]']){
    f.map.items=raw;
    assert.deepEqual(f.funcs.getStoredTopnavActions(),[]);
    f.funcs.syncTopnavPositions();
    assert.equal(f.map.agnative_topnav_item_main,'off');
  }
});

/* Glass (test): top navigation defaults, order and submenu return focus. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass-duplicate.js'),'utf8');
const focus=source.slice(source.indexOf('    function settingsReturnIndex('),source.indexOf('    // Standard Lampa top-level settings sections'));
const order=source.slice(source.indexOf('    function getStoredTopnavActions('),source.indexOf('    function syncGlareClass('));
function fixture(realStorage=false){
  const rows=['about','performance','agnative_open_topnav_settings','size','agnative_open_hero_settings','cache','agnative_open_settings_hide','agnative_open_advanced','agnative_open_service'].map(name=>({getAttribute:()=>name}));
  const calls=[], map={}, tasks=[];
  let synced=0, patched=0;
  const Lampa={Settings:{create:(name,params)=>calls.push({name,params})},Storage:{get:(k,d)=>Object.hasOwn(map,k)?map[k]:(realStorage?(d||''):d),set:(k,v)=>map[k]=v}};
  const window={Lampa};
  const funcs=new Function('window','Lampa','qsa','SETTINGS_COMPONENT','TOPNAV_SETTINGS_COMPONENT','HERO_SETTINGS_COMPONENT','SETTINGS_HIDE_COMPONENT','ADVANCED_COMPONENT','SERVICE_COMPONENT','TOPNAV_ITEMS_KEY','topnavSettingsOpen','schedulePatch','setTimeout','getAvailableTopnavItems','t',focus+order+';return {openSettingsSection,openTopnavSettingsSection,openSettingsHideSection,getStoredTopnavActions,setStoredTopnavActions,syncTopnavPositions};')(
    window,Lampa,sel=>sel==='.settings__body .selector'?rows:[],'parent','top','hero','hide','appearance','service','items',false,()=>patched++,fn=>tasks.push(fn),
    ()=>['main','movie','cartoon','tv','anime'].map(action=>({action})),x=>x);
  return {calls,map,tasks,funcs,patched:()=>patched};
}
test('default menu is main movie cartoon tv and other items hidden',()=>{
  const f=fixture();assert.deepEqual(f.funcs.getStoredTopnavActions(),['main','movie','cartoon','tv']);
  f.funcs.syncTopnavPositions();assert.equal(f.map.agnative_duplicate_topnav_item_cartoon,'p3');assert.equal(f.map.agnative_duplicate_topnav_item_tv,'p4');assert.equal(f.map.agnative_duplicate_topnav_item_anime,'off');
});
test('existing custom order remains and shifted selector values stay in sync',()=>{
  const f=fixture();f.funcs.setStoredTopnavActions(['tv','anime','movie']);
  assert.deepEqual(f.funcs.getStoredTopnavActions(),['tv','anime','movie']);
  assert.equal(f.map.agnative_duplicate_topnav_item_tv,'p1');assert.equal(f.map.agnative_duplicate_topnav_item_movie,'p3');assert.equal(f.map.agnative_duplicate_topnav_item_main,'off');
});
test('both submenus restore their own parent row',()=>{
  for(const [method,child,index] of [['openTopnavSettingsSection','top',2],['openSettingsHideSection','hide',6]]){
    const f=fixture();f.funcs[method]();f.tasks.shift()();assert.equal(f.calls[0].name,child);f.calls[0].params.onBack();
    assert.deepEqual(f.calls[1],{name:child==='hide'?'service':'appearance',params:{last_index:index}});
  }
});
test('removed topnav controls and obsolete helpers are absent',()=>{
  assert.equal(/TOPNAV_ENABLE_KEY|TOPNAV_ICONS_ORDER_KEY|topnavEnabled\(|getTopnavIconsOrder\(|removeTopnavUi\(/.test(source),false);
  assert.equal(source.includes('var endDefs = [searchDef];'),true);
});

test('CUB profile remains a native selector beside a single clock and respects native visibility',()=>{
  const text=source.slice(source.indexOf('    function ensureRightDock('),source.indexOf('    function clockDigits('));
  const make=()=>({children:[],appendChild(el){if(el.parentNode)el.parentNode.children=el.parentNode.children.filter(c=>c!==el);this.children.push(el);el.parentNode=this;}});
  const native=make(),head=make(); let actions=null;
  const walk=(el,fn)=>fn(el)?el:el.children.map(c=>walk(c,fn)).find(Boolean)||null;
  const qs=(key,root)=>key==='.head__actions'?actions:walk(root,n=>key[0]==='#'?n.id===key.slice(1):n.className===key.slice(1));
  const render=new Function('document','qs','CLOCK_ID',text+'return ensureClock;')({createElement:make},qs,'clock');
  const clock=render(head),dock=clock.parentNode;
  assert.equal(dock.parentNode,head,'old shells without native actions retain clock');
  actions=make();head.appendChild(actions);actions.appendChild(native);
  for(let i=0;i<3;i++){assert.equal(render(head),clock);assert.deepEqual(actions.children,[native,dock]);}
  assert.deepEqual(dock.children,[clock]);assert.equal(native.parentNode,actions);
  assert.match(source,/\.head__action:not\(\.open--profile\)/);
  assert.match(source,/\.head__actions > \.open--profile \{[^}]*order:2;[^}]*pointer-events:auto;/);
  assert.doesNotMatch(source,/ > \.open--profile(?:\.[\w-]+)? \{[^}]*display:[^}]*!important/);
});
test('reload always ends top navigation actions, after settings when present',()=>{
  const start=source.indexOf('      var searchDef =');
  const end=source.search(/      syncTopnavSize\(\);\r?\n      registerTopnavController\(shell\);/);
  assert.ok(start>=0&&end>start,'top navigation action block not found');
  const code=source.slice(start,end);
  for(const touch of [false,true]){
    const buttons=[], calls=[];
    const handler=new Function('window',source.slice(source.indexOf('    function triggerReload('),source.indexOf('    function triggerSettings('))+';return triggerReload;')({location:{reload:()=>calls.push('reload')}});
    new Function('iconSearch','iconMenu','iconFavorite','iconSettings','iconReload','triggerSearch','triggerLeftdock','triggerFavorite','triggerSettings','triggerReload','touchNavigationSelected','t','rightWrap','buildIconButton','topnavIconsMatch',code)(
      ()=>'',()=>'',()=>'',()=>'',()=>'',()=>{},()=>calls.push('menu'),()=>{},()=>{},handler,()=>touch,x=>x,{appendChild:b=>buttons.push(b)},d=>d,()=>false);
    assert.deepEqual(buttons.map(b=>b.role),['search','menu','favorite','settings','reload']);
    buttons[1].handler();assert.deepEqual(calls,['menu']);calls.length=0;
    buttons[buttons.length-1].handler();assert.deepEqual(calls,['reload']);
  }
});

test('native Lampa missing key, empty string and stale row defaults are corrected',()=>{
  const f=fixture(true);
  for(const raw of [undefined,'','   ']){
    if(raw===undefined) delete f.map.items; else f.map.items=raw;
    for(const action of ['main','movie','cartoon','tv']) f.map['agnative_duplicate_topnav_item_'+action]='off';
    assert.deepEqual(f.funcs.getStoredTopnavActions(),['main','movie','cartoon','tv']);
    f.funcs.syncTopnavPositions();
    for(const [i,action] of ['main','movie','cartoon','tv'].entries()) assert.equal(f.map['agnative_duplicate_topnav_item_'+action],'p'+(i+1));
  }
});
test('intentionally empty saved menu stays empty',()=>{
  const f=fixture(true);
  for(const raw of [[], '[]']){
    f.map.items=raw;
    assert.deepEqual(f.funcs.getStoredTopnavActions(),[]);
    f.funcs.syncTopnavPositions();
    assert.equal(f.map.agnative_duplicate_topnav_item_main,'off');
  }
});

test('native touch setting is still recognized independently of the visible menu button',()=>{
  const code=source.slice(source.indexOf('    function touchNavigationSelected('),source.indexOf('    function patchTopnav('));
  const read=storage=>new Function('Lampa',code+';return touchNavigationSelected();')({Storage:storage});
  for(const mode of ['touch','controll','mouse','',undefined]){
    assert.equal(read({field:()=>mode,get:()=>mode}),mode==='touch');
    assert.equal(read({get:()=>mode}),mode==='touch');
  }
  assert.equal(read({field:()=> 'controll',get:()=> 'touch'}),false);
  assert.equal(read({field:()=> '',get:()=> 'touch'}),true);
  assert.equal(read(null),false);
  assert.match(source,/e\.name === 'navigation_type'\) \{\s*schedulePatch\(\)/);
  assert.match(source,/removeAttribute\('data-glass-touch-nav'\)/);
});

test('only sections grow left, keeping first configured item first for head focus',()=>{
  assert.match(source,/shell__items \{ display:flex; flex-direction:row-reverse;/);
  assert.match(source,/shell__items > \* \+ \* \{ margin-right: .08em/);
  assert.match(source,/selectedItems\.forEach[\s\S]*?itemsWrap\.appendChild\(btn\)/);
  assert.doesNotMatch(source,/shell__right \{[^}]*row-reverse/);
});

test('header centers entry without drift and respects screen and clock limits',()=>{
  const code=source.slice(source.indexOf('    function centerTopnavEntry('),source.indexOf('    function syncTopnavSize('));
  for(const [offset,expected] of [[420,-120],[180,120],[590,-180],[20,140]]){
    const shift=()=>parseFloat(shell.style.marginLeft)||0;
    const shell={style:{},getBoundingClientRect:()=>({left:200+shift(),right:800+shift(),width:600})};
    const dock={getBoundingClientRect:()=>({left:950})};
    const entry={getBoundingClientRect:()=>({left:190+offset+shift(),right:210+offset+shift()})};
    const center=new Function('qs',code+';return centerTopnavEntry;')(()=>entry);
    for(let i=0;i<2;i++){
      center(shell,dock,1000,20);
      assert.equal(shift(),expected);
    }
  }
});
test('top bar defaults to normal and keeps all five manual preset choices',()=>{
 const block=source.slice(source.indexOf('name: TOPNAV_SIZE_KEY,'),source.indexOf("name: t('set_topnav_size_name')"));
 assert.match(block,/default: 'md'/);
 for(const size of ['xs','sm','md','lg','xl'])assert.ok(block.includes(size+':'));
 assert.doesNotMatch(block,/auto/);
 assert.match(source,/get\(TOPNAV_SIZE_KEY,''\) === 'auto'\) Lampa.Storage.set\(TOPNAV_SIZE_KEY,'md'\)/);
});

test('native watch history filter reserves its real left edge without hiding the clock',()=>{
  const code=source.slice(source.indexOf('    function centerTopnavEntry('),source.indexOf('    function syncTopnavSize('));
  const shift=()=>parseFloat(shell.style.marginLeft)||0;
  const shell={style:{},getBoundingClientRect:()=>({left:150+shift(),right:650+shift(),width:500})};
  const dock={getBoundingClientRect:()=>({left:715})};
  const entry={getBoundingClientRect:()=>({left:425+shift(),right:475+shift()})};
  const center=new Function('qs',code+';return centerTopnavEntry;')(()=>entry);
  for(let i=0;i<2;i++){
    center(shell,dock,800,14,143);
    assert.ok(shell.getBoundingClientRect().left>=143);
    assert.ok(shell.getBoundingClientRect().right<=dock.getBoundingClientRect().left);
  }
  assert.match(source,/\.head__actions \.watch-history__filter \{[\s\S]*?display: inline-flex !important;[\s\S]*?pointer-events: auto !important;/);
});

test('nested appearance/service return retains original parent Back callback and row without growing a stack',()=>{
  for(const [parent,button,method,child,index,parentIndex] of [['appearance','agnative_open_advanced','openTopnavSettingsSection','top',2,7],['service','agnative_open_service','openSettingsHideSection','hide',6,8]]){
    const f=fixture();
    f.funcs.openSettingsSection(parent,button);f.tasks.shift()();
    const originalParentBack=f.calls.at(-1).params.onBack;
    f.funcs[method]();f.tasks.shift()();
    const childBack=f.calls.at(-1).params.onBack;assert.equal(f.calls.at(-1).name,child);
    childBack();const restored=f.calls.at(-1);
    assert.equal(restored.name,parent);assert.equal(restored.params.last_index,index);assert.equal(restored.params.onBack,originalParentBack);
    childBack();assert.equal(f.calls.at(-1),restored);
    restored.params.onBack();assert.deepEqual(f.calls.at(-1),{name:'parent',params:{last_index:parentIndex}});
    const definitive=f.calls.at(-1);restored.params.onBack();assert.equal(f.calls.at(-1),definitive);
  }
});
test('compact header restores its existing native menu selector while refusing empty native collections',()=>{
  const text=source.slice(source.indexOf('    function refreshHeadSelection('),source.indexOf('    function registerTopnavController('));
  const calls=[],head={},item=(role,visible)=>({offsetParent:visible?{}:null,getAttribute:k=>k==='data-role'?role:null});
  const old= item('settings',true),hidden=item(null,false),search=item('search',true),settings=item('settings',true);
  let rows=[hidden,search,settings];
  const ctl={collectionSet:(...a)=>calls.push(['set',...a]),collectionFocus:(...a)=>calls.push(['focus',...a]),toggle:name=>calls.push(['toggle',name])};
  const restore=new Function('Lampa','qs','qsa','$',text+'return refreshHeadSelection;')({Controller:ctl},()=>head,()=>rows,x=>x);
  restore(null);assert.equal(calls.at(-1)[1],search);
  restore(old);assert.equal(calls.at(-1)[1],settings);
  rows=[hidden];assert.equal(restore(null),false);assert.deepEqual(calls.at(-1),['toggle','content']);
  assert.match(source,/\.head__menu-icon\.selector\.focus \{ outline:2px solid/);
  assert.match(source,/@media \(max-width: 767px\)[\s\S]*?\.agnative-topnav-shell \{ display: none !important/);
  assert.match(source,/btn.addEventListener\('hover:enter',trigger,true\)/);
});

test('compact selector ownership is narrow-only and never removes an existing native selector',()=>{
  const text=source.slice(source.indexOf('    function syncCompactHeadMenu('),source.indexOf('    function bindHeadMenuIconClick('));
  const classes=new Set(),btn={classList:{contains:k=>classes.has(k),add:k=>classes.add(k),remove:(...a)=>a.forEach(k=>classes.delete(k))}};
  let enabled=true;const w={innerWidth:720};
  const sync=new Function('window','qs','pluginEnabled',text+'return syncCompactHeadMenu;')(w,()=>btn,()=>enabled);
  sync();assert.ok(classes.has('selector'));assert.equal(btn.__glassCompactSelector,true);
  classes.add('focus');w.innerWidth=1920;sync();assert.equal(classes.has('selector'),false);assert.equal(classes.has('focus'),false);
  classes.add('selector');w.innerWidth=720;sync();assert.equal(btn.__glassCompactSelector,undefined);
  enabled=false;sync();assert.equal(classes.has('selector'),true);
});

test('header clock keeps HH:MM and optional seconds without String.padStart on older TV engines',()=>{
  const from=source.indexOf('    function ensureClock('), to=source.indexOf('    function startClock(',from);
  assert.ok(from>=0&&to>from,'clock source bounds');
  let seconds=false, current, reads=0;
  const clock={};
  const context=require('node:vm').createContext({
    CLOCK_ID:'clock',document:{getElementById:id=>id==='clock'?clock:null},
    Date:function(){return {getHours:()=>current[0],getMinutes:()=>current[1],getSeconds:()=>{reads++;return current[2]}}},
    clockSecondsEnabled:()=>seconds
  });
  const update=require('node:vm').runInContext("delete String.prototype.padStart;"+source.slice(from,to)+";updateClock",context);
  for(const [h,m,s] of [[0,0,0],[1,8,9],[9,9,10],[10,10,9],[12,30,7],[23,59,59]]){
    current=[h,m,s];
    const expected=[h,m,s].map(x=>String(x).padStart(2,'0'));
    for(seconds of [false,true]){
      const before=reads; update();
      assert.equal(clock.textContent,expected.slice(0,seconds?3:2).join(':'));
      assert.equal(reads-before,seconds?1:0);
    }
  }
});

test('topbar retains exact button nodes until expected action, translation or native source changes',()=>{
  const text=source.slice(source.indexOf('    function topnavSectionMatches('),source.indexOf('    function patchTopnav('));
  const {topnavSectionMatches:sections,topnavIconsMatch:icons}=new Function(text+';return {topnavSectionMatches,topnavIconsMatch};')();
  const native={};
  const item=(attrs,textContent,more)=>({classList:{contains:x=>x==='selector'},getAttribute:n=>attrs[n]||null,textContent,...more});
  const first=item({'data-action':'tv'},'Сериалы',{__glassTopnavSource:native});
  const parent={children:[first]},defs=[{action:'tv',label:'Сериалы'}];
  assert.ok(sections(parent,defs,[native]));assert.ok(!sections(parent,defs,[{}]));
  assert.ok(!sections(parent,[{action:'tv',label:'TV'}],[native]));
  assert.ok(!sections(parent,[],[]));
  const icon=item({'data-role':'menu','aria-label':'Меню','title':'Меню'},'',{__glassTopnavSvg:'<svg />'});
  const iconParent={children:[icon]},iconDef={role:'menu',label:'Меню',svg:'<svg />'};
  assert.ok(icons(iconParent,[iconDef]));
  assert.ok(!icons(iconParent,[{...iconDef,label:'Menu'}]));
  assert.ok(!icons(iconParent,[{...iconDef,svg:'<svg id="changed"/>'}]));
});
test('menu activity and minute-only clock avoid unchanged DOM writes',()=>{
  const t=source.slice(source.indexOf('    function syncNativeMenuClass('),source.indexOf('    function syncLeftdockActive('));
  const patch=new Function(t+';return syncNativeMenuClass;')();
  let active=true,writes=0;
  const btn={classList:{contains:()=>active,toggle:(key,val)=>{active=val;writes++}}};
  const on={classList:{contains:x=>x==='active'}};
  patch(btn,on);patch(btn,on);assert.equal(writes,0);patch(btn,null);patch(btn,null);assert.equal(writes,1);
  const c=source.slice(source.indexOf('    function clockDigits('),source.indexOf('    function startClock('));
  let text='08:30',clockWrites=0;
  const clock={get textContent(){return text},set textContent(v){text=v;clockWrites++}};
  const update=new Function('document','CLOCK_ID','Date','clockSecondsEnabled',c+';return updateClock;')({getElementById:()=>clock},'clock',function(){return {getHours:()=>8,getMinutes:()=>30}},()=>false);
  update();update();assert.equal(clockWrites,0);
});

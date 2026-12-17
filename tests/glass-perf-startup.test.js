const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass.js'),'utf8');
test('startup migrates legacy profile and starts once without measurement',()=>{
 const code=source.slice(source.indexOf('    var startupRequested = false'),source.lastIndexOf('  })();'));
 let ready,calls=[],mode='auto';
 const Lampa={Storage:{get:(k,d)=>k==='perf'?mode:d,set:(k,v)=>{mode=v;calls.push('migrate');}},Listener:{follow:(n,fn)=>ready=fn}};
 new Function('window','Lampa','document','registerSettings','startPlugin','syncDiscussionPolicy','ENABLE_KEY','PERF_MODE_KEY','pluginEnabled','installMainRowsHook',code)({appready:false},Lampa,{},()=>calls.push('settings'),()=>calls.push('start'),()=>{},'enabled','perf',()=>true,()=>calls.push('mainRowsHook'));
 assert.deepEqual(calls,['mainRowsHook']);ready({type:'ready'});ready({type:'ready'});assert.equal(mode,'common');assert.deepEqual(calls,['mainRowsHook','migrate','settings','start']);
});

function launch(db,initial='items_line'){
 const code=source.slice(source.indexOf('    var profileDescriptions='),source.indexOf('    function detectFlexGapSupport()'))+
   source.slice(source.indexOf('    var startupRequested = false'),source.lastIndexOf('  })();'));
 const keys='PERF_MODE_KEY CATALOG_SOURCE_INITIALIZED homeModeKey TOPNAV_SIZE_KEY BACKDROP_KEY CARD_IMAGE_MODE_KEY CARD_SIZE_KEY OVERLAY_ALIGN_KEY BADGE_KEY RATING_KEY RATING_STYLE_KEY LOGO_LANG_KEY LOGO_TITLE_KEY POSTER_QUALITY_KEY CLOCK_SECONDS_KEY FOCUS_BG_PROFILE_KEY'.split(' ');
 let name=initial,hook,menu,starts=[],jobs=[],shows=0,loading=false;
 const Lampa={Storage:{get:(k,d)=>db[k]??d,set:(k,v)=>db[k]=v},Select:{show(o){menu=o;shows++;name='select'}},
  Controller:{enabled:()=>({name}),toggle(v){name=v;hook?.()},listener:{follow:(n,fn)=>hook=fn,remove:()=>hook=null}}};
 new Function('window','Lampa','registerSettings','startPlugin','pluginEnabled','qs','qsa','setTimeout','reportGlassIssue','applyGraphicsChanges',...keys,code)(
  {appready:true},Lampa,()=>starts.push(db.PERF_MODE_KEY),()=>starts.push(db.PERF_MODE_KEY),()=>true,()=>loading,()=>[],fn=>jobs.push(fn),(k,e)=>{throw e},()=>{},...keys);
 return {starts,flush(){while(jobs.length)jobs.shift()()},toggle(v,wait=false){loading=wait;Lampa.Controller.toggle(v)},get menu(){return menu},state:()=>[name,shows,!!hook]};
}
test('first install applies TV settings before registration and keeps them on back without another prompt',()=>{
 const db={},f=launch(db,'modal');
 assert.deepEqual(f.starts,['min','min']);
 assert.equal(db.homeModeKey,'cinema');assert.equal(db.CARD_SIZE_KEY,'auto2');assert.equal(db.CARD_IMAGE_MODE_KEY,'poster');
 assert.equal(db.CLOCK_SECONDS_KEY,'off');assert.equal(db.POSTER_QUALITY_KEY,'w500');
 f.flush();assert.equal(f.menu,undefined);
 f.toggle('content',true);f.flush();assert.equal(f.menu,undefined);
 f.toggle('items_line');f.toggle('items_line');f.flush();
 assert.deepEqual(f.state(),['select',1,false]);
 assert.deepEqual(f.menu.items.map(i=>i.selected),[true,false,false]);
 assert.deepEqual(f.menu.items.map(i=>i.subtitle),['Для телевизоров','Для ТВ-приставок','Все эффекты на максимум. Только для мощных систем.']);
 f.menu.onBack();assert.deepEqual(f.state(),['items_line',1,false]);
 db.homeModeKey='classic';const again=launch(db);again.flush();
 assert.equal(again.menu,undefined);assert.equal(db.homeModeKey,'classic');assert.equal(db.PERF_MODE_KEY,'min');
});
test('interrupted launch stays minimal, chosen profile survives reload, existing installs stay untouched',()=>{
 for(const mode of ['min','common','max']){
  const db={};launch(db);assert.equal(db.PERF_MODE_KEY,'min');
  const f=launch(db);f.flush();f.menu.onSelect(f.menu.items.find(i=>i.value===mode));
  assert.equal(db.PERF_MODE_KEY,mode);assert.deepEqual(f.state(),['items_line',1,false]);
  const next=launch(db);next.flush();assert.equal(next.menu,undefined);
 }
 for(const mode of ['min','common','max','custom']){
  const db={PERF_MODE_KEY:mode,CARD_IMAGE_MODE_KEY:'backdrop'},original={...db};
  const f=launch(db);f.flush();assert.deepEqual(db,original);assert.equal(f.menu,undefined);
 }
});
test('manual selection of TV profile applies the catalog once and refreshes the active screen',()=>{
 const keys='PERF_MODE_KEY homeModeKey TOPNAV_SIZE_KEY BACKDROP_KEY CARD_IMAGE_MODE_KEY CARD_SIZE_KEY OVERLAY_ALIGN_KEY BADGE_KEY RATING_KEY RATING_STYLE_KEY LOGO_LANG_KEY LOGO_TITLE_KEY POSTER_QUALITY_KEY CLOCK_SECONDS_KEY FOCUS_BG_PROFILE_KEY'.split(' ');
 const db={PERF_MODE_KEY:'max',homeModeKey:'classic'},calls=[];
 const deps='syncCardFlags syncCardSize syncOverlayAlign syncTopnavSize restartClock resetCardSwitches syncHome applyGraphicsChanges'.split(' ');
 const Lampa={Storage:{set:(k,v)=>db[k]=v},Activity:{active:()=>({component:'main'})}};
 const code=source.slice(source.indexOf('    var profileDescriptions='),source.indexOf('    function refreshGraphicsLabels('));
 new Function('Lampa',...keys,...deps,"var posterCache,logoCache,titledBackdropCache;"+code+"chooseProfile('min')")(Lampa,...keys,...deps.map(name=>()=>calls.push(name)));
 assert.deepEqual(calls,deps);
 assert.deepEqual(keys.slice(0,-1).map(k=>db[k]),['min','cinema','md','off','poster','auto2','start','on','on','color','ru','false','w500','off']);
 assert.equal(db.CARD_SIZE_KEY_rows,'2');
});

const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass-duplicate.js'),'utf8');
test('startup migrates legacy profile and starts once without measurement',()=>{
 const code=source.slice(source.indexOf('    var startupRequested = false'),source.lastIndexOf('  })();'));
 let ready,calls=[],mode='auto';
 const Lampa={Storage:{get:(k,d)=>k==='perf'?mode:d,set:(k,v)=>{mode=v;calls.push('migrate');}},Listener:{follow:(n,fn)=>ready=fn}};
 new Function('window','Lampa','document','registerSettings','startPlugin','syncDiscussionPolicy','ENABLE_KEY','PERF_MODE_KEY','pluginEnabled','installMainRowsHook',code)({appready:false},Lampa,{},()=>calls.push('settings'),()=>calls.push('start'),()=>{},'enabled','perf',()=>true,()=>calls.push('mainRowsHook'));
 assert.deepEqual(calls,['mainRowsHook']);ready({type:'ready'});ready({type:'ready'});assert.equal(mode,'common');assert.deepEqual(calls,['mainRowsHook','migrate','settings','start']);
});

function launch(db,initial='items_line',plugins){
 const code=source.slice(source.indexOf('    var profileDescriptions='),source.indexOf('    function detectFlexGapSupport()'))+
   source.slice(source.indexOf('    var startupRequested = false'),source.lastIndexOf('  })();'));
 const keys='PERF_MODE_KEY CATALOG_SOURCE_INITIALIZED homeModeKey TOPNAV_SIZE_KEY BACKDROP_KEY CARD_IMAGE_MODE_KEY CARD_SIZE_KEY OVERLAY_ALIGN_KEY BADGE_KEY RATING_KEY RATING_STYLE_KEY LOGO_TITLE_KEY POSTER_QUALITY_KEY CLOCK_SECONDS_KEY FOCUS_BG_PROFILE_KEY'.split(' ');
 let name=initial,hook,menu,starts=[],jobs=[],shows=0,loading=false,events,saves=0;
 const Lampa={Storage:{get:(k,d)=>db[k]??d,set:(k,v)=>db[k]=v},Select:{show(o){menu=o;shows++;name='select'}},
  Controller:{enabled:()=>({name}),toggle(v){name=v;hook?.()},listener:{follow:(n,fn)=>hook=fn,remove:()=>hook=null}}};
 if(plugins)Lampa.Plugins={get:()=>plugins.slice(),save(){saves++;if(events)events.changed()}};
 const helpers=['syncCardFlags','syncCardSize','syncOverlayAlign','syncTopnavSize','restartClock','resetCardSwitches'];
 events=new Function('window','Lampa','registerSettings','startPlugin','pluginEnabled','qs','qsa','setTimeout','reportGlassIssue','applyGraphicsChanges',...helpers,...keys,'var posterCache,logoCache,titledBackdropCache;'+code+';return {changed:onGlassListChanged};')(
  {appready:true},Lampa,()=>starts.push(db.PERF_MODE_KEY),()=>starts.push(db.PERF_MODE_KEY),()=>true,()=>loading,()=>[],fn=>jobs.push(fn),(k,e)=>{throw e},()=>{},...helpers.map(()=>()=>{}),...keys);
 return {starts,changed:events.changed,saves:()=>saves,flush(){while(jobs.length)jobs.shift()()},toggle(v,wait=false){loading=wait;Lampa.Controller.toggle(v)},get menu(){return menu},state:()=>[name,shows,!!hook]};
}
test('first install applies TV settings before registration and keeps them on back without another prompt',()=>{
 const db={},f=launch(db,'modal');
 assert.deepEqual(f.starts,['min','min']);
 assert.equal(db.CARD_SIZE_KEY,'auto2');assert.equal(db.CARD_IMAGE_MODE_KEY,undefined);
 assert.equal(db.CLOCK_SECONDS_KEY,'off');assert.equal(db.POSTER_QUALITY_KEY,undefined);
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
test('changing performance profiles preserves the catalog mode and other appearance settings',()=>{
 const db={PERF_MODE_KEY:'max',homeModeKey:'classic',CARD_IMAGE_MODE_KEY:'backdrop',CARD_SIZE_KEY:'auto3'};
 const calls=[];
 const Lampa={Storage:{set:(k,v)=>db[k]=v}};
 const code=source.slice(source.indexOf('    var profileDescriptions='),source.indexOf('    function refreshGraphicsLabels('));
 const choose=new Function('Lampa','PERF_MODE_KEY','FOCUS_BG_PROFILE_KEY','applyGraphicsChanges',code+'return chooseProfile;')(
  Lampa,'PERF_MODE_KEY','FOCUS_BG_PROFILE_KEY',()=>calls.push(db.PERF_MODE_KEY));
 for(const homeMode of ['classic','cinema']){
  db.homeModeKey=homeMode;
  for(const mode of ['min','common','max']){
   choose(mode);
   assert.deepEqual(db,{PERF_MODE_KEY:mode,FOCUS_BG_PROFILE_KEY:'',homeModeKey:homeMode,CARD_IMAGE_MODE_KEY:'backdrop',CARD_SIZE_KEY:'auto3'});
  }
 }
 assert.deepEqual(calls,['min','common','max','min','common','max']);
});

const local=()=>({url:'https://thenem1roff.github.io/lampautils/lampa-tv-os-glass-duplicate.js?reset=1',status:1});
test('migration prompts on unmarked install, Back keeps prior settings, plugin save survives restart',()=>{
 const db={PERF_MODE_KEY:'custom',CATALOG_SOURCE_INITIALIZED:true,homeModeKey:'classic',PERF_MODE_KEY_pending:false};
 const other={url:'https://example.org/lampa-tv-os-glass-duplicate.js',status:1},list=[other,local()];
 const f=launch(db,'items_line',list);f.flush();
 assert.equal(f.menu.items.find(i=>i.selected).value,'custom');
 assert.equal(db.PERF_MODE_KEY_pending,true);
 assert.equal(f.saves(),0);
 f.menu.onBack();assert.equal(f.saves(),1);
 assert.equal(db.PERF_MODE_KEY,'custom');assert.equal(db.homeModeKey,'classic');
 assert.equal(other.tvosGlassProfileDone,undefined);
 const next=launch(db,'content',JSON.parse(JSON.stringify(list)));next.flush();
 assert.equal(next.menu,undefined);assert.equal(next.saves(),0);
});
test('reinstall preserves the independent saved profile and interruption retries until answered',()=>{
 const db={},list=[local()];
 const first=launch(db,'items_line',list);first.flush();first.menu.onSelect(first.menu.items[2]);
 assert.equal(db.PERF_MODE_KEY,'max');
 db.homeModeKey='classic';
 const added=[local()],second=launch(db,'content',added);second.flush();
 assert.deepEqual(second.starts,['max','max']);assert.ok(second.menu.items[2].selected);
 assert.equal(db.homeModeKey,'classic');
 const retry=launch(db,'items_line',added);retry.flush();retry.menu.onSelect(retry.menu.items[1]);
 assert.equal(db.PERF_MODE_KEY,'common');assert.equal(retry.saves(),1);
 const again=launch(db,'items_line',added);again.flush();assert.equal(again.menu,undefined);
});
test('remove and re-add in one session reopens once after extension manager closes',()=>{
 const db={PERF_MODE_KEY:'max',homeModeKey:'classic'},list=[local()];
 const f=launch(db,'content',list);f.flush();f.menu.onBack();
 f.toggle('extensions_line');list.length=0;f.changed();list.push(local());f.changed();f.changed();f.flush();
 assert.equal(db.PERF_MODE_KEY,'max');assert.deepEqual(f.state(),['extensions_line',1,true]);
 assert.equal(db.homeModeKey,'classic');
 f.toggle('items_line');f.flush();assert.deepEqual(f.state(),['select',2,false]);f.menu.onBack();
 assert.equal(f.saves(),2);
});
test('no local entry uses device acknowledgement without writing synced lists',()=>{
 const db={PERF_MODE_KEY:'common',PERF_MODE_KEY_pending:false};
 const f=launch(db,'content',[]);f.flush();f.menu.onBack();assert.equal(f.saves(),0);
 const next=launch(db,'content',[]);next.flush();assert.equal(next.menu,undefined);
});

test('a migrated device profile is already selected and skips the chooser; only own new plugin entry marked',()=>{
 const db={PERF_MODE_KEY:'custom',PERF_MODE_KEY_seeded:'seeded',CARD_SIZE_KEY:'auto3'};
 const own=local(),other={url:'https://thenem1roff.github.io/lampautils/lampa-tv-os-glass.js',status:0};
 const first=launch(db,'items_line',[other,own]);first.flush();
 assert.equal(first.menu,undefined);assert.equal(first.saves(),1);assert.equal(own.tvosGlassProfileDone,true);assert.equal(other.tvosGlassProfileDone,undefined);assert.equal(db.PERF_MODE_KEY,'custom');assert.equal(db.CARD_SIZE_KEY,'auto3');
 assert.equal(db.PERF_MODE_KEY_pending,false);assert.equal(db.PERF_MODE_KEY_setup,'local');
 const next=launch(db,'items_line',[other,own]);next.flush();assert.equal(next.menu,undefined);assert.equal(next.saves(),0);
});

const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass-duplicate.js'),'utf8');
test('TV and common presets match screenshots, max keeps badge blur off',()=>{
 const block=source.slice(source.indexOf('    var EXPERIMENTAL_COMPONENT ='),source.indexOf('    function detectFlexGapSupport()'));
 const stored={},writes=[],attrs={};
 const Lampa={Storage:{get:(k,d)=>Object.hasOwn(stored,k)?stored[k]:d,set:(k,v)=>{writes.push(k);stored[k]=v;}}};
 const doc={body:{getAttribute:k=>attrs[k],setAttribute:(k,v)=>attrs[k]=v,removeAttribute:k=>delete attrs[k]}};
 const api=new Function('Lampa','document','pluginEnabled','PERF_MODE_KEY','FOCUS_BG_QUALITY_KEY','getFocusBackgroundQuality',block+';return {mode:getPerfMode,level:graphicsLevel,resolve:resolvePerfLevel,sync:syncGraphicsEffects,enter:enterManualGraphics,defs:GRAPHICS,invalidate:invalidateGraphicsSnapshot};')(Lampa,doc,()=>true,'mode','quality',()=> 'medium');
 assert.equal(api.mode(),'min');assert.equal(api.resolve(),'low');
 const tv={panel_blur:'low',badge_blur:'low',shadows:'off',clip:'ultra',filters:'ultra',focus:'ultra',card_motion:'ultra',ui_motion:'ultra',layers:'ultra',overlay:'high',logo_quality:'high',logo_queue:'high',art_queue:'high',poster_logos:'ultra',episodes:'ultra',patch_delay:'ultra'};
 api.sync();
 for(const d of api.defs)assert.equal(attrs['data-glass-opt-'+d.id.replace(/_/g,'-')],tv[d.id]);
 api.enter();assert.equal(stored.appletv_agnative_duplicate_graphics_base,'min');
 for(const d of api.defs)assert.equal(api.level(d.id),tv[d.id]);
 stored.mode='common';
 const common={panel_blur:'high',badge_blur:'low',shadows:'low',clip:'high',filters:'ultra',focus:'high',card_motion:'high',ui_motion:'high',layers:'ultra',overlay:'ultra',logo_quality:'high',logo_queue:'high',art_queue:'high',poster_logos:'high',episodes:'high',patch_delay:'ultra'};
 assert.equal(api.defs.length,10);
 assert.ok(!api.defs.some(d=>['layers','overlay','logo_queue','art_queue','poster_logos','patch_delay'].includes(d.id)));
 assert.equal(attrs['data-glass-opt-layers'],'ultra');
 for(const d of api.defs)assert.equal(api.level(d.id),common[d.id]);
 for(const old of ['auto','high','low','ultra','manual']){stored.mode=old;assert.equal(api.mode(),'common');}
 api.enter();assert.equal(stored.mode,'custom');assert.equal(stored.quality,'medium');
 stored.appletv_agnative_duplicate_graphics_shadows='off';api.invalidate();api.sync();
 assert.equal(attrs['data-glass-opt-shadows'],'off');assert.equal(attrs['data-glass-opt-badge-blur'],'low');
 stored.mode='max';api.invalidate();api.sync();assert.equal(api.resolve(),'high');
 for(const d of api.defs)assert.equal(api.level(d.id),d.id==='badge_blur'?'low':'high');
 assert.equal(attrs['data-glass-opt-layers'],'high');
 assert.ok(writes.every(k=>k==='mode'||k==='quality'||k.indexOf('appletv_agnative_duplicate_graphics_')===0));
});
test('retired banner, clock panel, native settings duplicates and automatic test have no runtime',()=>{
 assert.ok(!/agnative-hero|HERO_[A-Z]|agnative-control-panel|runPerfBenchmark|repeatPerfBenchmark|NATIVE_GRAPHICS/.test(source));
 assert.ok(source.includes("clock.className = 'agnative-topnav-clock';"));
 assert.ok(source.includes("endDefs.push({ role: 'settings'"));
 assert.ok(source.includes("db.deleteObjectStore(STORE_VIDEO)"));
 assert.ok(!/bindAction\(clock,/.test(source));
});
test('clearImageStores waits for commit and limits deletion to named stores',()=>{
 const block=source.slice(source.indexOf('  function clearImageStores('),source.indexOf('  var _fetchTried'));
 const api=new Function(block+';return clearImageStores;')();
 let removed=[],out=[],tx={objectStore:n=>({clear:()=>removed.push(n)})};
 const db={objectStoreNames:{contains:n=>['images','backgrounds','plugins','storage'].includes(n)},transaction:(names,mode)=>{assert.deepEqual(names,['images','backgrounds']);assert.equal(mode,'readwrite');return tx;}};
 api(db,['images','backgrounds','missing'],v=>out.push(v));
 assert.deepEqual(removed,['images','backgrounds']);assert.deepEqual(out,[]);
 tx.oncomplete();tx.onabort();assert.deepEqual(out,[true]);
 api(db,['images','backgrounds'],v=>out.push(v));tx.onabort();assert.deepEqual(out,[true,false]);
});
test('duplicate cache clearing reloads only after its own DB succeeds; shared native cache is untouched',()=>{
 const block=source.slice(source.indexOf('    function performImageCacheClear()'),source.indexOf('    function resetSettings()'));
 let theme,reloads=0,notices=[],timer;
 const api=new Function('window','Lampa','openDB','clearImageStores','setTimeout','clearTimeout','STORE_IMG','STORE_META','cancelArtworkWork','pluginEnabled','var imageCacheClearing=false,logoCache,posterCache,titledBackdropCache;'+block+';return performImageCacheClear;')({location:{reload:()=>reloads++}},{Noty:{show:m=>notices.push(m)}},cb=>cb({}),(_db,_names,cb)=>theme=cb,cb=>{timer=cb;return 1;},()=>{},'img','meta',()=>{},()=>false);
 api();assert.equal(reloads,0);theme(false);assert.equal(reloads,0);assert.equal(notices.length,1);
 api();theme(true);assert.equal(reloads,1);timer();assert.equal(reloads,1);
 assert.doesNotMatch(source,/clearNativeImageCache|base\.open\('lampa_cache'\)/);
});
test('cinematic layout is prepared before artwork and preserves native handlers',()=>{
  assert.ok(source.includes("bg.onload=function(){"));
  assert.ok(source.includes("root.classList.add('glass-cinematic')"));
  assert.ok(source.includes("movie.adult||"));
  assert.ok(source.includes("try { decorateCinematicFull(e); }"));
  assert.ok(source.includes("renderLogo(logo,logos,logoCurrent"));
  assert.ok(source.includes("@media (min-width: 791px) and (orientation: landscape)"));
  assert.ok(!source.includes('tvigl.github.io/plugins/appleTV.js'));
});
test('cinema height uses visible scroll bounds',()=>{
  const block=source.slice(source.indexOf('    function cinemaAvailableHeight('),source.indexOf('    function syncCinemaLayer('));
  const height=new Function(block+';return cinemaAvailableHeight;')();
  assert.equal(height(938,80,938,20,0),838);
  assert.equal(height(1080,110,1040,24,60),846);
  assert.equal(height(720,100,900,20,0),600);
  assert.equal(height(100,80,90,30,0),0);
});
test('cinema art mounts once in viewport background and is removed on activity changes',()=>{
  let scrollBottom=880, active=true, root=null, removed=0, attrs={}, mounted=[];
  const body={classList:{add:k=>attrs[k]=true,remove:k=>delete attrs[k],contains:k=>!!attrs[k]}};
  const layer={appendChild(n){mounted.push(n);n.parentNode=this;},removeChild(n){mounted=mounted.filter(x=>x!==n);n.parentNode=null;removed++;}};
  const doc={body}, win={innerWidth:1920,innerHeight:1080};
  const Lampa={Storage:{field:k=>k==='background'}};
  const makeRoot=()=>({__glassCinemaArt:{},__glassCinemaShade:{},style:{setProperty(k,v){this[k]=v;}},closest:()=>({getBoundingClientRect:()=>({top:80,bottom:scrollBottom})}),getBoundingClientRect:()=>({top:120})});
  const qs=q=>q==='.background'?layer:q==='.navigation-bar'?null:root;
  const block=source.slice(source.indexOf('    var homeBackdrop=null,'),source.indexOf('    // Cinematic full card, inspired by Tvigl'));
  const api=new Function('document','window','Lampa','qs','pluginEnabled',block+';return {sync:syncCinemaLayer,clear:clearCinemaLayer};')(doc,win,Lampa,qs,()=>active);
  root=makeRoot();api.sync(false);assert.equal(mounted.length,2);assert.equal(root.style['--glass-cinema-height'],'960px');
  scrollBottom=1080;api.sync(true);assert.equal(root.style['--glass-cinema-height'],'960px');assert.equal(mounted.length,2);
  let shift=158;
  const activityBody={offsetTop:0,offsetParent:{getBoundingClientRect:()=>({top:80})},getBoundingClientRect:()=>({top:80+shift})};
  root=makeRoot();
  root.closest=()=>({closest:()=>activityBody,getBoundingClientRect:()=>({top:80+shift,bottom:1080+shift})});
  root.getBoundingClientRect=()=>({top:120+shift});
  api.sync(false);assert.equal(removed,2);
  for(shift of [158,83,0]){
    api.sync(true);assert.equal(root.style['--glass-cinema-height'],'960px');
  }assert.equal(mounted.length,2);
  root=null;api.sync(false);assert.equal(mounted.length,0);assert.equal(attrs['glass-cinema-active'],undefined);
  root=makeRoot();api.sync(false);active=false;api.sync(false);assert.equal(mounted.length,0);
});
test('cinema content has one height budget and bottom breathing room',()=>{
  assert.ok(source.includes(".background > .glass-cinema-art"));
  assert.ok(source.includes("padding:0 2.8vw var(--glass-cinema-bottom, 6vh) !important"));
  assert.ok(source.includes("flex:0 0 auto !important; align-items:flex-end !important; justify-content:flex-start"));
  assert.ok(!source.includes("min-height:calc(96vh - var(--glass-header-reserve"));
});

test('cinema skips native description before build only for supported landscape cards',()=>{
  const block=source.slice(source.indexOf('    function cinemaArtworkEligible('),source.indexOf('    // Cinematic full card, inspired by Tvigl'));
  const win={innerWidth:1920,innerHeight:1080};
  let enabled=true,background=true,light=false;
  const Lampa={Storage:{field:k=>k==='background'?background:light}};
  const run=new Function('window','Lampa','pluginEnabled',block+';return removeCinemaDetailsRow;')(win,Lampa,()=>enabled);
  const event=(movie={backdrop_path:'/film.jpg'})=>({data:{movie},link:{rows:['start','description',['episodes',{}],['cards',{}]]}});
  let e=event();run(e);assert.deepEqual(e.link.rows,['start',['episodes',{}],['cards',{}]]);assert.equal(e.link.__glassCinemaDetailsRemoved,true);
  run(e);assert.equal(e.link.rows.length,3);
  e=event({adult:true,backdrop_path:'/film.jpg'});run(e);assert.equal(e.link.rows.length,4);
  e=event({});run(e);assert.equal(e.link.rows.length,4);
  win.innerWidth=700;e=event();run(e);assert.equal(e.link.rows.length,4);
  win.innerWidth=1920;light=true;e=event();run(e);assert.equal(e.link.rows.length,4);
  light=false;background=false;e=event();run(e);assert.equal(e.link.rows.length,4);
  background=true;enabled=false;e=event();run(e);assert.equal(e.link.rows.length,4);
  enabled=true;run({data:{movie:{backdrop_path:'/film.jpg'}},link:{}});
  assert.ok(source.includes('try { removeCinemaDetailsRow(e); }'));
  assert.ok(source.includes("root.classList.add('glass-cinema-summary')"));
  assert.ok(source.indexOf("overview.textContent=movie.overview||''")<source.indexOf('bg.onload=function(){'));
});
test('cinema has responsive typography, larger high resolution logo and glass focus',()=>{
  assert.ok(source.includes('flex:0 1 54%; width:54%; max-width:48em; font-size:var(--glass-cinema-unit, 1.25em) !important'));
  assert.ok(source.includes('width:90%; height:auto; max-width:90%; max-height:var(--glass-cinema-logo-limit,20vh)'));
  assert.ok(source.includes("},finishLogo,'w500');"));
  assert.ok(source.includes('variants = logoImgUrls(logo.path, preferredSize)'));
  assert.ok(source.includes('.full-start__button:not(.focus):not(.hover) > svg + span { display:none !important; }'));
  assert.ok(source.includes('background:linear-gradient(180deg,rgba(255,255,255,.28),rgba(255,255,255,.13)) !important; color:#fff !important; border-color:rgba(255,255,255,.45)'));
});

test('native loader and controller wait only until artwork is ready or 900ms deadline',()=>{
 const block=source.slice(source.indexOf('    function holdCinemaActivity('),source.indexOf('    function decorateCinematicFull('));
 function fixture(started=true){
   const calls=[],timers=new Map();let seq=0,deadline;
   const act={is_started:started,component:{},loader:function(v){calls.push(['loader',v,this===act]);},toggle:function(){calls.push(['toggle',this===act]);}};
   const original=[act.loader,act.toggle];
   const hold=new Function('setTimeout','clearTimeout',block+';return holdCinemaActivity;')((fn,ms)=>{deadline=ms;timers.set(++seq,fn);return seq;},id=>timers.delete(id));
   const release=hold(act,()=>calls.push(['ready']));
   return {act,original,calls,timers,release,deadline,expire:()=>Array.from(timers.values()).forEach(fn=>fn())};
 }
 let f=fixture();f.act.loader(false);f.act.toggle();assert.deepEqual(f.calls,[]);assert.equal(f.deadline,900);
 f.release();f.release();assert.deepEqual(f.calls,[['ready'],['loader',false,true],['toggle',true]]);assert.equal(f.timers.size,0);
 assert.equal(f.act.loader,f.original[0]);assert.equal(f.act.toggle,f.original[1]);
 f=fixture();f.act.loader(false);f.act.toggle();f.expire();assert.deepEqual(f.calls,[['ready'],['loader',false,true],['toggle',true]]);
 f=fixture(false);f.act.loader(false);f.act.toggle();f.expire();assert.deepEqual(f.calls,[['ready'],['loader',false,true]]);
 f=fixture();f.act.loader(false);f.act.toggle();f.act.component.destroyed=true;f.expire();assert.deepEqual(f.calls,[['ready']]);
 f=fixture();f.release();f.act.loader(false);f.act.toggle();assert.deepEqual(f.calls,[['ready'],['loader',false,true],['toggle',true]]);
});
test('new geometry does not depend on backdrop and logo loads concurrently',()=>{
 const block=source.slice(source.indexOf('    function decorateCinematicFull('),source.indexOf('    function installSharedFullBackgroundHook('));
 assert.ok(block.indexOf("root.classList.add('glass-cinematic')")<block.indexOf('bg.src=url'));
 assert.ok(block.indexOf('function received(logos,reason,ruTitle)')>block.indexOf('bg.src=url'));
 assert.ok(!block.slice(block.indexOf('bg.onload=function(){'),block.indexOf('var url=Lampa.TMDB.image')).includes('fetchLogo('));
 assert.ok(block.includes('if(logoCurrent()&&ruTitle)title.textContent=ruTitle'));
 assert.ok(!source.includes("'.glass-cinema-active .full-start-new.glass-cinematic"));
 assert.ok(source.includes("'.glass-cinema-active .activity--active .glass-cinema-host .full-start__background"));
});

test('performance menu exposes visual controls only; technical variables remain in the base runtime',()=>{
 const block=source.slice(source.indexOf('    var EXPERIMENTAL_COMPONENT ='),source.indexOf('    function detectFlexGapSupport()'))+
   source.slice(source.indexOf('    function focusBackgroundProfileQuality('),source.indexOf('    function syncFocusBackgroundProfile('));
 const rows=[],db={},attrs={};
 let active,changes=0;
 const Lampa={Storage:{get:(k,d)=>Object.hasOwn(db,k)?db[k]:d,set:(k,v)=>db[k]=v},SettingsApi:{addParam:r=>rows.push(r)},Select:{show:o=>active=o},Controller:{enabled:()=>({name:'settings'}),toggle:()=>{}}};
 const doc={body:{getAttribute:k=>attrs[k],setAttribute:(k,v)=>attrs[k]=v,removeAttribute:k=>delete attrs[k]}};
 const api=new Function('Lampa','document','pluginEnabled','PERF_MODE_KEY','FOCUS_BG_QUALITY_KEY','FOCUS_BG_PROFILE_KEY','qsa','syncPerfMode','schedulePatch','var perfModeDirty=false;'+block+';return {registerGraphicsSettings,graphicsLevel,defs:GRAPHICS};')(Lampa,doc,()=>true,'mode','quality','qualityProfile',()=>[],()=>{},()=>changes++);
 api.registerGraphicsSettings();
 const buttons=rows.filter(r=>r.param.type==='button');
 assert.equal(buttons.length,12);
 const absent=['layers','overlay','logo_queue','art_queue','poster_logos','patch_delay'];
 for(const key of absent) assert.ok(!buttons.some(r=>r.param.name==='appletv_agnative_duplicate_graphics_'+key));
 const visual=buttons[0];visual.onChange();active.onSelect(active.items.find(x=>x.value==='max'));
 assert.equal(db.mode,'max');
 for(const button of buttons.slice(1)){
   button.onChange();const choices=active.items.map(x=>x.value);
   for(const value of choices){button.onChange();active.onSelect(active.items.find(x=>x.value===value));button.onChange();assert.equal(active.items.find(x=>x.selected).value,value);}
 }
 assert.equal(db.mode,'custom');
 assert.equal(db.appletv_agnative_duplicate_graphics_base,'max');
 for(const key of absent) assert.equal(db['appletv_agnative_duplicate_graphics_'+key],undefined);
 assert.ok(changes>20);
});

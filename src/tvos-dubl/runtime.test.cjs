'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const assert=require('node:assert/strict'),{test}=require('node:test');
const src=fs.readFileSync(path.join(__dirname,'runtime.js'),'utf8').replace('/*@MODULES@*/',
  "function createTVOSHome(ctx){return win.mod('home',ctx)} function createTVOSDetail(ctx){return win.mod('detail',ctx)}");
const stable='https://thenem1roff.github.io/lampautils/lampa-tv-os-glass.js',dupe=stable.replace('.js','-duplicate.js');
function make(opt={}) {
  const calls=[],writes=[],listeners={},rows={},subs={},classes=new Set(),styles=[],attrs={},log=[];
  const node={nodeType:1,contains:n=>n===node};
  const page=(name,id)=>({component:name,id,activity:{component:{},render:()=>node}});
  let current=opt.noActivity?null:page('main',1);
  const local=Object.assign({},opt.storage);
  const w={innerWidth:1920,innerHeight:1080,appready:opt.ready!==false,
    addEventListener:(k,fn)=>subs[k]=fn,console:{warn:()=>{}},
    CSS:{supports:()=>opt.blur!==false},mod:(name,ctx)=>({update:(a,r,s,e)=>{calls.push([name,'update',a.id,s,r]);if(opt.throw===a.id)throw Error('test')},
      refreshProgress:()=>calls.push([name,'progress']),refreshMouseDrag:()=>calls.push([name,'drag']),park:()=>{calls.push([name,'park']);return !!opt.park},destroy:(preserve)=>calls.push([name,'destroy',!!preserve]),...(opt.header&&name==='home'?{mountHeader:a=>calls.push(['head','mount',a.component]),clearHeader:()=>calls.push(['head','clear'])}:{})})};
  const d={body:{classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k)},
    setAttribute:(k,v)=>attrs[k]=v,removeAttribute:k=>delete attrs[k]},head:{appendChild:x=>styles.push(x)},createElement:()=>({})};
  w.Lampa={Listener:{follow:(n,fn)=>(listeners[n]||(listeners[n]=[])).push(fn),remove:(n,fn)=>listeners[n]=listeners[n].filter(a=>a!==fn)},
    SettingsApi:{addComponent:()=>{},addParam:o=>rows[o.param.name]=o},Storage:{get:(k,d)=>Object.hasOwn(local,k)?local[k]:d,set:(k,v)=>writes.push([k,v]),listener:{follow:(n,fn)=>{subs['pref:'+n]=fn},remove:(n,fn)=>{if(subs['pref:'+n]===fn)delete subs['pref:'+n]}}},
    Activity:{active:()=>current},Plugins:{get:()=>opt.plugins||[{url:dupe,status:1}],loaded:()=>opt.loaded||[],awaits:()=>opt.queued||[]},Account:{Permit:{access:opt.auth}}};
  if(opt.header){d.querySelector=()=>node;node.querySelector=()=>node;w.Lampa.Storage.field=k=>k==='start_page'?(local.start_page||'main'):local[k];}
  if(opt.groups){
    const params={},templates={};
    w.Lampa.Template={add:(k,v)=>templates[k]=v};
    w.Lampa.Settings={create:(k,o)=>calls.push(['create',k,o]),listener:{follow:(n,fn)=>subs['settings:'+n]=fn,remove:(n,fn)=>{if(subs['settings:'+n]===fn)delete subs['settings:'+n]}}};
    w.Lampa.SettingsApi.addComponent=o=>calls.push(['component',o.component]);
    w.Lampa.SettingsApi.getParam=k=>params[k]||[];
    w.Lampa.SettingsApi.addParam=o=>{rows[o.param.name]=o;(params[o.component]||(params[o.component]=[])).push(o);};
    w.testTemplates=templates;
  }
  if(opt.w)Object.assign(w,opt.w);
  const run=s=>vm.runInNewContext(s||src,{window:w,document:d});
  const send=(n,e)=>{for(const fn of (listeners[n]||[]).slice())fn(e||{});};
  run();
  return {w,d,run,calls,writes,log,classes,styles,attrs,rows,local,subs,listeners,page,
    start:p=>{current=p;send('activity',{type:'start',object:p})},send,set:p=>current=p,get:()=>current,
    setPref:(name,v)=>{local[name]=v;rows[name].onChange(v)}};
}
test('fresh install only owns duplicate; native storage remains entirely untouched',()=>{
 let h=make(); assert.equal(h.w.__LAMPAGLASS_ACTIVE_CHANNEL__,'duplicate'); assert.deepEqual(h.writes,[]);
 assert.equal(h.classes.has('tvd-home'),true); assert.equal(h.styles.length,1); assert.equal(h.w.__LAMPAGLASS_ACTIVE_VERSION__,'0.10.8 (бета)');
 h.run();assert.equal(h.styles.length,1);assert.equal(h.listeners.activity.length,1);
});
test('stable channel wins regardless of native plugin queue/order',()=>{
 const urls=[stable,stable+'?cache=2#x','https://raw.githubusercontent.com/thenem1roff/lampautils/refs/heads/main/lampa-tv-os-glass.js',
 'https://github.com/thenem1roff/lampautils/blob/main/lampa-glass.js'];
 for (const url of urls)for(const opt of [{queued:[url]},{loaded:[url]},{plugins:[{url,status:1}]},{auth:true,storage:{account_plugins:[{url,status:1}]}}]) {
   const h=make(opt);assert.equal(h.w.__LAMPAGLASS_TEST_TOPNAV__,undefined);assert.equal(h.styles.length,0);
 }
 const h=make({auth:false,plugins:[{url:stable,status:0}],storage:{account_plugins:[{url:stable,status:1}]}}); assert.ok(h.w.__LAMPAGLASS_TEST_TOPNAV__);
 assert.ok(make({plugins:[{url:'https://another.github.io/lampautils/lampa-tv-os-glass.js',status:1}]}).w.__LAMPAGLASS_TEST_TOPNAV__);
 assert.equal(make({w:{lampaGlassLoaded:true}}).styles.length,0);
});
test('profile/off migrated only in memory; no purge or writing old profile',()=>{
 let h=make({storage:{appletv_agnative_duplicate_topnav_enabled:'off',history:[{id:1}],source:'tmdb'}});assert.ok(!h.classes.has('tvd-home'));
 h.setPref('tvos_clean_enabled','on');assert.ok(h.classes.has('tvd-home'));assert.deepEqual(h.writes,[]);
 assert.equal(h.local.appletv_agnative_duplicate_topnav_enabled,'off');assert.deepEqual(h.local.history,[{id:1}]);
});
test('material fallback: matte independent of older profile preset, no live blur on unsupported renderer',()=>{
 for (const [mode,live] of [['min',false],['common',false],['max',false]]) {
  const h=make({storage:{appletv_agnative_duplicate_perf_mode:mode}}); assert.equal(h.classes.has('tvd-glass'),live);
 }
 const h=make({blur:false,storage:{tvos_clean_material:'glass',appletv_agnative_duplicate_perf_mode:'max'}});assert.ok(!h.classes.has('tvd-glass'));
 assert.equal(h.rows.tvos_clean_material,undefined);
 const c=make({storage:{appletv_agnative_duplicate_perf_mode:'custom',appletv_agnative_duplicate_graphics_panel_blur:'ultra'}});assert.ok(!c.classes.has('tvd-glass'));
});
test('only visible matching activity gets events; late archived events do not mount on a new film',()=>{
 let h=make(),p=h.page('full',2),q=h.page('full',3);
 h.start(p);h.send('full',{type:'complite',object:p,link:p.activity.component}); h.start(q);let n=h.calls.length;
 h.send('full',{type:'complite',object:p,link:p.activity.component});
 h.send('activity',{type:'destroy',object:p});assert.equal(n,h.calls.length);
 assert.ok(h.classes.has('tvd-detail')); h.start(h.page('category_full',7));assert.ok(!h.classes.has('tvd-detail'));assert.ok(!h.classes.has('tvd-home'));
 h.start(h.page('main',1));assert.ok(h.classes.has('tvd-home'));
});
test('cached synchronous completion is delivered only when its matching activity starts',()=>{
 let h=make(),p=h.page('full',2);h.send('activity',{type:'init',component:'full',object:p});h.send('full',{type:'complite',object:p,link:p.activity.component});
 assert.ok(!h.calls.some(a=>a[3]==='full:complite'));h.start(p);assert.ok(h.calls.some(a=>a[2]===2 && a[3]==='full:complite'));
});
test('portrait/compact falls back to native; no duplicated reactive listeners when resized',()=>{
 const h=make();h.w.innerWidth=390;h.w.innerHeight=844;h.send('resize_end');assert.ok(!h.classes.has('tvd-home'));
 h.w.innerWidth=1366;h.send('resize_end');assert.ok(h.classes.has('tvd-home'));assert.equal(h.listeners.resize_end.length,1);
 h.subs.unload();assert.equal(h.listeners.activity.length,0);assert.equal(h.listeners.full.length,0);
});
test('failed module yields native page, not perpetual reruns, next page still works',()=>{
 const h=make({throw:7});h.start(h.page('full',7));assert.ok(!h.classes.has('tvd-detail'));let n=h.calls.length;h.send('resize_end');assert.equal(h.calls.length,n);
 h.start(h.page('full',8));assert.ok(h.classes.has('tvd-detail'));
});
test('early loader starts one time after native app is ready',()=>{
 const h=make({ready:false});assert.equal(h.styles.length,0);h.send('app',{type:'ready'});h.send('app',{type:'ready'});assert.equal(h.styles.length,1);
});

test('retain at most the one immediately returning native home; true destroy and preference change discard it',()=>{
 let h=make({park:true}),home=h.get(),film=h.page('full',2);
 h.start(film); assert.ok(h.calls.some(e=>e[0]==='home'&&e[1]==='park'));
 assert.ok(!h.calls.some(e=>e[0]==='home'&&e[1]==='destroy'));
 assert.equal(typeof h.subs['pref:change'],'function'); h.start(home); assert.equal(h.subs['pref:change'],undefined);
 assert.ok(!h.calls.some(e=>e[0]==='home'&&e[1]==='destroy'));
 h.start(film);h.subs['pref:change']({name:'account'});assert.ok(h.calls.some(e=>e[0]==='home'&&e[1]==='destroy'&&e[2]===true));assert.ok(!h.subs['pref:change']);
 h.start(home);h.start(film);h.start(h.page('full',3));assert.ok(!h.subs['pref:change']);
 h.start(home);h.start(film);h.send('activity',{type:'destroy',object:home});assert.ok(!h.subs['pref:change']);
 h.start(home);h.start(film);h.setPref('tvos_clean_enabled','off');assert.ok(!h.subs['pref:change']);
});
test('early native full build events do not mount or rearrange the header',()=>{
 let h=make(),p=h.page('full',2);h.start(p);let i=h.calls.length;
 for(let type of ['start','build','build'])h.send('full',{type,link:p.activity.component});
 assert.equal(h.calls.length,i);h.send('full',{type:'complite',link:p.activity.component});assert.equal(h.calls.length,i+1);
});

test('prepare only a known initial main header before the active route is created',()=>{
 const h=make({noActivity:true,header:true});
 assert.equal(h.classes.has('tvd-header'),true);
 assert.deepEqual(h.calls.filter(c=>c[0]==='head'),[['head','mount','main']]);
 // Do not leave a speculative home header on a different first route.
 h.start(h.page('favorite',2));
 assert.equal(h.classes.has('tvd-header'),false);
 assert.ok(h.calls.some(c=>c[0]==='head'&&c[1]==='clear'));
 assert.deepEqual(h.writes,[]);
 for(const storage of [{start_page:'favorite@history'},{start_page:'mytorrents'},{start_page:'last',activity:{component:'full'}}]){
   const h=make({noActivity:true,header:true,storage});
   assert.equal(h.classes.has('tvd-header'),false,storage.start_page);
 }
 const last=make({noActivity:true,header:true,storage:{start_page:'last',activity:{component:'main'}}});
 assert.equal(last.classes.has('tvd-header'),true);
 const deep=make({noActivity:true,header:true,w:{start_deep_link:{component:'full'}}});
 assert.equal(deep.classes.has('tvd-header'),false);
 const disabled=make({noActivity:true,header:true});
 disabled.setPref('tvos_clean_enabled','off');
 assert.equal(disabled.classes.has('tvd-header'),false);
});
test('crossing main eligibility on native resize_start does not wait for resize_end',()=>{
 const h=make({w:{innerWidth:640,innerHeight:480}});
 assert.equal(h.classes.has('tvd-home'),false);
 h.w.innerWidth=1280;h.w.innerHeight=720;h.send('resize_start');
 assert.equal(h.classes.has('tvd-home'),true);
 const n=h.calls.length;h.w.innerWidth=1300;h.send('resize_start');
 assert.equal(h.calls.length,n);
 h.w.innerWidth=480;h.send('resize_start');
 assert.equal(h.classes.has('tvd-home'),false);
 assert.deepEqual(h.writes,[]);
});

test('poster progress switch isolates visual progress; no storage or history writes',()=>{
 const key='appletv_agnative_duplicate_home_poster_progress',h=make();
 assert.equal(h.rows[key].param.type,'trigger');assert.equal(h.rows[key].param.default,'true');assert.equal(h.rows[key].field.name,'Прогресс на постерах');
 assert.ok(!h.classes.has('tvd-no-poster-progress'));let count=()=>h.calls.filter(x=>x[0]==='home'&&x[1]==='progress').length,n=count();
 h.setPref(key,false);assert.ok(h.classes.has('tvd-no-poster-progress'));assert.equal(count(),n+1);
 h.setPref(key,'off');assert.equal(count(),n+1);
 h.setPref(key,'true');assert.ok(!h.classes.has('tvd-no-poster-progress'));assert.equal(count(),n+2);
 h.setPref(key,'false');h.setPref('tvos_clean_enabled','off');assert.ok(!h.classes.has('tvd-no-poster-progress'));assert.deepEqual(h.writes,[]);
 const p=make({storage:{[key]:false}});assert.ok(p.classes.has('tvd-no-poster-progress'));assert.deepEqual(p.writes,[]);
});

test('mouse scrolling switch has native stable label, defaults to existing enabled behavior, independent from progress',()=>{
 const key='appletv_agnative_duplicate_home_mouse_drag',h=make();
 assert.equal(h.rows[key].param.type,'trigger');assert.equal(h.rows[key].param.default,'true');assert.equal(h.rows[key].field.name,'Перелистывание мышью');
 h.setPref(key,false);h.setPref(key,'true');assert.equal(h.calls.filter(x=>x[0]==='home'&&x[1]==='drag').length,2);
 assert.ok(!h.classes.has('tvd-no-poster-progress'));assert.deepEqual(h.writes,[]);
});

test('native settings register one public component, four root rows, and actual nested templates',()=>{
  let h=make({groups:true});
  assert.deepEqual(h.calls.filter(a=>a[0]==='component'),[['component','agnative']]);
  assert.deepEqual(Object.keys(h.w.testTemplates),['settings_agnative_appearance','settings_agnative_performance']);
  const root=Object.values(h.rows).filter(x=>x.component==='agnative');
  assert.deepEqual(root.map(x=>x.param.name),['agnative_open_service','tvos_clean_enabled','agnative_open_appearance','agnative_open_performance']);
  assert.equal(h.rows.appletv_agnative_duplicate_home_poster_progress.component,'agnative_appearance');
  assert.equal(h.rows.appletv_agnative_duplicate_home_mouse_drag.component,'agnative_appearance');
  assert.equal(h.rows.tvos_clean_material.component,'agnative_performance');
  for(const k of ['scale_header','scale_home_cards','scale_info']){const x=h.rows['appletv_agnative_duplicate_'+k];assert.equal(x.component,'agnative_appearance');assert.equal(x.param.default,'100');assert.deepEqual(Object.keys(x.param.values),['80','90','100','110','120','130','140']);}
  h.rows.agnative_open_performance.onChange();
  let child=h.calls.find(a=>a[0]==='create');assert.equal(child[1],'agnative_performance');
  child[2].onBack();let parent=h.calls[h.calls.length-1];assert.equal(parent[1],'agnative');assert.equal(parent[2].last_index,3);
  assert.ok(h.subs['settings:open']);
  h.setPref('tvos_clean_enabled','off');assert.ok(h.subs['settings:open']);
  h.subs.unload();assert.equal(h.subs['settings:open'],undefined);
});

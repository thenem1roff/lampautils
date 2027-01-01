const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass-duplicate.js'),'utf8');
const code=source.slice(source.indexOf('    // BEGIN PRELOAD SKIP'),source.indexOf('    // END PRELOAD SKIP'));
const URL='http://ts:8090/stream/episode.mkv?link=abc&index=7&preload';
function fixture({compatible=true,enabled=true}={}){
 let active={name:'modal',controller:{}},layer=null,focus=null,requests=[],runs=0,stops=0,clears=0;
 const events=new Map(),notices=[],nativeControllers=[];
 const data={url:URL,torrent_hash:'abc',playlist:[{title:'episode'}]};
 function node(cls=''){
   const n={className:cls,parentNode:null,children:[],attrs:{},handlers:{},textContent:''};
   n.appendChild=x=>{n.children.push(x);x.parentNode=n;};
   n.removeChild=x=>{n.children.splice(n.children.indexOf(x),1);x.parentNode=null;};
   n.querySelector=q=>{for(const x of n.children){if(x.className.split(' ').includes(q.slice(1)))return x;const d=x.querySelector(q);if(d)return d;}return null;};
   n.setAttribute=(k,v)=>n.attrs[k]=v;
   return n;
 }
 const body=node(),document={body,createElement:()=>node()};
 const Lampa={
  Torserver:{url:()=> 'http://ts:8090'},
  Controller:{enabled:()=>active,collectionSet:()=>{},collectionFocus:n=>{focus=n;},clear:()=>{focus=null;}},
  Listener:{follow(n,f){if(!events.has(n))events.set(n,new Set());events.get(n).add(f);},remove(n,f){events.get(n)?.delete(f);}},
  Noty:{show:t=>notices.push(t)},
  Loading:{
   start(cancel,text,options){
     if(layer&&layer.parentNode)body.removeChild(layer);
     layer=node(compatible?'media-loading--standalone':'legacy-loading');
     const content=node('media-loading__content'),status=node('media-loading__status');status.appendChild(node('media-loading__row media-loading__row--main'));status.appendChild(node('media-loading__separator media-loading__rows-separator'));status.appendChild(node('media-loading__row media-loading__row--extra'));content.appendChild(status);layer.appendChild(content);body.appendChild(layer);
     const controller={back:cancel,up:cancel,down:cancel,left:cancel,right:cancel,toggle:()=>{focus=null;}};
     active={name:'loading',controller};nativeControllers.push(controller);return 'started';
   },
   stop(){stops++;if(layer&&layer.parentNode)body.removeChild(layer);active={name:'modal',controller:{}};focus=null;return 'stopped';}
  }
 };
 function $(n){return {on:(key,fn)=>{n.handlers[key]=fn;}};}
 const emit=(params)=>{for(const fn of [...(events.get('request_before')||[])])fn({params});};
 const api=new Function('Lampa','document','$','pluginEnabled','getUiLang',code+';return {bind:bindTorrentPreloadSkip,clear:clearTorrentPreloadSkip,url:torrentPreloadUrl};')(Lampa,document,$,()=>enabled,()=> 'ru');
 api.bind();api.bind();
 // Model the upstream contract: 95% or missing size calls stop then the
 // original play continuation; network.clear invalidates the pending callback.
 function start(work=data,{capture=true}={}){
   let stopped=false,live=true;
   const stop=()=>{stopped=true;live=false;clears++;Lampa.Loading.stop();};
   Lampa.Loading.start(stop,'',{media:work});
   const params={url:work.url,complite(res){if(!live||stopped)return;const progress=Math.min(100,(res.preloaded_bytes||0)*100/(res.preload_size||0));if(progress>=95||Number.isNaN(progress)){stop();runs++;}else requests.push('stat scheduled');}};
   requests.push(params);
   if(capture)emit(params);
   return {params,stop,controller:active.controller,layer};
 }
 return {Lampa,api,data,emit,start,body,nativeControllers,notices,requests,button:()=>body.querySelector('.glass-preload-skip'),
  active:()=>active,focus:()=>focus,stats:()=>({runs,stops,clears}),listeners:()=>events.get('request_before')?.size||0,
  disable:()=>{enabled=false;api.clear(true);}};
}
test("skip is visible and focused only for exact native TorrServer preload; OK runs original continuation once",()=>{const f=fixture(),s=f.start();const b=f.button();assert.ok(b);assert.equal(b.textContent,'Пропустить');assert.equal(b.parentNode.className,'glass-preload-skip-row');assert.equal(b.parentNode.parentNode.className,'media-loading__status');assert.equal(f.focus(),b);assert.equal(f.listeners(),0);s.controller.right();assert.equal(f.stats().stops,0);const enter=s.controller.enter;enter();enter();s.params.complite({preloaded_bytes:95,preload_size:100});assert.deepEqual(f.stats(),{runs:1,stops:1,clears:1});assert.equal(f.button(),null);assert.equal(f.requests.length,1);assert.equal(s.controller.enter,undefined);});
test("mouse/touch click does not bubble to native cancellation, late response is ignored",()=>{const f=fixture(),s=f.start(),b=f.button();let bubbles=true;const click=b.handlers['click.glassPreloadSkip'];click({stopPropagation(){bubbles=false;}});assert.equal(bubbles,false);b.handlers['hover:enter.glassPreloadSkip']();s.params.complite({preloaded_bytes:100,preload_size:100});assert.deepEqual(f.stats(),{runs:1,stops:1,clears:1});});
test("normal completion and Back retain native playback/cancel semantics",()=>{const f=fixture(),s=f.start();s.params.complite({preloaded_bytes:95,preload_size:100});assert.deepEqual(f.stats(),{runs:1,stops:1,clears:1});assert.equal(f.button(),null);const t=f.start();const old=t.controller.enter;t.controller.back();old();t.params.complite({preloaded_bytes:100,preload_size:100});assert.deepEqual(f.stats(),{runs:1,stops:2,clears:2});assert.equal(f.listeners(),0);assert.equal(t.controller.right,t.stop);});
test("partial progress can be skipped during the native polling gap",()=>{const f=fixture(),s=f.start();s.params.complite({preloaded_bytes:10,preload_size:100});assert.ok(f.button());s.controller.enter();assert.deepEqual(f.stats(),{runs:1,stops:1,clears:1});assert.equal(f.requests.length,2);});
test("not a general loading bypass: online, GST, stat, unrelated hash or file, older UI, disabled",()=>{for(const work of [{url:'http://other/stream/a?link=abc&index=7&preload',torrent_hash:'abc'},{url:'http://ts:8090/gst/abc/master.m3u8?index=7',torrent_hash:'abc'},{url:URL.replace('&preload','&play'),torrent_hash:'abc'},{url:URL.replace('&preload','&stat'),torrent_hash:'abc'},{url:URL,torrent_hash:'def'}]){const f=fixture();f.start(work);assert.equal(f.button(),null);assert.equal(f.listeners(),0);}const f=fixture();const s=f.start(f.data,{capture:false});f.emit({url:URL.replace('index=7','index=8'),complite(){throw Error('wrong file');}});assert.equal(f.button(),null);f.emit(s.params);assert.ok(f.button());for(const opts of [{compatible:false},{enabled:false}]){const x=fixture(opts);x.start();assert.equal(x.button(),null);assert.equal(x.listeners(),0);}});
test("stale session or theme disable restores native controller without bypassing the wait",()=>{const f=fixture(),s=f.start();const stale=s.controller.enter;const t=f.start();stale();assert.equal(f.stats().runs,0);assert.ok(f.button());f.disable();assert.equal(f.button(),null);assert.equal(t.controller.enter,undefined);assert.equal(t.controller.right,t.stop);assert.equal(f.listeners(),0);t.params.complite({preloaded_bytes:95,preload_size:100});assert.equal(f.stats().runs,1);});
test("unexpected native callback does not launch a replacement player or leave skip controls",()=>{const f=fixture();const s=f.start(f.data,{capture:false});f.emit({url:URL,complite:()=>{}});s.controller.enter();assert.equal(f.stats().runs,0);assert.equal(f.button(),null);assert.equal(s.controller.enter,undefined);assert.equal(f.notices.length,1);s.controller.back();assert.equal(f.stats().stops,1);});
test("no new timers, network calls, global response mutations or direct player launch",()=>{assert.doesNotMatch(code,/setTimeout|setInterval|MutationObserver|fetch\(|\.ajax\(|new Lampa\.Reguest|\.Player\.play\(/);});

test('skip occupies its own final row under all native statistics, and removes that row on disable',()=>{
 const f=fixture(),s=f.start(),status=s.layer.querySelector('.media-loading__status'),row=f.button().parentNode;
 assert.deepEqual(status.children.map(n=>n.className),['media-loading__row media-loading__row--main','media-loading__separator media-loading__rows-separator','media-loading__row media-loading__row--extra','glass-preload-skip-row']);
 assert.equal(row.children.length,1);
 f.disable();
 assert.equal(row.parentNode,null);
 assert.equal(status.children.length,3);
 assert.equal(f.stats().runs,0);
});

test('preload capsule uses content width, aligns native groups and keeps Skip centered below them',()=>{
 const cssCode=source.slice(source.indexOf('    // BEGIN UNIFIED CONTROLS'),source.indexOf('    // END UNIFIED CONTROLS'));
 const css=new Function('BODY_CLASS',cssCode+';return unifiedControlsCSS();')('glass');
 assert.match(css,/\.media-loading__status\{[^}]*left:0; right:0; margin:0 auto;[^}]*width:max-content; transform:none/);
 assert.match(css,/\.media-loading__status:not\(\.media-loading__status--tworow\)\{display:grid; grid-template-columns:max-content auto max-content;/);
 assert.match(css,/\.media-loading__status > \.glass-preload-skip-row\{display:flex; flex:0 0 100%; width:100%;[^}]*justify-content:center/);
 assert.match(css,/\.media-loading__status > \.glass-preload-skip-row\{[^}]*grid-column:1 \/ -1;/);
 assert.match(css,/\.media-loading__status--tworow > \.glass-preload-skip-row\{flex:0 0 auto;/);
});

const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','lampa-tv-os-glass.js'),'utf8');
const a='    // BEGIN MKV SUBTITLE FALLBACK',b='    // END MKV SUBTITLE FALLBACK';
const slice=s=>s.slice(s.indexOf(a),s.indexOf(b));
const code=slice(src),create=new Function('setTimeout','clearTimeout',code+'return createMkvSubtitleFallback;');
const concat=(...xs)=>Buffer.concat(xs);
const hex=n=>Buffer.from(n.toString(16).padStart(Math.ceil(n.toString(16).length/2)*2,'0'),'hex');
const uint=(n,size)=>{const a=Buffer.alloc(size||Math.max(1,Math.ceil(Math.log2(n+1)/8)));a.writeUIntBE(n,0,a.length);return a;};
const size=n=>{for(let w=1;w<=4;w++)if(n<2**(7*w)-1)return uint(n+2**(7*w),w);throw Error('big element');};
const element=(id,x)=>concat(hex(id),size(x.length),x);
const num=(id,x,w)=>element(id,uint(x,w));
const str=(id,x)=>element(id,Buffer.from(x));
const make=(codec='S_TEXT/UTF8',withCues=true)=>{
 const ebml=element(0x1a45dfa3,str(0x4282,'matroska'));
 const info=element(0x1549a966,num(0x2ad7b1,1000000));
 const track=element(0xae,concat(num(0xd7,1),num(0x83,17),str(0x86,codec),str(0x22b59c,'rus'),str(0x536e,'Russian')));
 const tracks=element(0x1654ae6b,track);
 const block=(t,text)=>element(0xa0,concat(element(0xa1,concat(Buffer.from([0x81,t>>8,t&255,0]),Buffer.from(text))),num(0x9b,1500)));
 const time=num(0xe7,0),first=block(500,codec==='S_TEXT/UTF8'?'First line':'0,0,Default,,0,0,0,,{\\i1}First\\Nline'),second=block(3000,'Second line');
 const cluster=element(0x1f43b675,concat(time,first,second));
 const seek=(at)=>element(0x114d9b74,element(0x4dbb,concat(num(0x53ab,0x1c53bb6b,4),num(0x53ac,at,4))));
 const cl=seek(0).length+info.length+tracks.length;
 const point=(t,rel)=>element(0xbb,concat(num(0xb3,t),element(0xb7,concat(num(0xf7,1),num(0xf1,cl),num(0xf0,rel),num(0xb2,1500)))));
 const cues=element(0x1c53bb6b,concat(point(500,time.length),point(3000,time.length+first.length)));
 return concat(ebml,element(0x18538067,concat(seek(cl+cluster.length),info,tracks,cluster,withCues?cues:Buffer.alloc(0))));
};
const bus=()=>{const listeners=new Map();return {follow(k,f){const l=listeners.get(k)||[];l.push(f);listeners.set(k,l);},send(k,e={}){for(const f of listeners.get(k)||[])f(e);}};};
const classList=(...x)=>{const s=new Set(x);return {contains:k=>s.has(k),add:k=>s.add(k),remove:k=>s.delete(k)};};
const tick=async()=>{for(let i=0;i<8;i++)await new Promise(r=>setImmediate(r));};
function fixture({file=make(),ua='Mozilla Windows NT Electron/45',electron=true,platform='',legacy=false,range=true,defer=false}={}){
 let seq=0,clock=0,enabled=true,visible=true,list=[],nativeSelects=0;
 const timers=new Map(),requests=[],pending=[],published=[],player=bus(),videoBus=bus(),panel=bus(),select=bus(),handlers=new Map(),trackHandlers=new Map();
 function timeout(fn,ms){timers.set(++seq,{fn,at:clock+ms});return seq;}
 function clear(id){timers.delete(id);}
 async function advance(ms){const end=clock+ms;for(;;){const next=[...timers].filter(([,t])=>t.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!next)break;clock=next[1].at;timers.delete(next[0]);next[1].fn();await tick();}clock=end;await tick();}
 const button={classList:classList('hide')},nativeText={offsetHeight:0,textContent:''},box={classList:classList('hide'),children:[],appendChild(n){n.parentNode=this;this.children.push(n);}};
 const root={querySelector(q){return q==='.player-panel__subs'?button:q.includes(':not(.lg-mkv-sub)')?nativeText:q==='.player-video__subtitles'?box:null;}};
 const hash='a'.repeat(40),url='http://local:8090/stream/test.mkv?link='+hash+'&index=7&play';
 const data={url:url.replace('&play','&preload'),torrent_hash:hash};
 const video={tagName:'VIDEO',currentSrc:url,readyState:2,currentTime:1,seeking:false,
  textTracks:Object.assign([],{addEventListener(k,f){trackHandlers.set(k,f);},removeEventListener(k,f){if(trackHandlers.get(k)===f)trackHandlers.delete(k);}}),
  closest:()=>root,addEventListener(k,f){handlers.set(k,f);},removeEventListener(k,f){if(handlers.get(k)===f)handlers.delete(k);}};
 let current,opened=0,backs=0;
 const notices=[];
 const L={Controller:{enabled:()=>({name:'player_panel'})},Noty:{show:m=>notices.push(m)},Player:{listener:player,playdata:()=>current},PlayerVideo:{listener:videoBus,video:()=>video},PlayerPanel:{listener:panel},Select:{listener:select},Lang:{translate:k=>k},
  Platform:{is:p=>p===platform},Storage:{get:(k,d)=>k==='subtitles_source'?(legacy?'legacy':'torserver'):d}};
 const doc={body:{contains:n=>visible&&n===video},createElement(){return {style:{},textContent:'',remove(){box.children.splice(box.children.indexOf(this),1);}};}};
 const win={navigator:{userAgent:ua},electronAPI:electron?{}:null,URL,TextDecoder,AbortController,fetch(u,opts){
  const [,start,end]=/bytes=(\d+)-(\d+)/.exec(opts.headers.Range).map(Number);
  const bytes=file.subarray(start,Math.min(end+1,file.length));
  requests.push({url:u,start,end,signal:opts.signal});
  const response={status:range?206:200,headers:{get:k=>k==='content-length'?String(bytes.length):k==='content-range'&&range?'bytes '+start+'-'+(start+bytes.length-1)+'/'+file.length:null},arrayBuffer:async()=>Uint8Array.from(bytes).buffer};
  return defer?new Promise(r=>pending.push(()=>r(response))):Promise.resolve(response);
 }};
 videoBus.follow('subs',e=>{list=e.subs;published.push(list);if(list.length)button.classList.remove('hide');else button.classList.add('hide');});
 win.$=el=>({trigger(name){assert.equal(el,button);assert.equal(name,'hover:enter');opened++;}});
 function action(){
  const active={title:'title_settings',items:['size','speed','share','subs'].map(method=>({method})),onBack(){backs++;}};
  select.send('preshow',{active});select.send('preshow',{active});
  const actions=active.items.filter(i=>i.method==='glass_mkv_search');
  assert.ok(actions.length<=1);return actions[0];
 }
 function search(){action()?.onSelect();}
 const api=create(timeout,clear)(L,win,doc,()=>enabled);
 function start(override={}){const d=current={...data,...override};player.send('start',d);player.send('ready',d);videoBus.send('loadeddata');return d;}
 function menu(){const active={title:'player_subs',items:[{index:-1},...list],onSelect(a){nativeSelects++;panel.send('subsview',{status:a.index>=0});}};select.send('preshow',{active});return active;}
 return {action,search,notices,opened:()=>opened,backs:()=>backs,api,L,win,video,data,button,box,nativeText,requests,pending,published,handlers,trackHandlers,timers,advance,start,menu,list:()=>list,
  selectTrack(i=1){const m=menu();m.onSelect(m.items[i]);return m;},native(tracks){videoBus.send('subs',{subs:tracks});},setVisible(v){visible=v;},setDefer(v){defer=v;},disable(){enabled=false;api.stop();},destroy(){player.send('destroy');},nativeSelects:()=>nativeSelects};
}
test('integrated MKV fallback binds only once',()=>{
  assert.ok(src.indexOf(a)>=0 && src.indexOf(b)>src.indexOf(a));
  const f=fixture();assert.ok(f.api);
  assert.equal(create(()=>{},()=>{})(f.L,f.win,{},()=>true),null);
  assert.match(src,/bindPlayerMkvFallback\(\);/);
});
test('native caption, custom track, visible native menu, non-video player and GST never start range requests',async()=>{
 for(const mode of ['text','custom','button','object','gst','mp4','wrongFile','noTorrent']){
  const f=fixture(mode==='TV'?{platform:'webos'}:{});
  let extra={};
  if(mode==='text')f.video.textTracks.push({kind:'captions',mode:'disabled'});
  if(mode==='custom')f.video.customSubs=[{index:0,label:'Native'}];
  if(mode==='button')f.button.classList.remove('hide');
  if(mode==='object')f.video.tagName='OBJECT';
  if(mode==='gst')f.video.currentSrc='http://local:8090/gst/h/master.m3u8?index=7';
  if(mode==='mp4'){f.video.currentSrc=f.video.currentSrc.replace('.mkv','.mp4');extra={url:f.data.url.replace('.mkv','.mp4')};}
  if(mode==='wrongFile')f.video.currentSrc=f.video.currentSrc.replace('index=7','index=8');
  if(mode==='noTorrent')extra={torrent_hash:''};
  f.start(extra);f.search();await f.advance(30000);
  assert.equal(f.requests.length,0,mode);
  if(mode==='text'||mode==='custom'){assert.equal(f.list().length,1);assert.equal(f.list()[0]._glassMkv,undefined);}
  else assert.equal(f.published.length,0,mode);
 }
});
test('late native TextTrack with missing menu is handed to Lampa without parsing the file',async()=>{
 const f=fixture();f.start();await f.advance(1000);
 const track={kind:'subtitles',mode:'disabled',label:'Native'};
 f.video.textTracks.push(track);f.search();
 await f.advance(2000);
 assert.deepEqual(f.list(),[track]);assert.equal(f.requests.length,0);assert.equal(track.mode,'disabled');
});
test('native /subs response before manual search prevents discovery without overwriting tracks',async()=>{
 const f=fixture();f.start();await f.advance(2999);
 assert.equal(f.requests.length,0);const tracks=[{index:0,label:'TorrServer'}];f.native(tracks);f.search();await f.advance(5000);
 assert.equal(f.requests.length,0);assert.equal(f.list(),tracks);assert.equal(f.trackHandlers.size,0);
});
test('no native subtitles: discover only index, restore menu, fetch selected text, disable and seek',async()=>{
 const f=fixture();f.start();await f.advance(2999);assert.equal(f.requests.length,0);
 f.search();await tick();assert.equal(f.requests.length,2);assert.equal(f.list().length,1);assert.equal(f.list()[0].label,'Russian');
 assert.equal(f.box.children.length,0);assert.equal(f.handlers.size,0);assert.equal(f.requests[0].url,f.video.currentSrc+'&glass_subs=1');
 f.selectTrack();await tick();assert.equal(f.box.children[0].textContent,'First line');assert.ok(f.requests.length>=3);
 f.video.currentTime=3.5;f.handlers.get('timeupdate')();await tick();assert.equal(f.box.children[0].textContent,'Second line');
 f.video.currentTime=5;f.handlers.get('timeupdate')();assert.equal(f.box.children[0].textContent,'');
 f.selectTrack(0);assert.equal(f.box.children.length,0);assert.equal(f.handlers.size,0);
 f.selectTrack();await tick();f.disable();assert.equal(f.list().length,0);assert.equal(f.handlers.size,0);assert.equal(f.trackHandlers.size,0);
});
test('native /subs at 20 seconds replaces the early MKV menu',async()=>{
 const f=fixture();f.start();f.search();await tick();assert.ok(f.list()[0]._glassMkv);
 await f.advance(17000);const tracks=[{index:0,label:'TorrServer'}];f.native(tracks);
 await f.advance(3000);assert.equal(f.list(),tracks);assert.equal(f.requests.length,2);
});
test('late native tracks abort probe or selected fallback and preserve exact native list',async()=>{
 const f=fixture({defer:true});f.start();f.search();await tick();assert.equal(f.requests.length,1);
 const real=[{index:0,label:'Native'}];f.native(real);assert.equal(f.requests[0].signal.aborted,true);f.pending.shift()();await tick();
 assert.equal(f.requests.length,1);assert.equal(f.list(),real);
 const g=fixture();g.start();g.search();await tick();const m=g.selectTrack();await tick();assert.ok(g.box.children.length);
 g.native(real);assert.equal(g.box.children.length,0);assert.equal(g.list(),real);assert.equal(g.handlers.size,0);
 const old=g.nativeSelects();m.onSelect(m.items[1]);assert.equal(g.nativeSelects(),old);
});
test('native response while a selected fallback block is in flight aborts it and never paints stale text',async()=>{
 const f=fixture();f.start();f.search();await tick();f.setDefer(true);
 f.selectTrack();await tick();assert.equal(f.pending.length,1);
 const real=[{index:0,label:'Native late'}];f.native(real);
 assert.equal(f.requests.at(-1).signal.aborted,true);
 f.pending.shift()();await tick();assert.equal(f.list(),real);assert.equal(f.box.children.length,0);assert.equal(f.handlers.size,0);
});
test('native text track arrives without a subs event and takes precedence',async()=>{
 const f=fixture();f.start();f.search();await tick();f.selectTrack();await tick();
 const real={kind:'subtitles',mode:'disabled'};f.video.textTracks.push(real);f.trackHandlers.get('addtrack')();
 assert.deepEqual(f.list(),[real]);assert.equal(f.handlers.size,0);assert.equal(f.box.children.length,0);
});
test('no cues, bitmap tracks, missing Range support, and stale episode are safe',async()=>{
 for(const options of [{file:make('S_HDMV/PGS')},{file:make('S_TEXT/UTF8',false)},{range:false}]){
  const f=fixture(options);f.start();f.search();await tick();
  assert.ok(f.requests.length<=2);assert.deepEqual(f.list(),[]);assert.equal(f.handlers.size,0);
 }
 const f=fixture({defer:true});f.start();f.search();await tick();f.destroy();f.pending.shift()();await tick();
 assert.equal(f.requests[0].signal.aborted,true);assert.equal(f.published.length,0);
});
test('legacy mode waits for user action and ASS falls back as plain text',async()=>{
 const f=fixture({legacy:true,file:make('S_TEXT/ASS')});f.start();await f.advance(2999);assert.equal(f.requests.length,0);
 f.search();await tick();f.selectTrack();await tick();assert.equal(f.box.children[0].textContent,'First\nline');
});
if(process.env.MKV_TEST_FILE)test('FFmpeg-produced MKV with actual subtitle cue index',async()=>{
 const f=fixture({file:fs.readFileSync(process.env.MKV_TEST_FILE)});f.start();f.search();await tick();
 assert.equal(f.list().length,1);f.selectTrack();await tick();assert.match(f.box.children[0].textContent,/Test subtitle/);
 f.video.currentTime=3.5;f.handlers.get('timeupdate')();await tick();assert.match(f.box.children[0].textContent,/Second line/);
});

test('only an explicit action reads the MKV, including HTML video on TV and iPad',async()=>{
 for(const ua of ['Windows NT','WebOS SmartTV','iPad','Android TV']){
  const f=fixture({ua,electron:false,platform:'webos'});f.start();
  await f.advance(60000);assert.equal(f.requests.length,0);assert.equal(f.timers.size,0);
  assert.equal(f.action().title,'Найти субтитры в файле');assert.equal(f.requests.length,0);
  f.search();await tick();assert.equal(f.requests.length,2);assert.equal(f.opened(),1);assert.equal(f.backs(),1);
  assert.equal(f.action(),undefined);f.search();await tick();assert.equal(f.requests.length,2);assert.equal(f.opened(),1);
 }
});
test('failed range can be retried, double invocation is coalesced and stale actions ignored',async()=>{
 const f=fixture({defer:true});f.start();const old=f.action();f.search();f.search();await tick();
 assert.equal(f.requests.length,1);f.pending.shift()();await tick();f.pending.shift()();await tick();
 assert.equal(f.opened(),1);f.destroy();f.button.classList.add('hide');f.start();old.onSelect();await tick();
 assert.equal(f.requests.length,2);
 const g=fixture({range:false});g.start();g.search();await tick();assert.match(g.notices.at(-1),/Повторите/);
 g.win.fetch=fixture().win.fetch;g.search();await tick();assert.equal(g.opened(),1);
});

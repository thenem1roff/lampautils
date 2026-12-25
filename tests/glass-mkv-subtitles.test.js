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
 const time=num(0xe7,0),first=block(500,['S_TEXT/ASS','S_TEXT/SSA'].includes(codec)?'0,0,Default,,0,0,0,,{\\i1}First\\Nline':'First line'),second=block(3000,'Second line');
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
function fixture({remember=false,store={},file=make(),ua='Mozilla Windows NT Electron/45',electron=true,platform='',legacy=false,range=true,defer=false}={}){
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
  Platform:{is:p=>p===platform},Storage:{set:(k,v)=>{store[k]=v;},get:(k,d)=>k==='subtitles_source'?(legacy?'legacy':'torserver'):(k in store?store[k]:d)}};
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
 let nativeRequests=0;
 player.follow('ready',()=>{if(L.Storage.get('subtitles_source','torserver')!=='legacy')nativeRequests++;});
 function search(checked=true){const a=action();if(a){assert.equal(a.checkbox,true);a.checked=checked;a.onCheck(a);}}
 let api;
 if(remember){
  L.PlayerPanel.setTracks=()=>{};
  const memory=src.slice(src.indexOf('    // Remember explicit audio choices'),src.indexOf('    // Reuse the native /cache'));
  const bind=new Function('Lampa','pluginEnabled','getUiLang','init','win','doc',memory+
   ';var integratedMkvSubtitles;bindPlayerAudioMemory();return integratedMkvSubtitles=init(Lampa,win,doc,pluginEnabled);');
  api=bind(L,()=>enabled,()=> 'ru',create(timeout,clear),win,doc);
 }else api=create(timeout,clear)(L,win,doc,()=>enabled);
 function start(override={}){const d=current={...data,...override};player.send('start',d);player.send('ready',d);videoBus.send('loadeddata');return d;}
 function menu(){const active={title:'player_subs',items:[{index:-1},...list],onSelect(a){nativeSelects++;panel.send('subsview',{status:a.index>=0});}};select.send('preshow',{active});return active;}
 return {action,search,nativeRequests:()=>nativeRequests,notices,opened:()=>opened,backs:()=>backs,api,L,win,video,data,button,box,nativeText,requests,pending,published,handlers,trackHandlers,timers,advance,start,menu,list:()=>list,
  selectTrack(i=1){const m=menu();m.onSelect(m.items[i]);return m;},native(tracks){videoBus.send('subs',{subs:tracks});},setVisible(v){visible=v;},setDefer(v){defer=v;},disable(){enabled=false;api.stop();},destroy(){player.send('destroy');},nativeSelects:()=>nativeSelects};
}
test('integrated MKV fallback binds only once',()=>{
  assert.ok(src.indexOf(a)>=0 && src.indexOf(b)>src.indexOf(a));
  const f=fixture();assert.ok(f.api);
  assert.equal(create(()=>{},()=>{})(f.L,f.win,{},()=>true),null);
  assert.match(src,/bindPlayerMkvFallback\(\);/);
});
test('default uses native search; preference survives new files, new sessions and switching off',async()=>{
 const store={},f=fixture({store});f.start();await f.advance(60000);
 assert.equal(f.nativeRequests(),1);assert.equal(f.requests.length,0);assert.equal(f.action().checked,false);
 f.search();await tick();assert.equal(f.requests.length,2);assert.equal(f.action().checked,true);
 assert.equal(f.opened(),0);assert.equal(f.button.classList.contains('hide'),false);
 f.destroy();f.video.currentSrc=f.video.currentSrc.replace('index=7','index=8');
 f.start({url:f.video.currentSrc});await tick();assert.equal(f.requests.length,4);assert.equal(f.nativeRequests(),1);
 assert.match(f.requests[2].url,/index=8/);f.destroy();
 const g=fixture({store}),get=g.L.Storage.get;
 g.video.readyState=0;g.start();await tick();assert.equal(g.nativeRequests(),0);
 assert.equal(g.L.Storage.get,get);assert.equal(g.L.Storage.get('subtitles_source'),'torserver');
 assert.equal(g.requests.length,2);assert.equal(g.timers.size,0);assert.equal(g.opened(),0);
 g.search(false);assert.equal(g.action().checked,false);assert.equal(g.list().length,0);
 const h=fixture({store});h.start();await tick();assert.equal(h.nativeRequests(),1);assert.equal(h.requests.length,0);
});
test('unrelated streams never suppress native source or fetch a range',async()=>{
 for(const mode of ['object','gst','mp4','wrongFile','noTorrent','iptv','tv','otherOrigin']){
  const f=fixture({store:{glass_mkv_subtitles:true}}),extra={};
  if(mode==='object')f.video.tagName='OBJECT';
  if(mode==='gst')extra.url=f.video.currentSrc='http://local:8090/gst/h/master.m3u8?index=7';
  if(mode==='mp4')extra.url=f.video.currentSrc=f.video.currentSrc.replace('.mkv','.mp4');
  if(mode==='wrongFile')f.video.currentSrc=f.video.currentSrc.replace('index=7','index=8');
  if(mode==='otherOrigin')f.video.currentSrc=f.video.currentSrc.replace('local','other');
  if(mode==='noTorrent')extra.torrent_hash='';
  if(mode==='iptv'||mode==='tv')extra[mode]=true;
  f.start(extra);await tick();assert.equal(f.requests.length,0,mode);assert.equal(f.nativeRequests(),1,mode);
 }
});
test('settings menu remains usable when native subtitles exist',async()=>{
 const f=fixture();f.start();const tracks=[{index:0,label:'Native'}];f.video.customSubs=tracks;f.native(tracks);
 f.search();await tick();assert.ok(f.list()[0]._glassMkv);f.search(false);assert.deepEqual(f.list(),tracks);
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
test('late native event cannot displace Glass; disabling restores tracks and cancels stale menu',async()=>{
 const f=fixture();f.start();f.search();await tick();const m=f.selectTrack();await tick();
 const real=[{index:0,label:'Native'}];f.native(real);assert.ok(f.list()[0]._glassMkv);assert.ok(f.box.children.length);
 f.search(false);assert.deepEqual(f.list(),real);assert.equal(f.handlers.size,0);assert.equal(f.box.children.length,0);
 const old=f.nativeSelects();m.onSelect(m.items[1]);assert.equal(f.nativeSelects(),old);
});
test('disabling during discovery or block read aborts and never paints stale text',async()=>{
 for(const duringSearch of [true,false]){
  const f=fixture({defer:duringSearch});f.start();f.search();await tick();
  if(!duringSearch){f.setDefer(true);f.selectTrack();await tick();}
  assert.equal(f.pending.length,1);f.search(false);assert.equal(f.requests.at(-1).signal.aborted,true);
  f.pending.shift()();await tick();assert.equal(f.list().length,0);assert.equal(f.box.children.length,0);
 }
});
test('ready listener exception cannot leave a global storage override',()=>{
 const f=fixture({store:{glass_mkv_subtitles:true}}),get=f.L.Storage.get;
 f.L.Player.listener.follow('ready',()=>{throw Error('test');});
 assert.throws(()=>f.start(),/test/);assert.equal(f.L.Storage.get,get);f.destroy();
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

test('HTML video on TV and tablet starts immediately, without opening a menu',async()=>{
 for(const ua of ['Windows NT','WebOS SmartTV','iPad','Android TV']){
  const f=fixture({ua,electron:false,store:{glass_mkv_subtitles:true}});f.start();await tick();
  assert.equal(f.action().checked,true);assert.equal(f.requests.length,2);assert.equal(f.opened(),0);
  assert.equal(f.list().length,1);assert.equal(f.nativeRequests(),0);
 }
});
test('failed range can be retried, double invocation is coalesced and stale actions ignored',async()=>{
 const f=fixture({defer:true});f.start();const old=f.action();f.search();f.search();await tick();
 assert.equal(f.requests.length,1);f.pending.shift()();await tick();f.pending.shift()();await tick();
 f.search(false);f.destroy();f.start();old.onCheck({checked:true});await tick();
 assert.equal(f.requests.length,2);assert.equal(f.action().checked,false);
 const g=fixture({range:false});g.start();g.search();await tick();assert.match(g.notices.at(-1),/Не удалось/);
 g.search(false);g.win.fetch=fixture().win.fetch;g.search();await tick();assert.equal(g.list().length,1);
});

test('automatic missing Range falls back once for this video without replaying ready or changing preference',async()=>{
  const store={glass_mkv_subtitles:true},f=fixture({range:false,store});let requests=[],tracks=[];
  f.L.Torserver={url:()=>'http://local:8090'};f.L.Reguest=function(){this.timeout=()=>{};this.clear=()=>{};this.silent=(url,ok,fail)=>requests.push({url,ok,fail});};
  f.L.Player.subtitles=list=>tracks.push(list);
  f.start();await tick();assert.equal(requests.length,1);assert.equal(f.nativeRequests(),0);
  assert.match(requests[0].url,/^http:\/\/local:8090\/subs\/[a-f0-9]{40}\/7$/);
  f.L.Player.listener.send('ready',f.L.Player.playdata());await tick();assert.equal(requests.length,1);
  requests[0].ok([{index:0,format:'ass',title:'Russian',url:'https://outside.invalid/a'}]);
  assert.match(tracks[0][0].url,/^http:\/\/local:8090\/subs\/.+\?track=0&format=original$/);
  f.L.Player.listener.send('ready',f.L.Player.playdata());await tick();assert.equal(requests.length,1);
  assert.equal(f.notices.length,1);assert.equal(store.glass_mkv_subtitles,true);
  f.start();await tick();f.destroy();requests[1].ok([{index:1}]);assert.equal(tracks.length,1);
});
test('automatic failure is visible on older players without native retry API, not after changing episode',async()=>{
  const f=fixture({range:false,store:{glass_mkv_subtitles:true}});f.start();await tick();assert.match(f.notices.at(-1),/Не удалось/);
  const g=fixture({range:false,defer:true,store:{glass_mkv_subtitles:true}});g.start();await tick();g.destroy();g.pending.shift()();await tick();assert.equal(g.notices.length,0);
});
test('reselecting retries a failed subtitle cue, not on every timeupdate',async()=>{
  const f=fixture(),clock=Date.now;let time=clock(),failed=0;Date.now=()=>time;
  try{
    f.start();f.search();await tick();const good=f.win.fetch;
    f.win.fetch=()=>{failed++;return Promise.reject(Error('offline'));};
    f.selectTrack();await tick();time+=2000;f.handlers.get('timeupdate')();await tick();
    for(let i=0;i<20;i++){time+=2000;f.handlers.get('timeupdate')();await tick();}
    assert.ok(failed<=4); // two cues in the prefetch window, two attempts per cue
    f.win.fetch=good;f.selectTrack(0);f.selectTrack();await tick();
    assert.equal(f.box.children[0]?.textContent,'First line');
  }finally{Date.now=clock;}
});
const pref='appletv_agnative_player_subtitle_prefs_v1',rememberKey='appletv_agnative_player_audio_remember';
test('Glass restores explicit subtitle, paints selected text, and remembers Off across sessions',async()=>{
 const store={glass_mkv_subtitles:true},spawn=()=>fixture({remember:true,store});
 const f=spawn();f.start();await tick();f.selectTrack();await tick();
 assert.equal(store[pref][0].choice.label,'russian');assert.equal(store[pref][0].choice.codec,'utf8');f.destroy();
 const g=spawn();g.start();await tick();assert.equal(g.list()[0].selected,true);
 assert.equal(g.box.children[0].textContent,'First line');assert.equal(g.opened(),0);
 g.selectTrack(0);assert.equal(g.box.children.length,0);assert.deepEqual(store[pref][0].choice,{off:true});g.destroy();
 const h=spawn();h.start();await tick();assert.equal(h.list()[0].mode,'disabled');assert.equal(h.handlers.size,0);
});
test('native choices use the torrent, language, label and codec, never the menu position',()=>{
 const store={},f=fixture({remember:true,store});
 const sub=(index,codec,lang='rus')=>({index,label:'Full',language:lang,_glassCodec:codec,url:'https://example.invalid/private'});
 f.start();f.native([sub(0,'S_TEXT/ASS'),sub(1,'S_TEXT/UTF8')]);f.selectTrack(2);
 assert.ok(!JSON.stringify(store).includes('private'));f.destroy();
 f.start();f.native([sub(0,'S_TEXT/UTF8','ru'),sub(1,'S_TEXT/ASS')]);assert.equal(f.list()[0].mode,'showing');assert.equal(f.list()[1].mode,'disabled');
 f.start({torrent_hash:'b'.repeat(40)});f.native([sub(0,'S_TEXT/UTF8')]);assert.equal(f.list()[0].mode,undefined);
 f.start();f.native([sub(0,'S_TEXT/UTF8'),sub(1,'S_TEXT/UTF8')]);assert.ok(f.list().every(t=>!t.selected));f.selectTrack(2);assert.equal(store[pref].length,0);
});
test('disabled memory, stale menus and unrelated sources cannot overwrite the saved choice',()=>{
 const store={},f=fixture({remember:true,store}),rows=()=>[{index:0,label:'A'},{index:1,label:'B'}];
 f.start();f.native(rows());const old=f.selectTrack(2);f.destroy();f.start();f.native(rows());old.onSelect(old.items[1]);
 assert.equal(store[pref][0].choice.label,'b');
 store[rememberKey]=false;f.start();f.native(rows());assert.ok(f.list().every(t=>!t.selected));f.selectTrack(1);
 assert.equal(store[pref][0].choice.label,'b');store[rememberKey]=true;
 f.start({iptv:true});f.native(rows());f.selectTrack(1);assert.equal(store[pref][0].choice.label,'b');
});

// Real container structure with a legacy video-only index, text TrackEntries,
// BlockGroups and multi-cluster timestamps (no real audiovisual content).
const legacyFixture=opts=>fixture({electron:false,ua:'Mozilla/5.0 Chrome/141.0',...opts});
function legacyMkv({codec='S_TEXT/UTF8',mediaSize=0,mode='legacy',compressed=false,unknown=false,firstGap=3000,mediaCount=1,captionText='long <i>safe</i> line'}={}){
 const ebml=element(0x1a45dfa3,str(0x4282,'matroska')),info=element(0x1549a966,num(0x2ad7b1,1000000));
 const video=element(0xae,concat(num(0xd7,1),num(0x83,1),str(0x86,'V_MPEG4/ISO/AVC')));
 const sub=(id,ct,lang,label,more=Buffer.alloc(0))=>element(0xae,concat(num(0xd7,id),num(0x83,17),str(0x86,ct),str(0x22b59c,lang),str(0x536e,label),
   num(0x88,id===2?1:0),num(0x55aa,id===2?1:0),more));
 const tracks=element(0x1654ae6b,concat(video,sub(2,codec,'rus','Main',compressed?element(0x6d80,Buffer.alloc(0)):Buffer.alloc(0)),
   sub(3,'S_TEXT/UTF8','eng','Other'),sub(4,'S_HDMV/PGS','rus','Bitmap')));
 const group=(id,dt,dur,data)=>{
   const h=Buffer.alloc(4);h[0]=0x80+id;h.writeInt16BE(dt,1);
   // Duration can legally be before the block.
   return element(0xa0,concat(num(0x9b,dur),element(0xa1,concat(h,Buffer.from(data)))));
 };
 const caption=s=>['S_TEXT/ASS','S_TEXT/SSA'].includes(codec)?'10,0,Default,,0,0,0,,{\\i1}'+s.replace(/\n/g,'\\N'):/^D_WEBVTT\//.test(codec)?'cue-id\nposition:90%\n'+s:s;
 const makeCluster=(ms,blocks)=>unknown?concat(hex(0x1f43b675),Buffer.from([0xff]),num(0xe7,ms),...blocks):element(0x1f43b675,concat(num(0xe7,ms),...blocks));
 const videoBlock=element(0xa3,concat(Buffer.from([0x81,0,0,0x80]),Buffer.alloc(mediaSize,0x51)));
 const main=group(2,500,7000,caption(captionText)),other=group(3,700,4000,'other language');
 const a=makeCluster(0,[...Array(mediaCount).fill(videoBlock),main,other]);
 const b=makeCluster(firstGap,[videoBlock,group(2,-250,1500,caption('overlap\nsecond')),group(3,800,1000,'third')]);
 const c=makeCluster(firstGap+3000,[group(2,1000,2000,caption('next cue'))]);
 const seek=at=>element(0x114d9b74,element(0x4dbb,concat(num(0x53ab,0x1c53bb6b,4),num(0x53ac,at,4))));
 const cl=seek(0).length+info.length+tracks.length;
 const point=(time,track,offset,relative)=>element(0xbb,concat(num(0xb3,time),element(0xb7,concat(num(0xf7,track),num(0xf1,offset,4),
   relative===undefined?Buffer.alloc(0):num(0xf0,relative),Buffer.alloc(0)))));
 const cues=element(0x1c53bb6b,concat(point(0,1,cl),point(firstGap,1,cl+a.length),point(firstGap+3000,1,cl+a.length+b.length),
   mode==='unlocated'?point(500,2,cl):Buffer.alloc(0),
   mode==='mixed-indexed'?point(700,3,cl,num(0xe7,0).length+mediaCount*videoBlock.length+main.length):Buffer.alloc(0),
   mode==='duplicate'?point(200,1,cl):Buffer.alloc(0)));
 return concat(ebml,element(0x18538067,concat(seek(cl+a.length+b.length+c.length),info,tracks,a,b,c,cues)));
}
test('legacy video-only Cues: choose a track, scan nearby clusters, preserve overlap, seek and Off',async()=>{
 for(const mode of ['legacy','unlocated','duplicate']){
  const f=legacyFixture({file:legacyMkv({mode})});f.start();f.search();await tick();
  assert.equal(f.requests.length,2);assert.equal(f.list().length,2);
  assert.deepEqual(f.list().map(x=>[x.language,x.default,x.forced]),[['rus',true,true],['eng',false,false]]);
  f.video.currentTime=3.5;f.selectTrack();await tick();
  assert.match(f.box.children[0]?.textContent,/long safe line/);
  assert.match(f.box.children[0]?.textContent,/overlap\nsecond/);
  assert.doesNotMatch(f.box.children[0].textContent,/other language/);
  f.video.seeking=true;f.handlers.get('seeking')();assert.equal(f.box.children[0].textContent,'');
  f.video.currentTime=8;f.video.seeking=false;f.handlers.get('seeked')();await tick();
  assert.equal(f.box.children[0].textContent,'next cue');
  f.video.currentTime=10;f.handlers.get('timeupdate')();assert.equal(f.box.children[0].textContent,'');
  f.selectTrack(2);f.video.currentTime=1;f.handlers.get('timeupdate')();await tick();
  assert.equal(f.box.children[0]?.textContent,'other language');
  f.selectTrack(0);assert.equal(f.handlers.size,0);assert.equal(f.box.children.length,0);
  const old=f.requests.length;await f.advance(10000);assert.equal(f.requests.length,old);assert.equal(f.timers.size,0);
 }
});
test('legacy unindexed subtitles support plain ASCII, SRT, ASS, SSA and embedded WebVTT',async()=>{
 for(const codec of ['S_TEXT/ASCII','S_TEXT/UTF8','S_TEXT/ASS','S_TEXT/SSA','S_TEXT/WEBVTT','D_WEBVTT/SUBTITLES','D_WEBVTT/CAPTIONS']){
  const f=legacyFixture({file:legacyMkv({codec})});f.start();f.search();await tick();f.selectTrack();await tick();
  assert.equal(f.box.children[0]?.textContent,'long safe line',codec);
  assert.equal(f.list()[0]._glassCodec,codec);f.destroy();assert.equal(f.handlers.size,0);
 }
});
test('indexed WebVTT and ASCII bypass ASS parsing; all plain text uses textContent',async()=>{
 for(const codec of ['S_TEXT/ASCII','S_TEXT/WEBVTT']){
  const old=make(codec);
  // build exact indexed fixture with a UTF-8 payload and same-length codec area by using make's codec-aware text
  const f=fixture({file:old});f.start();f.search();await tick();
  assert.equal(f.list()[0]._glassCodec,codec);f.selectTrack();await tick();
  assert.equal(f.box.children[0]?.textContent,'First line',codec);
 }
});
test('unindexed scanning skips large media blocks, caps window size, and never starts on discovery',async()=>{
 const f=legacyFixture({file:legacyMkv({mediaSize:2*1024*1024})});
 f.start();f.search();await tick();assert.equal(f.requests.length,2);
 f.selectTrack();await tick();
 assert.equal(f.box.children[0]?.textContent,'long safe line');
 const requests=f.requests.slice(2);
 assert.ok(requests.length>=2);
 assert.ok(requests.every(r=>r.end-r.start+1<=524288));
 assert.ok(requests.some((r,i)=>i>0&&r.start-requests[i-1].end>524288),'skip a large media payload');
 assert.ok(requests.reduce((sum,r)=>sum+r.end-r.start+1,0)<4*1024*1024);
 f.destroy();assert.equal(f.timers.size,0);
});
test('legacy scan cancels pending data on seek and switch, and rejects late responses',async()=>{
 const f=legacyFixture({file:legacyMkv()});f.start();f.search();await tick();
 f.setDefer(true);f.selectTrack();await tick();assert.equal(f.pending.length,1);
 f.video.seeking=true;f.handlers.get('seeking')();assert.ok(f.requests.at(-1).signal.aborted);
 f.pending.shift()();await tick();assert.equal(f.box.children.length,0);
 f.video.currentTime=8;f.video.seeking=false;f.setDefer(false);f.handlers.get('seeked')();await tick();
 assert.equal(f.box.children[0]?.textContent,'next cue');
 f.setDefer(true);f.selectTrack(2);await tick();const last=f.requests.at(-1);
 f.search(false);assert.equal(last.signal.aborted,true);f.pending.shift()();await tick();
 assert.equal(f.box.children.length,0);assert.equal(f.handlers.size,0);assert.equal(f.timers.size,0);
});
test('huge or compressed legacy tracks fail safely; no full-file scan or forged bitmap text',async()=>{
 let f=legacyFixture({file:legacyMkv({mediaSize:25*1024*1024})});f.start();f.search();await tick();
 f.selectTrack();await tick();assert.ok(f.requests.length<8);assert.ok(f.notices.some(s=>/неиндексированных/.test(s)));
 f.destroy();assert.equal(f.handlers.size,0);
 f=legacyFixture({file:legacyMkv({compressed:true})});f.start();f.search();await tick();
 assert.deepEqual(f.list().map(t=>t.label),['Other']);
});
test('unknown-sized legacy clusters remain bounded by video cue offsets',async()=>{
 const f=legacyFixture({file:legacyMkv({unknown:true})});f.start();f.search();await tick();
 f.video.currentTime=3.5;f.selectTrack();await tick();
 assert.match(f.box.children[0]?.textContent,/long safe line/);assert.match(f.box.children[0]?.textContent,/overlap/);
});

if(process.env.MKV_LEGACY_FILE)test('FFmpeg-produced silent video with only video Cues: real EBML block groups and seeks',async()=>{
 const f=legacyFixture({file:fs.readFileSync(process.env.MKV_LEGACY_FILE)});f.start();f.search();await tick();
 assert.equal(f.list().length,1);assert.equal(f.requests.length,2);
 f.selectTrack();await tick();assert.equal(f.box.children[0]?.textContent,'Test subtitle');
 f.video.currentTime=3.5;f.handlers.get('timeupdate')();await tick();assert.equal(f.box.children[0]?.textContent,'Second line');
 f.video.currentTime=8;f.handlers.get('timeupdate')();await tick();assert.equal(f.box.children[0]?.textContent,'');
});
if(process.env.MKV_WEBVTT_FILE)test('FFmpeg-produced MKV with WebM-mapped embedded WebVTT',async()=>{
 const f=fixture({file:fs.readFileSync(process.env.MKV_WEBVTT_FILE)});f.start();f.search();await tick();
 assert.equal(f.list().length,1);assert.equal(f.list()[0]._glassCodec,'D_WEBVTT/SUBTITLES');f.selectTrack();await tick();
 assert.equal(f.box.children[0]?.textContent,'Test subtitle');f.video.currentTime=3.5;f.handlers.get('timeupdate')();await tick();
 assert.equal(f.box.children[0]?.textContent,'Second line');
});

test('WebVTT cue entities become literal text, never DOM markup',async()=>{
 for(const codec of ['S_TEXT/WEBVTT','D_WEBVTT/SUBTITLES']){
  const f=legacyFixture({file:legacyMkv({codec,captionText:'&lt;img src=x onerror=alert(1)&gt; &amp; <b>safe</b>'})});
  f.start();f.search();await tick();f.selectTrack();await tick();
  assert.equal(f.box.children[0]?.textContent,'<img src=x onerror=alert(1)> & safe');
  assert.equal('innerHTML' in f.box.children[0],false);
 }
});
test('unindexed remember choice restores the same language, codec and Off',async()=>{
 const store={glass_mkv_subtitles:true},file=legacyMkv();
 let f=legacyFixture({file,remember:true,store});f.start();await tick();f.selectTrack(2);await tick();
 assert.equal(f.box.children[0]?.textContent,'other language');f.destroy();
 f=legacyFixture({file,remember:true,store});f.start();await tick();
 assert.equal(f.box.children[0]?.textContent,'other language');
 f.selectTrack(0);assert.equal(f.box.children.length,0);f.destroy();
 f=legacyFixture({file,remember:true,store});f.start();await tick();assert.equal(f.requests.length,2);
});
test('unindexed I/O budget is shared across repeated choices, and throttled timer is canceled',async()=>{
 const fixed=Date.now();const previous=Date.now;Date.now=()=>fixed;
 try{
  const f=legacyFixture({file:legacyMkv({mediaSize:96*1024,mediaCount:180})});
  f.start();f.search();await tick();f.selectTrack();
  for(let i=0;i<8;i++)await tick();
  const total=()=>f.requests.slice(2).reduce((sum,r)=>sum+r.end-r.start+1,0);
  assert.ok(total()<=8*1024*1024);assert.ok(total()>6*1024*1024);assert.ok(f.timers.size<=1);
  f.selectTrack(0);assert.equal(f.timers.size,0);
  const old=total();f.selectTrack();await tick();
  assert.ok(total()<=8*1024*1024);assert.ok(total()-old<524288);
  f.destroy();assert.equal(f.timers.size,0);
 }finally{Date.now=previous;}
});

test('Electron desktop identification blocks the unindexed range scan without suppressing indexed tracks',async()=>{
 for(const desktop of [
   {electron:true,ua:'Mozilla Chrome/141'},
   {electron:false,ua:'Mozilla/5.0 Windows NT Electron/45.3.2'},
   {electron:false,ua:'Mozilla Chrome/141',platform:'electron'}
 ]){
  const f=fixture({...desktop,file:legacyMkv()});
  f.start();f.search();await tick();
  assert.equal(f.requests.length,2,'only the old discovery header and Cues requests');
  assert.deepEqual(f.list(),[]);assert.ok(f.notices.some(s=>/Lampa Desktop/.test(s)));
  assert.equal(f.handlers.size,0);await f.advance(10000);assert.equal(f.requests.length,2);
  const g=fixture({...desktop,file:legacyMkv({mode:'mixed-indexed'})});
  g.start();g.search();await tick();
  assert.deepEqual(g.list().map(t=>t.label),['Other']);
  g.selectTrack();await tick();
  assert.equal(g.box.children[0]?.textContent,'other language');
  assert.ok(g.requests.slice(2).every(r=>r.end-r.start+1<=8192),'old indexed cue read only');
  g.selectTrack(0);assert.equal(g.handlers.size,0);
  const h=fixture({...desktop,file:make('S_TEXT/WEBVTT')});
  h.start();h.search();await tick();h.selectTrack();await tick();
  assert.equal(h.box.children[0]?.textContent,'First line');h.destroy();
 }
});
test('unindexed desktop refusal preserves the native TorrServer list recovery and preference',async()=>{
 const f=fixture({store:{glass_mkv_subtitles:true},file:legacyMkv(),electron:true});
 let calls=[],recovered=[];
 f.L.Torserver={url:()=>'http://local:8090'};
 f.L.Reguest=function(){this.timeout=()=>{};this.clear=()=>{};this.silent=(url,ok)=>calls.push({url,ok});};
 f.L.Player.subtitles=items=>recovered.push(items);
 f.start();await tick();assert.equal(f.requests.length,2);assert.equal(calls.length,1);
 calls[0].ok([{index:2,format:'srt',lang:'ru',title:'Native'}]);
 assert.equal(recovered[0][0].label,'Native');assert.equal(f.action().checked,true);
 f.destroy();assert.equal(f.handlers.size,0);
});
test('unindexed browser path remains available on non-Electron PC, NW, television and mobile',async()=>{
 for(const p of [{platform:'',ua:'Windows NT Chrome/141'},{platform:'nw',ua:'NWJS Chrome/141'},
                 {platform:'webos',ua:'WebOS'},{platform:'android',ua:'Android TV'},{platform:'apple',ua:'iPad Safari'}]){
  const f=legacyFixture({...p,file:legacyMkv()});
  f.start();f.search();await tick();assert.equal(f.list().length,2);
  f.selectTrack();await tick();assert.equal(f.box.children[0]?.textContent,'long safe line');
  f.destroy();assert.equal(f.handlers.size,0);
 }
});

test('large legacy desktop MKV never schedules the new range traffic after refusal',async()=>{
 const f=fixture({file:legacyMkv({mediaSize:96*1024,mediaCount:180}),electron:true});
 f.start();f.search();await tick();
 assert.equal(f.requests.length,2);
 assert.ok(f.notices.some(s=>/Lampa Desktop/.test(s)));
 assert.deepEqual(f.list(),[]);
 f.video.currentTime=20;f.selectTrack(0);await f.advance(10000);
 assert.equal(f.requests.length,2);assert.equal(f.handlers.size,0);assert.equal(f.timers.size,0);
 f.destroy();
});

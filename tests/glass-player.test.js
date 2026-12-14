const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass.js'),'utf8');
const block=source.slice(source.indexOf('// BEGIN PLAYER GLASS'),source.indexOf('// END PLAYER GLASS'));
function harness(){
 const events={}, playerEvents={};
 let work={torrent_hash:'abc'}, enabled=true;
 const attrs={};
 const node={getAttribute:k=>attrs[k],setAttribute:(k,v)=>attrs[k]=v,removeAttribute:k=>delete attrs[k]};
 const Lampa={Listener:{follow:(n,fn)=>events[n]=fn},Player:{listener:{follow:(n,fn)=>playerEvents[n]=fn},playdata:()=>work,render:()=>({find:()=>[node]})},Torserver:{url:()=>'http://ts:8090'}};
 const api=new Function('BODY_CLASS','Lampa','pluginEnabled',block+';return {playerGlassCSS,formatPlayerCache,bindPlayerCache};')('glass',Lampa,()=>enabled);
 api.bindPlayerCache();
 return {api,events,playerEvents,attrs,setWork:v=>work=v,setEnabled:v=>enabled=v};
}
const mib=1024*1024;
const data={Hash:'abc',Filled:324*mib,Capacity:1024*mib};
test('cache uses real bytes and actual percentage, handles zero and over-capacity',()=>{
 const f=harness().api.formatPlayerCache;
 assert.equal(f(data),'324/1024 МБ (32%)');
 assert.equal(f({Filled:0,Capacity:mib}),'0/1 МБ (0%)');
 assert.equal(f({Filled:2*mib,Capacity:mib}),'2/1 МБ (200%)');
 assert.equal(f({Filled:1,Capacity:0}),'');
 assert.equal(f({Filled:null,Capacity:mib}),'');
 assert.equal(f({Filled:NaN,Capacity:mib}),'');
});
test('native cache and GST heartbeat update without requests or timers',()=>{
 const h=harness(), e=h.events;
 const cache={url:'http://ts:8090/cache',post_data:'{"action":"get","hash":"abc"}'};
 e.request_before({params:cache});e.request_secuses({params:cache,data});
 assert.equal(h.attrs['data-glass-cache'],'324/1024 МБ (32%)');
 const gst={url:'http://ts:8090/gst/abc/heartbeat'};
 e.request_before({params:gst});e.request_secuses({params:gst,data:{Filled:0,Capacity:mib}});
 assert.equal(h.attrs['data-glass-cache'],'0/1 МБ (0%)');
 e.request_before({params:gst});e.request_error({params:gst});assert.equal(h.attrs['data-glass-cache'],undefined);
});
test('ignore unrelated responses, old episodes, disabled theme and out-of-order requests',()=>{
 const h=harness(), e=h.events, old={url:'http://ts:8090/gst/abc/heartbeat'}, next={url:old.url};
 const unrelated={url:'http://other/gst/abc/heartbeat'};
 e.request_before({params:unrelated});e.request_secuses({params:unrelated,data});assert.equal(h.attrs['data-glass-cache'],undefined);
 e.request_before({params:old});h.playerEvents.destroy();h.setWork({torrent_hash:'abc'});
 e.request_secuses({params:old,data});assert.equal(h.attrs['data-glass-cache'],undefined);
 e.request_before({params:old});e.request_before({params:next});e.request_secuses({params:next,data:{Filled:mib,Capacity:mib}});
 e.request_secuses({params:old,data});assert.equal(h.attrs['data-glass-cache'],'1/1 МБ (100%)');
 h.playerEvents.start();h.setEnabled(false);e.request_before({params:next});e.request_secuses({params:next,data});assert.equal(h.attrs['data-glass-cache'],undefined);
});
test('scoped CSS removes full-screen filter, preserves native state and fallback icons',()=>{
 const css=harness().api.playerGlassCSS();
 assert.match(css,/body\.glass \.player \.player-video__overlay\{background:transparent !important; background-image:none/);
 assert.match(css,/\.value--pieces\[data-glass-cache\]::before\{content:attr\(data-glass-cache\)/);
 assert.match(css,/@supports \(\(-webkit-mask-image: none\) or \(mask-image: none\)\)/);
 assert.match(css,/\.player-panel__playpause > div:first-child svg/);
 assert.match(css,/\.player-panel__playpause > div:last-child svg/);
 assert.match(css,/\.player-panel__timeline\.focus/);
 assert.doesNotMatch(css,/\.panel--visible\{|\.panel--paused\{|\.player-panel__timeline\{[^}]*display:/);
 assert.doesNotMatch(css,/https?:\/\/(?!www\.w3\.org)/);
});

test('player chrome scales with viewport height, not catalogue or video font',()=>{
 const css=harness().api.playerGlassCSS();
 const chrome=['player-panel','player-info','player-footer','player-skip','player-video__paused','player-video__loader','playback-info'];
 const main=css.split('\n').find(line=>line.includes('font-size:1.7vh !important;'));
 for(const name of chrome)assert.ok(main.includes('body.glass .player .'+name),name);
 assert.match(main,/font-size:clamp\(12px,min\(1\.7vh,1\.1vw\),38px\) !important/);
 assert.doesNotMatch(main,/subtitles|\.player-video__video|body\.glass \.player[,{]/);
 assert.match(css,/@media \(max-height: 705px\)\{\n[^{}]+\{font-size:12px !important;/);
 assert.match(css,/@media \(orientation: portrait\)\{\n[^{}]+\{font-size:14px !important; font-size:clamp\(14px,1\.7vw,22px\)/);
 assert.match(css,/body\.glass\.true--mobile \.player \.player-panel \.button:not\(\.player-panel__quality\)\{min-width:44px;min-height:44px;/);
 assert.match(css,/\.player-panel__body\{padding:1\.1em/);
 assert.doesNotMatch(css,/\.player\{[^}]*font-size:/);
});

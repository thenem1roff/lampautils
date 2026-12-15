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

test('iOS-style chrome hides only next teaser and torrent quality and places time beside the native bar',()=>{
 const css=harness().api.playerGlassCSS();
 assert.match(css,/\.player-panel__apex \.player-next\{display:none !important;/);
 assert.match(css,/\.glass-player-torrent \.player-panel__quality/);
 assert.match(css,/\.glass-player-torrent \.glass-player-quality-group/);
 assert.match(css,/\.glass-player-time-row \.player-panel__timeline\{flex:1 1 0; min-width:0; margin:0 !important;/);
 assert.match(css,/\.player-panel__volume:hover > \.tooltip\{bottom:calc\(100% \+ 12\.5em\) !important;/);
 assert.match(css,/data-glass-opt-panel-blur="high"[^{]+\.player-panel__box-buttons[^{]*\{backdrop-filter:blur\(12px\)/);
 assert.match(css,/data-glass-opt-panel-blur="ultra"[^{]+\{background-color:rgb\(24,26,32\) !important; backdrop-filter:none/);
 assert.doesNotMatch(css,/\.player-panel__next\.button\{display:none/);
});
function layoutHarness(withPlaylist=true){
 function node(name,classes=[]){
  const n={name,children:[],parentNode:null};
  const c=new Set(classes);
  n.classList={contains:k=>c.has(k),add:k=>c.add(k),remove:k=>c.delete(k),toggle:(k,v)=>{if(v)c.add(k);else c.delete(k);}};
  Object.defineProperty(n,'nextSibling',{get:()=>n.parentNode?n.parentNode.children[n.parentNode.children.indexOf(n)+1]||null:null});
  n.insertBefore=(child,before)=>{
   if(child.parentNode){const a=child.parentNode.children;a.splice(a.indexOf(child),1);}
   const i=before?n.children.indexOf(before):n.children.length;
   if(i<0)throw Error('invalid anchor');
   n.children.splice(i,0,child);child.parentNode=n;
  };
  n.querySelector=sel=>{
   const cls=sel.slice(1);
   for(const child of n.children){if(child.classList.contains(cls))return child;const deep=child.querySelector(sel);if(deep)return deep;}
   return null;
  };
  return n;
 }
 const root=node('root'),panel=node('panel',['player-panel']),body=node('body'),line=node('line',['player-panel__line-one']),now=node('now',['player-panel__timenow']),end=node('end',['player-panel__timeend']),timeline=node('timeline',['player-panel__timeline']),after=node('after'),left=node('left'),right=node('right'),pg=node('playlist group',['player-panel__playlist-buttons','hide']),playlist=node('playlist',['player-panel__playlist']),next=node('next',['player-panel__next','hide']),qg=node('quality group',['player-panel__box-buttons']),quality=node('quality',['player-panel__quality']),ag=node('audio group'),tracks=node('tracks',['player-panel__tracks']),info=node('info');
 function children(p,...items){for(const i of items)p.insertBefore(i,null);}
 children(root,panel);children(panel,body);children(body,line,timeline,after,left,right);children(line,now,end);children(left,pg);children(pg,playlist,next);children(right,qg,ag);children(qg,quality);children(ag,tracks,info);
 let enabled=true,work=false;
 const pe={},pl={};
 const Lampa={Player:{render:()=>[root],playdata:()=>work,listener:{follow:(n,f)=>pe[n]=f}}};
 if(withPlaylist)Lampa.PlayerPlaylist={listener:{follow:(n,f)=>pl[n]=f}};
 const api=new Function('BODY_CLASS','Lampa','pluginEnabled',block+';return {bindPlayerLayout,restorePlayerLayout};')('glass',Lampa,()=>enabled);
 api.bindPlayerLayout();
 return {api,pe,pl,panel,body,line,now,end,timeline,after,pg,playlist,next,qg,ag,tracks,info,setWork:w=>work=w,setEnabled:v=>enabled=v};
}
test('native timeline and playlist nodes move once, track visibility and restore exactly',()=>{
 const h=layoutHarness(), data={torrent_hash:'abc'};
 h.setWork(data);h.pe.start(data);h.pe.ready(data);
 assert.deepEqual(h.line.children.map(n=>n.name),['now','timeline','end']);
 assert.deepEqual(h.ag.children.map(n=>n.name),['tracks','playlist','info']);
 assert.ok(h.panel.classList.contains('glass-player-torrent'));
 assert.ok(h.qg.classList.contains('glass-player-quality-group'));
 assert.ok(h.playlist.classList.contains('hide'));
 assert.ok(h.pg.classList.contains('glass-player-next-empty'));
 h.pg.classList.remove('hide');h.next.classList.remove('hide');h.pl.set({});
 assert.ok(!h.playlist.classList.contains('hide'));
 assert.ok(!h.pg.classList.contains('glass-player-next-empty'));
 h.next.classList.add('hide');h.pl.set({});
 assert.ok(!h.playlist.classList.contains('hide'));
 assert.ok(h.pg.classList.contains('glass-player-next-empty'));
 h.pe.ready({url:'https://example.test/stream'});
 assert.ok(!h.panel.classList.contains('glass-player-torrent'));
 h.setEnabled(false);h.api.restorePlayerLayout();
 assert.deepEqual(h.line.children.map(n=>n.name),['now','end']);
 assert.equal(h.timeline.nextSibling,h.after);
 assert.deepEqual(h.pg.children.map(n=>n.name),['playlist','next']);
 assert.deepEqual(h.ag.children.map(n=>n.name),['tracks','info']);
 assert.ok(!h.pg.classList.contains('glass-player-next-empty'));
 assert.ok(!h.qg.classList.contains('glass-player-quality-group'));
});
test('legacy build without playlist events retains native playlist; destroy restores timeline',()=>{
 const h=layoutHarness(false);
 h.pe.start({torrent_hash:'abc'});
 assert.equal(h.playlist.parentNode,h.pg);
 assert.equal(h.timeline.parentNode,h.line);
 h.pe.destroy();
 assert.equal(h.timeline.parentNode,h.body);
 assert.ok(!h.panel.classList.contains('glass-player-torrent'));
});

test('transport seeks exactly 15 seconds and clamps without changing pause state',()=>{
 const f=new Function('BODY_CLASS','Lampa','pluginEnabled',block+';return playerTransportAction;')('glass',{},()=>true);
 const v={currentTime:42,duration:100,paused:true};
 f('back15',v);assert.equal(v.currentTime,27);
 f('forward15',v);assert.equal(v.currentTime,42);
 assert.equal(v.paused,true);
 v.currentTime=5;f('back15',v);assert.equal(v.currentTime,0);
 v.currentTime=95;f('forward15',v);assert.equal(v.currentTime,100);
 v.duration=Infinity;f('back15',v);assert.equal(v.currentTime,100);
});
test('previous restarts before stepping back; next uses the native playlist',()=>{
 const f=new Function('BODY_CLASS','Lampa','pluginEnabled',block+';return playerTransportAction;')('glass',{},()=>true);
 let previous=0,next=0,pos=1,available=true;
 const p={active:()=>{},position:()=>pos,prev:()=>previous++,canNext:()=>available,next:()=>next++};
 const v={currentTime:54,duration:100};
 f('previous',v,p);assert.equal(v.currentTime,0);assert.equal(previous,0);
 f('previous',v,p);assert.equal(previous,1);
 pos=0;v.currentTime=2;f('previous',v,p);assert.equal(v.currentTime,0);assert.equal(previous,1);
 f('next',v,p);assert.equal(next,1);available=false;f('next',v,p);assert.equal(next,1);
});
test('transport capsule preserves native play/pause and hides duplicate next only when installed',()=>{
 const css=harness().api.playerGlassCSS();
 assert.match(css,/\.glass-player-transport\{display:flex/);
 assert.match(css,/\.glass-player-transport-ready \.player-panel__center/);
 assert.match(css,/\.glass-player-transport-ready \.player-panel__left \.player-panel__next\{display:none !important;/);
 assert.match(css,/\.panel--norewind \.glass-player-seek/);
});

test('reference HUD separates controls and uses a full-width timeline below the title and buttons',()=>{
 const css=harness().api.playerGlassCSS();
 assert.match(css,/\.glass-player-hud \.player-panel__box-buttons\{background:transparent !important; border:0 !important; box-shadow:none !important; padding:0 !important; backdrop-filter:none/);
 assert.match(css,/\.glass-player-hud \.glass-player-heading\{order:1/);
 assert.match(css,/\.glass-player-hud \.player-panel__line-two\{order:2/);
 assert.match(css,/\.glass-player-hud \.player-panel__line-one\{order:3/);
 assert.match(css,/\.glass-player-hud \.player-panel__line-one \.player-panel__timeline\{order:-1; flex:0 0 100%; width:100%/);
 assert.match(css,/\.glass-player-hud \.player-panel__line-one \.player-panel__timenow\{flex:0 0 100%; text-align:center/);
 assert.match(css,/\.glass-player-hud-root \.player-info \.player-info__time\{position:absolute; top:1.35em; left:3.2vw/);
 assert.match(css,/\.glass-player-hud-root \.player-info \.player-info__values\{order:1; max-width:68%; justify-content:flex-end/);
 assert.match(css,/\.glass-player-hud \.button[^{]*\{background:rgba\(255,255,255,\.15\) !important;[^}]*border-radius:50%/);
});
test('HUD title uses actual movie and episode fields',()=>{
 const f=new Function('BODY_CLASS','Lampa','pluginEnabled',block+';return playerHudText;')('glass',{},()=>true);
 assert.deepEqual(f({card:{name:'Жизнь на нашей планете'},season:1,episode:5,fname:'Глава 5. В тени гигантов'}),{meta:'Жизнь на нашей планете  |  S01 E05',title:'Глава 5. В тени гигантов'});
 assert.deepEqual(f({card:{title:'Фильм'},title:'file.mkv'}),{meta:'',title:'Фильм'});
 assert.deepEqual(f({first_title:'Сериал',episode:2,title:'2 / Название'}),{meta:'Сериал  |  E02',title:'Название'});
 assert.deepEqual(f({title:'Видео'},'Штатное название'),{meta:'',title:'Штатное название'});
});
test('HUD restores original nodes including mobile-more access, and does not add polling',()=>{
 function node(classes=[]){
  let c=new Set(classes);
  const n={children:[],parentNode:null,textContent:'',attrs:{}};
  n.classList={contains:k=>c.has(k),add:k=>c.add(k),remove:k=>c.delete(k),toggle:(k,v)=>v?c.add(k):c.delete(k)};
  Object.defineProperty(n,'className',{set:v=>c=new Set(v.split(' ')),get:()=>Array.from(c).join(' ')});
  Object.defineProperty(n,'nextSibling',{get:()=>n.parentNode?n.parentNode.children[n.parentNode.children.indexOf(n)+1]||null:null});
  Object.defineProperty(n,'firstChild',{get:()=>n.children[0]||null});
  n.removeChild=x=>{n.children.splice(n.children.indexOf(x),1);x.parentNode=null;};
  n.insertBefore=(x,y)=>{if(x===y)return;if(x.parentNode)x.parentNode.removeChild(x);const i=y?n.children.indexOf(y):n.children.length;if(i<0)throw Error('anchor');n.children.splice(i,0,x);x.parentNode=n;};
  n.appendChild=x=>n.insertBefore(x,null);
  n.querySelector=q=>{for(const x of n.children){if(x.classList.contains(q.slice(1)))return x;const d=x.querySelector(q);if(d)return d;}return null;};
  n.setAttribute=(k,v)=>n.attrs[k]=v;n.removeAttribute=k=>delete n.attrs[k];
  return n;
 }
 const root=node(['player']),panel=node(['player-panel','glass-player-time-row']),body=node(['player-panel__body']),controls=node(['player-panel__line-two']),title=node(['player-info__title']),clock=node(['player-info__time']),group=node(),subs=node(['player-panel__subs']),tracks=node(['player-panel__tracks']),playlist=node(['player-panel__playlist']),detail=node(['player-panel__playinfo','selector']),tail=node();
 panel.ownerDocument={createElement:()=>node()};
 [panel,title,clock].forEach(x=>root.appendChild(x));panel.appendChild(body);body.appendChild(controls);controls.appendChild(group);[subs,tracks,playlist,detail,tail].forEach(x=>group.appendChild(x));
 const l={panel,playlist};
 const f=new Function('BODY_CLASS','Lampa','pluginEnabled','getUiLang',block+';return {syncPlayerHud,restorePlayerHud};')('glass',{},()=>true,()=> 'ru');
 f.syncPlayerHud(l,root,{card:{name:'Сериал'},season:1,episode:2,fname:'Серия'});
 assert.ok(root.classList.contains('glass-player-hud-root'));assert.equal(l.hudTitle.textContent,'Серия');assert.equal(l.hudMeta.textContent,'Сериал  |  S01 E02');
 assert.equal(detail.parentNode,l.hudDetails);assert.ok(l.hudDetails.classList.contains('player-panel__tv-visible'));assert.equal(detail.attrs['data-glass-details-label'],'Сведения');assert.ok(detail.classList.contains('selector'));
 [playlist,tracks,subs,tail].forEach((x,i)=>assert.equal(group.children[i],x));
 const heading=l.hudHeading;
 f.syncPlayerHud(l,root,{card:{name:'Сериал'},season:1,episode:3,fname:'Другая серия'});
 assert.equal(l.hudHeading,heading);assert.equal(l.hudTitle.textContent,'Другая серия');
 f.restorePlayerHud(l);
 [subs,tracks,playlist,detail,tail].forEach((x,i)=>assert.equal(group.children[i],x));
 assert.equal(heading.parentNode,null);assert.ok(!root.classList.contains('glass-player-hud-root'));
 f.syncPlayerHud(l,root,{iptv:true,title:'TV'});assert.equal(l.hudRoot,null);
 const helpers=block.slice(block.indexOf('    function playerHudText('),block.indexOf('    function restorePlayerLayout('));
 assert.doesNotMatch(helpers,/setTimeout|setInterval|\.follow\(|fetch\(|Reguest|MutationObserver/);
});

'use strict';
// Exercise the installed bundle using the same regression cases as the stable
// native-player modules. Four assertions are deliberately changed below because
// the duplicate never owns the menu dimmer/catalog style or blur profiles.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),
 Module=require('node:module'),assert=require('node:assert/strict'),{test}=require('node:test');
const here=__dirname, root=path.resolve(here,'../..');
const bundle=process.env.TVD_BUNDLE || path.join(root,'lampa-tv-os-glass-duplicate.js');
function run(name,revise) {
 const file=path.join(root,'tests',name);
 let source=fs.readFileSync(file,'utf8').replace(/(?:require\('node:path'\)|path)\.join\(__dirname,'\.\.','lampa-tv-os-glass-duplicate\.js'\)/g,JSON.stringify(bundle));
 if(revise)source=revise(source);
 const m=new Module(file,module);m.filename=file;m.paths=Module._nodeModulePaths(path.dirname(file));m._compile(source,file);
}
// Version-specific list baseline is tested in content-scale.test.cjs. The
// unmodified historical 0.9.8 suite still tests the former baseline.
run('glass-mkv-subtitles.test.js');
run('glass-player-audio.test.js');
run('glass-preload-skip.test.js');
run('glass-player.test.js',s=>s.split('\n').map(line=>{
 if(line.includes('data-glass-opt-panel-blur="high"'))return " assert.doesNotMatch(css,/data-glass-opt-panel-blur|backdrop-filter:blur\\(/);";
 if(line.includes('data-glass-opt-panel-blur="low"') || line.includes('data-glass-opt-panel-blur="ultra"'))return '';
 if(line.includes('assert.deepEqual(h.dims,[true,true])'))return ' assert.deepEqual(h.dims,[]);'; // no second/dimmer layer
 if(line.includes('full-start-new\\.glass-cinematic')&&line.includes('assert.match'))return ' assert.doesNotMatch(css,/full-start-new/);'; // handled by detail.css
 return line;
}).join('\n'));
function bus() {
 const map={};
 return {map,follow(n,fn){(map[n]||(map[n]=[])).push(fn);},remove(n,fn){const i=map[n].indexOf(fn);if(i>=0)map[n].splice(i,1);},
 send(n,e){(map[n]||[]).slice().forEach(fn=>fn(e));},count(){return Object.values(map).reduce((a,v)=>a+v.length,0);}};
}
function lifecycle() {
 const ls={}, store={}, issues=[], style=[], rows={}, b=()=>bus();
 const win={lampaMkvSubtitles:false,TextDecoder,fetch(){throw Error('no network expected');},AbortController,URL};
 let play=false;const doc={querySelectorAll:()=>[],getElementById:n=>style.find(s=>s.id===n)||null,createElement:n=>({tagName:n}),head:{appendChild(n){style.push(n);n.parentNode=this;},removeChild(n){style.splice(style.indexOf(n),1);}},body:{}};
 const p=b(),v=b(),controller=b(),select=b(),common=b(),playlist=b(),panel=b(), no=()=>{};
 const L={Player:{listener:p,render:()=>false,playdata:()=>play},PlayerVideo:{listener:v,video:()=>null},
 PlayerPanel:{listener:panel,setTracks:tracks=>tracks},PlayerPlaylist:{listener:playlist},
 Listener:common,Controller:{listener:controller,enabled:()=>({name:'content'}),collectionSet:no,collectionFocus:no,clear:no},
 Loading:{start:no,stop:no},Modal:{update:no},Select:{listener:select},Torserver:{url:()=>''},
 Lang:{translate:k=>k},Storage:{get:(k,d)=>Object.hasOwn(store,k)?store[k]:d,set:(k,v)=>store[k]=v}};
 const context={window:win,TextDecoder,URL,AbortController},ctx={win,doc,Lampa:L,$:function(){}};
 vm.runInNewContext(fs.readFileSync(path.join(here,'player.js'),'utf8')+fs.readFileSync(path.join(here,'player-session.js'),'utf8'),context);
 return {m:context.createTVOSPlayer(ctx,(k,e)=>issues.push([k,e.message])),L,win,doc,store,style,issues,rows,
 buses:[p,v,controller,select,common,playlist,panel]};
}
test('duplicate lifecycle releases listeners, hooks, flags, DOM styles and never issues traffic at rest',()=>{
 const f=lifecycle(),L=f.L, before=[L.Player.listener.send,L.PlayerPanel.setTracks,L.Loading.start,L.Loading.stop,L.Modal.update], methods=()=>[L.Player.listener.send,L.PlayerPanel.setTracks,L.Loading.start,L.Loading.stop,L.Modal.update];
 for(let i=0;i<3;i++){
  f.m.start();f.m.start();
  assert.equal(f.style.length,2);assert.ok(f.style.some(s=>s.id==='tvd-player-scales'));assert.match(f.style[0].textContent,/body\.tvd-theme \.player\.tvd-native-player \.player-panel/);
  assert.ok(f.buses.reduce((a,b)=>a+b.count(),0)>12);assert.notEqual(methods()[0],before[0]);
  assert.equal(f.win.lampaMkvSubtitles,true);assert.deepEqual(f.store,{});
  f.m.destroy();f.m.destroy();
  assert.deepEqual(f.issues,[]);assert.equal(f.style.length,0);assert.deepEqual(methods(),before);assert.equal(f.win.lampaMkvSubtitles,undefined);
  assert.equal(f.buses.reduce((a,b)=>a+b.count(),0),0);
 }
});
test('a later extension can wrap a player method without being detached; preset keys are isolated and scales accurate',()=>{
 const f=lifecycle(),original=f.L.PlayerPanel.setTracks;
 f.m.settings((k,t,n,d,options,def,change)=>{f.rows[k]={name:n,options,def,change};});
 assert.equal(Object.keys(f.rows).length,5);assert.equal(f.rows.appletv_agnative_duplicate_scale_episodes.name,'Масштаб списка файлов');for(const n of ['player','torrents','episodes'])assert.deepEqual(Object.keys(f.rows['appletv_agnative_duplicate_scale_'+n].options),['80','90','100','110','120','130','140']);
 f.m.start();const foreign=(t)=>original(t);f.L.PlayerPanel.setTracks=foreign;f.m.destroy();
 assert.equal(f.L.PlayerPanel.setTracks,foreign);assert.deepEqual(f.issues,[]);
});

test('player appearance is isolated; independent player hooks survive repeated skin changes',()=>{
 const f=lifecycle(),key='appletv_agnative_duplicate_player_appearance';
 f.m.settings((k,t,n,d,options,def,change)=>{f.rows[k]={name:n,options,def,change};});
 assert.deepEqual(Object.keys(f.rows[key].options),['on','off']);assert.equal(f.rows[key].def,'on');
 f.store[key]='off';f.m.start();const count=f.buses.map(b=>b.count()),send=f.L.Player.listener.send,tracks=f.L.PlayerPanel.setTracks,load=f.L.Loading.start;
 for(const val of ['on','off','off','on']){
  f.store[key]=val;f.rows[key].change();assert.deepEqual(f.buses.map(b=>b.count()),count);assert.equal(f.L.Player.listener.send,send);
  assert.equal(f.L.PlayerPanel.setTracks,tracks);assert.equal(f.L.Loading.start,load);assert.equal(f.win.lampaMkvSubtitles,true);assert.equal(f.style.length,2);
 }
 assert.deepEqual(Object.keys(f.store),[key]);f.m.destroy();assert.deepEqual(f.issues,[]);assert.ok(f.buses.every(b=>b.count()===0));
});

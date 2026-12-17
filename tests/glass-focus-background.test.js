/* Lampa tv os glass: backdrop quality, profile persistence and native focus hook. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass.js'),'utf8');
const code=source.slice(source.indexOf('    function focusBackgroundProfileQuality('),source.indexOf('    function getRatingStyle()'));
function fixture(){
  const storage={}, calls=[];
  let mode='auto', level='high', enabled=true;
  const Lampa={Storage:{get:(k,d)=>Object.hasOwn(storage,k)?storage[k]:d,set:(k,v)=>{storage[k]=v;calls.push([k,v]);}},Utils:{cardImgBackground:d=>d.url}};
  const api=new Function('Lampa','FOCUS_BG_QUALITY_KEY','FOCUS_BG_PROFILE_KEY','resolvePerfLevel','getPerfMode','pluginEnabled',code+';return {sync:syncFocusBackgroundProfile,quality:getFocusBackgroundQuality,install:installFocusBackgroundHook,resize:resizeFocusBackgroundUrl};')(Lampa,'quality','profile',()=>level,()=>mode,()=>enabled);
  return {api,Lampa,storage,calls,setMode:(m,l)=>{mode=m;level=l;},disable:()=>{enabled=false;}};
}
test('profile mapping and manual override survive unchanged profile',()=>{
  const f=fixture();f.api.sync('high');assert.equal(f.api.quality(),'original');
  f.setMode('custom','high');f.storage.quality='low';f.api.sync('high');assert.equal(f.api.quality(),'low');
  f.setMode('low','low');f.api.sync('low');assert.equal(f.api.quality(),'medium');
  f.setMode('ultra','ultra');f.api.sync('ultra');assert.equal(f.api.quality(),'low');
  f.setMode('auto','high');f.api.sync('high');assert.equal(f.api.quality(),'original');
});
test('hook keeps native background routing and changes only the matching backdrop',()=>{
  const f=fixture(), path='/abc.jpg', url='https://proxy.example/t/p/w1280//abc.jpg?x=1';
  f.api.install();const hook=f.Lampa.Utils.cardImgBackground;f.api.install();assert.equal(f.Lampa.Utils.cardImgBackground,hook);
  assert.equal(hook({url,backdrop_path:path}),url.replace('w1280','original'));
  f.setMode('custom','high');f.storage.quality='medium';assert.equal(hook({url,backdrop_path:path}),url);
  f.storage.quality='low';assert.equal(hook({url,backdrop_path:path}),url.replace('w1280','w780'));
  assert.equal(hook({url:'',backdrop_path:path}),'');
  assert.equal(hook({url,backdrop_path:'/poster.jpg'}),url);
  assert.equal(hook({url:'https://example.com/abc.jpg',backdrop_path:path}),'https://example.com/abc.jpg');
  f.disable();assert.equal(hook({url,backdrop_path:path}),url);
});

test('background quality is registered only in the plugin settings',()=>{
  assert.equal((source.match(/graphicsButton\('agnative_graphics_background_quality'/g)||[]).length,1);
  assert.match(source,/function graphicsButton\([\s\S]*?component:EXPERIMENTAL_COMPONENT/);
});

function sharedFixture(){
  const storage={}, calls=[], fields={background:true,light_version:false};
  let active=null, enabled=true, queued=[];
  const baseUrl='https://proxy.example/t/p/w1280/abc.jpg?x=1';
  const movie={id:1,backdrop_path:'/abc.jpg',url:baseUrl};
  const root={nodeType:1,removeChild(el){el.parentNode=null;calls.push(['remove']);}};
  const object={component:'full',activity:{}};
  const event={link:{html:root},data:{movie},object};
  const Lampa={
    Storage:{get:(k,d)=>Object.hasOwn(storage,k)?storage[k]:d,field:k=>fields[k]},
    Utils:{cardImgBackground:d=>d.url,cardImgBackgroundBlur:d=>'blur:'+d.id,imgLoad(...a){calls.push(['load',...a]);}},
    Background:{change:url=>calls.push(['change',url]),immediately:(...a)=>calls.push(['immediate',...a])},
    Activity:{active:()=>active}
  };
  function mockPromise(){}
  mockPromise.resolve=()=>({then:fn=>queued.push(fn)});
  const api=new Function('Lampa','FOCUS_BG_QUALITY_KEY','FOCUS_BG_PROFILE_KEY','resolvePerfLevel','getPerfMode','pluginEnabled','Promise',code+';return {install:installFocusBackgroundHook,shared:installSharedFullBackgroundHook,prepare:prepareSharedFullBackground,show:showSharedFullBackground};')(Lampa,'quality','profile',()=> 'high',()=> 'custom',()=>enabled,mockPromise);
  api.install();api.shared();
  function img(parent=root,name='full-start__background'){return {nodeType:1,parentNode:parent,classList:{contains:c=>c===name}};}
  return {api,Lampa,fields,storage,calls,event,movie,root,img,baseUrl,activate:()=>active=object,inactivate:()=>active={},disable:()=>enabled=false,flush:()=>{while(queued.length)queued.shift()();}};
}
test('eligible full card skips extra IMG and uses exactly the main URL for all three qualities',()=>{
  const f=sharedFixture();f.activate();f.api.prepare(f.event);
  for(const [quality,size] of [['original','original'],['medium','w1280'],['low','w780']]){
    f.storage.quality=quality;
    const image=f.img();
    f.Lampa.Utils.imgLoad([image],f.baseUrl,()=>{});
    assert.equal(image.parentNode,null);
    f.Lampa.Background.immediately(f.Lampa.Utils.cardImgBackgroundBlur(f.movie));
    assert.deepEqual(f.calls.pop(),['change',f.baseUrl.replace('w1280',size)]);
    assert.deepEqual(f.calls.pop(),['remove']);
  }
  f.api.show(f.event);assert.deepEqual(f.calls.pop(),['change',f.Lampa.Utils.cardImgBackground(f.movie)]);
  const hook=f.Lampa.Utils.imgLoad;f.api.shared();assert.equal(f.Lampa.Utils.imgLoad,hook);
});
test('unmarked, adult, missing URL and unrelated images keep native handlers',()=>{
  const f=sharedFixture();f.activate();
  for(const mode of ['unmarked','adult','missing']){
    if(mode==='adult'){f.movie.adult=true;f.api.prepare(f.event);}
    if(mode==='missing'){f.movie.adult=false;f.movie.url='';f.api.prepare(f.event);}
    const image=f.img();f.Lampa.Utils.imgLoad(image,'native');
    assert.equal(image.parentNode,f.root);assert.equal(f.calls.pop()[0],'load');
    f.Lampa.Background.immediately(f.Lampa.Utils.cardImgBackgroundBlur(f.movie));
    assert.deepEqual(f.calls.pop(),['immediate','blur:1']);
  }
  f.movie.url=f.baseUrl;f.api.prepare(f.event);
  const image=f.img(f.root,'card__img');f.Lampa.Utils.imgLoad(image,'native');assert.equal(f.calls.pop()[0],'load');
  const other=f.img({nodeType:1});f.Lampa.Utils.imgLoad(other,'native');assert.equal(f.calls.pop()[0],'load');
});
test('background disabled and light mode skip duplicate image without forcing a visible background',()=>{
  for(const key of ['background','light_version']){
    const f=sharedFixture();f.activate();f.fields[key]=key==='light_version';
    f.api.prepare(f.event);const image=f.img();f.Lampa.Utils.imgLoad(image,f.baseUrl);
    assert.equal(image.parentNode,null);f.api.show(f.event);assert.deepEqual(f.calls.pop(),['change','']);
    f.Lampa.Background.immediately(f.Lampa.Utils.cardImgBackgroundBlur(f.movie));
    assert.deepEqual(f.calls.pop(),['change','']);
  }
});
test('inactive full card and expired token never redirect unrelated background operations',()=>{
  const f=sharedFixture();f.activate();f.api.prepare(f.event);
  let url=f.Lampa.Utils.cardImgBackgroundBlur(f.movie);f.flush();
  f.Lampa.Background.immediately(url,123);assert.deepEqual(f.calls.pop(),['immediate',url,123]);
  url=f.Lampa.Utils.cardImgBackgroundBlur(f.movie);f.Lampa.Background.immediately('other');assert.deepEqual(f.calls.pop(),['immediate','other']);
  f.inactivate();f.api.show(f.event);assert.equal(f.calls.length,0);
  assert.equal(f.Lampa.Utils.cardImgBackgroundBlur(f.movie),'blur:1');
});
test('theme disable restores native paths without removing unrelated image elements',()=>{
  const f=sharedFixture();f.activate();f.api.prepare(f.event);f.disable();
  const image=f.img();f.Lampa.Utils.imgLoad(image,f.baseUrl);
  assert.equal(image.parentNode,f.root);assert.equal(f.calls.pop()[0],'load');
  f.Lampa.Background.immediately(f.Lampa.Utils.cardImgBackgroundBlur(f.movie));assert.deepEqual(f.calls.pop(),['immediate','blur:1']);
  f.api.show(f.event);assert.equal(f.calls.length,0);
});
test('full:start prepares before loading and full:complite updates shared renderer',()=>{
  assert.match(source,/if \(e.type === 'start'\) \{\s*if \(e.data && e.data.discuss\) delete e.data.discuss;\s*try \{ removeCinemaDetailsRow\(e\); \} catch \(err\) \{ reportGlassIssue\('removeCinemaDetailsRow', err,[^\n]*\}\s*try \{ prepareSharedFullBackground\(e\)/);
  assert.match(source,/if \(e.type === 'complite'\) \{\s*try \{ installDirectWatchButtons\(e\)[^\n]*\n\s*try \{ showSharedFullBackground\(e\)/);
  assert.match(source,/installFocusBackgroundHook\(\);\s*installSharedFullBackgroundHook\(\);/);
});
test('the same decoded backdrop follows a title into details and back, never a different movie or series',()=>{
 const block=source.slice(source.indexOf('    var homeBackdrop=null,'),source.indexOf('    var focusBackgroundHook'));
 let requests=0,quality='medium';
 const layer={appendChild(img){img.parentNode=this;this.child=img;}};
 const panel={appendChild:layer.appendChild};
 class Image{
   constructor(){this.style={};}
   set src(url){requests++;this.url=url;}
   remove(){this.parentNode=null;}
 }
 const api=new Function('Image','getFocusBackgroundQuality','logoTypeOf','logoIdOf','qs','Lampa',block+
   ';return {show:showHomeBackdrop,match:matchingBackdrop,open:bridgeBackdrop};')(
   Image,()=>quality,d=>d.type,d=>d.id,()=>layer,{TMDB:{image:x=>x}});
 const d={id:123,type:'movie',backdrop_path:'/a.jpg'};
 api.show(panel,d,()=>true);
 const art=api.match(d);
 assert.ok(art);assert.equal(requests,1);
 assert.equal(api.match({...d,id:124}),null);
 assert.equal(api.match({...d,type:'tv'}),null);
 assert.equal(api.match({...d,adult:true}),null);
 art.naturalWidth=1280;art.onload();
 assert.equal(panel.child,art);
 api.open({card:d});assert.equal(layer.child,art);
 assert.equal(api.match({...d,backdrop_path:'/other.jpg'}),art);
 api.show(panel,d,()=>true);assert.equal(art.parentNode,panel);
 assert.equal(requests,1);
 quality='original';assert.equal(api.match(d),null);
});

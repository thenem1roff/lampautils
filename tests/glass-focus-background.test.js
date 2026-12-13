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
  f.storage.quality='low';f.api.sync('high');assert.equal(f.api.quality(),'low');
  f.setMode('low','low');f.api.sync('low');assert.equal(f.api.quality(),'medium');
  f.setMode('ultra','ultra');f.api.sync('ultra');assert.equal(f.api.quality(),'low');
  f.setMode('auto','high');f.api.sync('high');assert.equal(f.api.quality(),'original');
});
test('hook keeps native background routing and changes only the matching backdrop',()=>{
  const f=fixture(), path='/abc.jpg', url='https://proxy.example/t/p/w1280//abc.jpg?x=1';
  f.api.install();const hook=f.Lampa.Utils.cardImgBackground;f.api.install();assert.equal(f.Lampa.Utils.cardImgBackground,hook);
  assert.equal(hook({url,backdrop_path:path}),url.replace('w1280','original'));
  f.storage.quality='medium';assert.equal(hook({url,backdrop_path:path}),url);
  f.storage.quality='low';assert.equal(hook({url,backdrop_path:path}),url.replace('w1280','w780'));
  assert.equal(hook({url:'',backdrop_path:path}),'');
  assert.equal(hook({url,backdrop_path:'/poster.jpg'}),url);
  assert.equal(hook({url:'https://example.com/abc.jpg',backdrop_path:path}),'https://example.com/abc.jpg');
  f.disable();assert.equal(hook({url,backdrop_path:path}),url);
});

test('background quality is registered only in the plugin settings',()=>{
  const matches=[...source.matchAll(/component:\s*([^,]+),\s*param:\s*\{\s*name:\s*FOCUS_BG_QUALITY_KEY,/g)];
  assert.equal(matches.length,1);
  assert.equal(matches[0][1],'SETTINGS_COMPONENT');
});

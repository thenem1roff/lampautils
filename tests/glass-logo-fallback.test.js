/* Glass logo image fallback and diagnostic reason handling. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass-duplicate.js'),'utf8');
const code=source.slice(source.indexOf('    function logoImgUrls('),source.indexOf('    function extractEpisodeShowId('));
function fixture(cache){
  const sources=[], events=[], timers=[];
  let img={};
  Object.defineProperty(img,'src',{set(v){sources.push(v);}});
  const Lampa={TMDB:{image:p=>'https://images/'+p}};
  const api=new Function('Lampa','graphicsRuntimeLevel','imgLoad','URL','setTimeout','clearTimeout',code+';return {urls:logoImgUrls,render:renderLogo};')(
    Lampa,()=> 'low',(url,cb)=>cb(cache?'blob:old':url),{revokeObjectURL:s=>events.push('release:'+s)},fn=>{timers.push(fn);return timers.length;},()=>{});
  return {api,img,sources,events};
}
test('SVG tries raster version first and original second',()=>{
  const f=fixture(false);
  assert.deepEqual(f.api.urls('/a.svg'),['https://images/t/p/w185/a.png','https://images/t/p/original/a.svg']);
});
test('failed cached blob retries direct URL before original size',()=>{
  const f=fixture(true);
  f.api.render(f.img,[{path:'/a.png',iso_639_1:'ru'}],()=>true,()=>f.events.push('ready'),()=>f.events.push('failed'));
  assert.equal(f.sources[0],'blob:old');f.img.onerror();
  assert.equal(f.sources[1],'https://images/t/p/w185/a.png');f.img.onerror();
  assert.equal(f.sources[2],'blob:old');f.img.onerror();
  assert.equal(f.sources[3],'https://images/t/p/original/a.png');f.img.onload();
  assert.equal(f.events.includes('ready'),true);assert.equal(f.events.includes('failed'),false);
});
test('all image variants exhausted reports failure',()=>{
  const f=fixture(false);
  f.api.render(f.img,[{path:'/a.png',iso_639_1:'ru'}],()=>true,()=>f.events.push('ready'),()=>f.events.push('failed'));
  f.img.onerror();f.img.onerror();
  assert.deepEqual(f.events,['failed']);
});
test('no English or untagged file gets loaded after a broken Russian logo',()=>{
  const f=fixture(false);
  f.api.render(f.img,[{path:'/a.png',iso_639_1:'ru'},{path:'/english.png',iso_639_1:'en'},{path:'/unknown.png'}],()=>true,()=>f.events.push('ready'),()=>f.events.push('text'));
  f.img.onerror();f.img.onerror();
  assert.deepEqual(f.events,['text']);
  assert.equal(f.sources.length,2);
});

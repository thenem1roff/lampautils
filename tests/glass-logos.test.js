/* Logo source, language priority and ID checks. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const s=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass-duplicate.js'),'utf8');
const code=s.slice(s.indexOf('    function artworkApiQuery('),s.indexOf('    function validLogoEntry('));
const Lampa={TMDB:{key:()=> 'test',api:p=>'proxy/'+p}};
const api=new Function('window','Lampa','TMDB_KEY',code+';return {artworkApiUrl,logoTypeOf,logoIdOf,rankLogos};')({Lampa},Lampa,'fallback');
const logo=(lang,path,score=5)=>({iso_639_1:lang,file_path:path,vote_average:score});
test('uses configured Lampa route and key',()=>assert.equal(api.artworkApiUrl('movie/123/images'),'proxy/movie/123/images?api_key=test'));
test('only Russian logos are eligible',()=>{
const ranked=api.rankLogos([logo('ja','/j.png',9),logo('en','/e.png'),logo(null,'/n.png'),logo('ru','/r.png')],'ru','ja');
assert.deepEqual(ranked.map(x=>x.path),['/r.png']);
});
test('foreign logos and malformed paths rejected',()=>{
assert.deepEqual(api.rankLogos([logo('de','/d.svg'),logo('ru','https://bad')],'ru','ja').map(x=>x.path),[]);
});
test('regional variants match Russian, even when the same file has a fallback language tag',()=>{
  const ranked=api.rankLogos([logo('en','/same.png',9),logo('ru-RU','/same.png'),logo('en','/second.png')],'RU_ru','en');
  assert.deepEqual(ranked.map(x=>[x.path,x.iso_639_1]),[['/same.png','ru']]);
});
function fixture(response){
  const urls=[],cache={},db={};
  const lamp={...Lampa,Reguest:function(){this.native=(url,done)=>{urls.push(url);done(response)}}};
  const body=s.slice(s.indexOf('    function artworkApiQuery('),s.indexOf('    function forgetLogo('));
  const fetch=new Function('window','Lampa','logoCache','metaGet','metaSet',`
    var imageCacheClearing=false,pluginEnabled=()=>true,logoPending={},logoQueue=[],logoActive=0,graphicsRuntimeLevel=()=>'low';
    ${body}
    return fetchCinemaLogo;
  `)({Lampa:lamp},lamp,cache,(key,done)=>done(db[key]),(key,value)=>db[key]=value);
  return {urls,cache,run(movie){let result;fetch(movie,(logos,reason,title)=>result={logos,reason,title});return result}};
}
test('English-only supplied and network logos leave the Russian text, even after cache hits',()=>{
  const images={logos:[logo('en','/e.png'),logo(null,'/unknown.png')]};
  const f=fixture(images), movie={id:42,title:'Система',images};
  assert.deepEqual(f.run(movie).logos,[]);
  assert.equal(f.run(movie).reason,'no_logo');
  assert.equal(f.urls.length,1);
  assert.match(f.urls[0],/include_image_language=ru/);
  assert.deepEqual(Object.keys(f.cache),['logo-v5/ru/movie/42']);
  assert.doesNotMatch(s,/LOGO_LANG_KEY|agnative_logo_lang|set_logo_lang/);
});
test('embedded Russian logo skips network, foreign one triggers Russian lookup',()=>{
  const f=fixture({logos:[logo('ru','/ru.png'),logo('en','/en.png')]});
  const movie={id:42,title:'Система',images:{logos:[logo('ru','/local.png')]}};
  assert.equal(f.run(movie).logos[0].path,'/local.png');
  assert.equal(f.urls.length,0);
  movie.images.logos=[logo('en','/en.png')];
  assert.deepEqual(f.run(movie).logos.map(x=>x.path),['/ru.png']);
});
test('nonlocalized metadata requests Russian title with logos and caches both',()=>{
  for(const [field,title] of [['title','Система'],['name','Друзья']]){
    const f=fixture({[field]:title,images:{logos:[logo('en','/e.png')]}});
    const movie={id:42,[field]:'English'};
    assert.equal(f.run(movie).title,title);
    assert.deepEqual(f.run(movie).logos,[]);
    assert.equal(f.run(movie).title,title);
    assert.equal(f.urls.length,1);
    assert.match(f.urls[0],/language=ru-RU&append_to_response=images/);
  }
});
test('explicit media type and TMDB ID take precedence',()=>{
assert.equal(api.logoTypeOf({name:'x',media_type:'movie'}),'movie');
assert.equal(api.logoIdOf({source:'other',id:111,tmdb_id:222}),'222');
assert.equal(api.logoIdOf({source:'other',id:111}),null);
assert.equal(api.logoTypeOf({media_type:'person'}),null);
});

test('theme has no separate logo diagnostics and sits below Interface',()=>{
  assert.equal(/logoDiagnostics|recordLogoDiagnostic|showLogoDiagnostics|logo_diag_/.test(s),false);
  assert.match(s,/component: SETTINGS_COMPONENT,\s*after: 'interface'/);
});

/* Logo source, language priority and ID checks. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const s=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass.js'),'utf8');
const code=s.slice(s.indexOf('    function artworkApiQuery('),s.indexOf('    function validLogoEntry('));
const Lampa={TMDB:{key:()=> 'test',api:p=>'proxy/'+p}};
const api=new Function('window','Lampa','TMDB_KEY',code+';return {artworkApiUrl,logoTypeOf,logoIdOf,rankLogos};')({Lampa},Lampa,'fallback');
const logo=(lang,path,score=5)=>({iso_639_1:lang,file_path:path,vote_average:score});
test('uses configured Lampa route and key',()=>assert.equal(api.artworkApiUrl('movie/123/images'),'proxy/movie/123/images?api_key=test'));
test('preferred then English then original then neutral',()=>{
const ranked=api.rankLogos([logo('ja','/j.png',9),logo('en','/e.png'),logo(null,'/n.png'),logo('ru','/r.png')],'ru','ja');
assert.deepEqual(ranked.map(x=>x.path),['/r.png','/e.png','/j.png','/n.png']);
});
test('other languages remain available and malformed paths rejected',()=>{
assert.deepEqual(api.rankLogos([logo('de','/d.svg'),logo('ru','https://bad')],'ru','ja').map(x=>x.path),['/d.svg']);
});
test('regional variants match Russian, even when the same file has a fallback language tag',()=>{
  const ranked=api.rankLogos([logo('en','/same.png',9),logo('ru-RU','/same.png'),logo('en','/second.png')],'RU_ru','en');
  assert.deepEqual(ranked.map(x=>[x.path,x.iso_639_1]),[['/same.png','ru'],['/second.png','en']]);
});
test('English-only full data does not bypass lookup for the preferred Russian logo',()=>{
  let lookup=[],rendered;
  const fetch=new Function('getLogoLang','fetchLogo',code+';return fetchCinemaLogo;')(()=>'ru',(id,type,callback)=>{
    lookup.push([id,type]);callback([{path:'/r.png',iso_639_1:'ru'},{path:'/e.png',iso_639_1:'en'}]);
  });
  fetch({id:42,images:{logos:[logo('en','/e.png')]}},v=>rendered=v);
  assert.deepEqual(lookup,[['42','movie']]);
  assert.deepEqual(rendered.map(x=>x.path),['/r.png','/e.png']);
  fetch({id:42,images:{logos:[logo('ru','/local.png')]}},v=>rendered=v);
  assert.equal(lookup.length,1);
  assert.equal(rendered[0].path,'/local.png');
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

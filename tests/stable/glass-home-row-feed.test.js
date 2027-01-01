const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const src=fs.readFileSync(require('node:path').join(__dirname,'..','..','lampa-tv-os-glass.js'),'utf8');
const code=src.slice(src.indexOf('    function homeRowFeed('),src.indexOf('    function homeMetrics('));
function fixture(data={},page={component:'main',source:'cub'},options={}){
 const calls=[],success=[],errors=[];
 const Lampa={Api:{list(params,ok,bad){calls.push({params,ok,bad});}},ParentalControl:{enabled:()=>!!options.restricted}};
 if(options.nativeGet){Lampa.Api.sources={tmdb:{get(url,params,ok,bad,cache){calls.push({url,params,ok,bad,cache,native:true});}}};}
 const factory=new Function('Lampa',code+'return homeRowFeed;')(Lampa);
 const row={data:{source:'cub',url:'?sort=now_playing',total_pages:4,page:1,results:[{id:1,title:'Film'}],...data}};
 const feed=factory(row,page);
 return {feed,calls,success,errors,load(n){return feed.load(n,x=>success.push(x),()=>errors.push(true));}};
}
test('uses the native CUB row url and next page, preserves mixed card types and native metadata',()=>{
 const f=fixture();assert.equal(f.feed.startPage,2);f.load(2);
 assert.deepEqual(f.calls[0].params,{source:'cub',url:'?sort=now_playing',component:'category_full',genres:'',keywords:'',companies:'',query:'',filter:'',title:'',page:2});
 const cards=[{id:1,title:'film',source:'cub'},{id:1,name:'serial',source:'cub'}];
 f.calls[0].ok({page:2,total_pages:4,results:cards});
 assert.deepEqual(f.success,[{cards,more:true,page:2,nextPage:3}]);
 assert.equal(f.success[0].cards,cards);
});
test('TMDB More retains native genres/filter/query and follows pages skipped by native releasedFilter',()=>{
 const filter={vote_count:20};
 const f=fixture({source:'tmdb',url:'discover/tv?with_keywords=123&with_original_language=ja',total_pages:600,filter,query:'some%20text',keywords:123,companies:4},{component:'category',source:'cub',genres:16});
 f.load(2);let call=f.calls[0];assert.equal(call.params.genres,16);assert.equal(call.params.source,'tmdb');assert.notEqual(call.params.filter,filter);
 assert.equal(call.params.query,'some%20text');assert.equal(call.params.companies,4);
 call.params.page=4;call.ok({total_pages:600,results:[{id:4,name:'series'}]});
 assert.equal(f.success[0].nextPage,5);
 f.load(500);f.calls[1].ok({page:500,total_pages:600,results:[]});
 assert.equal(f.success[1].more,false);
 f.load(501);assert.equal(f.calls.length,2);assert.equal(f.errors.length,1);
});
test('finite row, unknown source/route, person/local/mixed/shot rows and bad urls are not inferred',()=>{
 for(const data of [{total_pages:1},{total_pages:0},{page:4},{source:'unknown'},{source:undefined},{url:'http://example.test/a'},{url:'search/movie'},{url:'person/3'},{url:'?sort=top&page=1'},{url:'?sort=top&email=private'},{url:'?sort=unknown'},{glass_continue_mixed:true},{row_name:'continue_watch'},{row_name:'shots_main'},{results:[]}]){
   assert.equal(fixture(data).feed,null,JSON.stringify(data));
 }
 assert.equal(fixture({}, {component:'favorite'}).feed,null);
});
test('failure does not advance or mark end; caller can retry and cancel only its own delivery',()=>{
 const f=fixture(),cancel=f.load(2);cancel();f.calls[0].ok({results:[],page:2,total_pages:4});assert.equal(f.success.length,0);
 f.load(2);f.calls[1].bad();f.calls[1].ok({results:[],page:2,total_pages:4});assert.equal(f.errors.length,1);
 f.load(2);f.calls[2].ok({notResults:true});assert.equal(f.errors.length,2);
 f.load(2);f.calls[3].ok({results:[],page:2,total_pages:2});
 assert.equal(f.success[0].more,false);
});
test('native query paths from actual main/category builders are accepted',()=>{
 for(const url of ['?cat=&sort=latest&uhd=true','?cat=anime&sort=now_playing&airdate=2026','?sort=top&genre=28,16','top/fire/movie','top/hundred/tv','collections/87'])assert.ok(fixture({url}).feed,url);
 for(const url of ['trending/tv/week','movie/popular','movie/top_rated','movie/now_playing','tv/airing_today','discover/movie?with_release_type=4|5|6&release_date.lte=2026-12-22&release_date.gte=2026-09-23&sort_by=popularity.desc','discover/tv?first_air_date.gte=2015-01-01&first_air_date.lte=2020-12-31&with_genres=35'])assert.ok(fixture({source:'tmdb',url}).feed,url);
});

test('native TMDB get retains first-row title/released filtering and direct category request parameters',()=>{
 const f=fixture({source:'tmdb',url:'discover/movie?with_genres=28',results:[{id:1,title:'Film'}]},{component:'category',source:'tmdb',genres:28,keywords:14,query:'q',companies:3,networks:2,watch_region:'US',watch_providers:'23',orig_lang:'en',filter:{vote_count:100}},{nativeGet:true,restricted:true});
 f.load(2);let call=f.calls[0];
 assert.equal(call.native,true);assert.equal(call.url,'discover/movie?with_genres=28');assert.equal(call.params.genres,28);assert.equal(call.params.keywords,14);assert.deepEqual(call.params.filter,{vote_count:100});assert.equal(call.params.watch_region,'US');assert.equal(call.params.watch_providers,'23');assert.equal(call.params.networks,2);assert.equal(call.params.orig_lang,'en');
 call.ok({page:2,total_pages:4,results:[]});
 assert.deepEqual(f.success,[{page:2,nextPage:3,more:true,cards:[]}]);
});
test('CUB without exported filtered getter does not append in a restricted profile, including profile switch while request runs',()=>{
 const options={restricted:true};assert.equal(fixture({},undefined,options).feed,null);
 options.restricted=false;const f=fixture({},undefined,options);f.load(2);options.restricted=true;
 f.calls[0].ok({page:2,total_pages:4,results:[{id:3}]});assert.equal(f.success.length,0);assert.equal(f.errors.length,1);
 f.load(2);assert.equal(f.calls.length,1);assert.equal(f.errors.length,2);
});
test('known wide style is copied to new cards without cloning callbacks or modifying shared results',()=>{
 const f=fixture({url:'?cat=&sort=latest&uhd=true',results:[{id:1,params:{style:{name:'wide'},on:{foo:()=>{}}}}]});f.load(2);
 const cards=[{id:2,params:{extra:3}},{id:3,params:{style:{name:'other'}}}];
 f.calls[0].ok({page:2,total_pages:4,results:cards});
 assert.deepEqual(f.success[0].cards[0],{id:2,params:{extra:3,style:{name:'wide'}}});
 assert.deepEqual(cards[0],{id:2,params:{extra:3}});
 assert.equal(f.success[0].cards[1],cards[1]);
});

test('an explicitly emptied remote list is a real end, not a network retry',()=>{
 const f=fixture();f.load(2);f.calls[0].ok({page:2,total_pages:0,results:[]});assert.equal(f.errors.length,0);assert.deepEqual(f.success,[{cards:[],more:false,page:2,nextPage:3}]);
});

test('reports only verified native HTTP status, timeout or malformed page; private URL and errors never cross the provider boundary',()=>{
  const f=fixture({url:'?sort=top&genre=10751'}),reasons=[];
  for(const [err,expected] of [
    [{status:503,statusText:'Service Unavailable'},'http503'],[{status:0,statusText:'timeout'},'timeout'],
    [{status:0,statusText:'error',responseText:'token private'},'unknown'],
    [{status:200,statusText:'OK'},'unknown'],[{status:'http://private.site'},'unknown'],[null,'unknown']
  ]){
    f.feed.load(2,()=>assert.fail(),r=>reasons.push(r));f.calls.at(-1).bad(err);assert.equal(reasons.at(-1),expected);
  }
  f.feed.load(2,()=>assert.fail(),r=>reasons.push(r));f.calls.at(-1).ok({page:2,total_pages:7,private:'anything'});assert.equal(reasons.at(-1),'invalid');
});

const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');
const plugin=fs.readFileSync(path.join(__dirname,'..','..','lampa-tv-os-glass.js'),'utf8');
const start=plugin.indexOf('    function cinemaGridFeed('),source=plugin.slice(start,plugin.indexOf('    // Native movie grids',start));
function fixture(component='favorite',initial=1,total=4){
 const page={component,source:'cub',page:initial,filter:'movie',query:'fixture'},native=[],direct=[],timers=new Map();let seq=0;
 const Lampa={Api:{list:(req,ok,fail)=>direct.push({req,ok,fail})}};
 const grid={object:page,total_pages:total,emit(n,ok,fail){assert.equal(n,'next');native.push({number:page.page,ok,fail})}};
 const create=new Function('Lampa','setTimeout','clearTimeout',source+';return cinemaGridFeed;')(Lampa,fn=>{timers.set(++seq,fn);return seq},n=>timers.delete(n));
 const first=[{id:1,source:'cub',title:'m',media_type:'movie'}];const f=create(grid,page,initial,{page:initial,total_pages:total,results:first});
 let results=[],errors=0;return {page,grid,f,native,direct,first,results,errors:()=>errors,load(n){return f.load(n,b=>results.push(b),()=>errors++)},timeout(){const [id,fn]=timers.entries().next().value;timers.delete(id);fn()},pending:()=>timers.size};
}
test('native favorite uses its own Next, page and callback once; raw identity and source/type distinct',()=>{
 const t=fixture(),{f,page,grid,native,first}=t;assert.equal(f.startPage,2);assert.equal(f.total(),4);assert.equal(f.batch(1),first);assert.equal(native.length,0);
 const a={id:1,source:'cub',media_type:'tv',name:'s'},b={id:1,source:'tmdb',media_type:'movie',title:'m'};const raw=[a,b];t.load(2);assert.equal(page.page,2);assert.equal(grid.next_wait,true);assert.equal(native[0].number,2);native[0].ok({results:raw,page:2,total_pages:3});native[0].ok({results:[],page:2,total_pages:3});assert.equal(t.results.length,1);assert.equal(t.results[0].cards,raw);assert.deepEqual(t.results[0],{cards:raw,more:true,nextPage:3,page:2});assert.equal(f.locate(a),2);assert.equal(f.locate({...a}),2);assert.equal(f.locate({...b}),2);assert.equal(f.locate({...first[0]}),1);assert.equal(f.batch(2),raw);assert.equal(f.total(),3);assert.notEqual(grid.next_wait,true);assert.equal(t.pending(),0);
});
test('cancel/error/timeout restores only own page and ignores all late delivery; external page change is left untouched',()=>{
 for(const action of ['cancel','error','timeout','destroy','external']){const t=fixture();const stop=t.load(2);if(action==='cancel')stop();if(action==='error')t.native[0].fail();if(action==='timeout')t.timeout();if(action==='destroy')t.f.destroy();if(action==='external'){t.page.page=9;stop();}t.native[0].ok({results:[{id:4}],page:2,total_pages:9});assert.equal(t.page.page,action==='external'?9:1);assert.equal(t.results.length,0);assert.equal(t.errors(),action==='error'||action==='timeout'?1:0);assert.equal(t.pending(),0);}
});
test('category_full uses native list with copied exact route; TMDB recursive mutation after cancel cannot touch new page',()=>{
 const t=fixture('category_full');t.page.filter='movie';const stop=t.load(2);assert.equal(t.native.length,0);assert.equal(t.direct.length,1);const call=t.direct[0];assert.notEqual(call.req,t.page);assert.deepEqual(call.req,{...t.page,page:2});assert.equal(t.page.page,1);t.page.page=7;stop();call.req.page=6;call.ok({results:[{id:2}],page:6,total_pages:10});assert.equal(t.page.page,7);assert.equal(t.results.length,0);
 const q=fixture('category_full');q.load(2);q.direct[0].req.page=4;q.direct[0].ok({results:[{id:8,title:'new',source:'cub'}],page:4,total_pages:4});assert.equal(q.page.page,4);assert.equal(q.results[0].more,false);assert.equal(q.f.locate(q.results[0].cards[0]),4);
});
test('one page and empty results terminate without network; remember already loaded raw batches',()=>{
 const one=fixture('recomend',3,3);one.load(4);assert.equal(one.native.length,0);assert.equal(one.results[0].more,false);const t=fixture();const raw=[{id:8,media_type:'movie',title:'x'}];t.load(2);t.native[0].ok({results:raw,page:2,total_pages:4});assert.equal(t.f.batch(2),raw);t.load(2);assert.equal(t.native.length,1);t.load(3);t.native[1].ok({results:[],page:3,total_pages:4});assert.equal(t.results.at(-1).more,false);assert.equal(t.f.total(),3);
});
test('filter/route change while pending is stale and does not restore previous state; timeout clears ownership',()=>{
 const t=fixture();t.load(2);t.page.filter='tv';t.page.page=1;t.native[0].ok({results:[{id:4}],page:2,total_pages:4});assert.equal(t.page.page,1);assert.equal(t.results.length,0);assert.equal(t.errors(),1);assert.equal(t.pending(),0);assert.notEqual(t.grid.next_wait,true);
});

test('native total shrinking during a successful empty response ends without an invalid page cursor',()=>{
 const t=fixture();t.load(2);t.native[0].ok({results:[],page:2,total_pages:1});assert.equal(t.errors(),0);assert.equal(t.results[0].more,false);assert.equal(t.f.total(),1);assert.equal(t.page.page,1);
});

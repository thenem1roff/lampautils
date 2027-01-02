const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'catalog-shell.js'),'utf8')+'\n'+fs.readFileSync(path.join(__dirname,'nav-source.js'),'utf8');
test('only explicitly compatible catalog routes receive the home or grid skin',()=>{
 const t=vm.runInNewContext(src+'\n({feed:tvosFeedPage,catalog:tvosCatalogPage,back:tvosTopCatalogBack})');
 const main={component:'main'},cat={component:'category',url:'tv',source:'cub'},more={component:'category_full'},book={component:'bookmarks'},hist={component:'favorite',type:'history'},special={component:'mytorrents'};
 assert.ok(t.feed(main)&&t.feed(cat)&&!t.feed(more)&&!t.feed(book));
 assert.ok(t.catalog(more)&&t.catalog(book)&&t.catalog(hist)&&!t.catalog(special));
 assert.ok(t.back(main,[main])&&t.back(cat,[main,cat]));
 assert.ok(!t.back(more,[cat,more])&&t.back(more,[cat,more],true));
 assert.ok(!t.back(hist,[book,hist])&&t.back(hist,[book,hist],true));
 assert.ok(!t.back({component:'full'},[cat,{component:'full'}],true));
 assert.ok(!t.back(special,[main,special],true));
});
test('Back-to-head is a local reversible controller action, not global Back',()=>{
 let page={component:'main'},later={component:'category_full'},state={name:'items_line',controller:{back:()=>count++}},count=0,chosen=[],hooks={};
 let original=state.controller.back,theme=true,overlay=false;
 const bus={follow:(n,f)=>hooks[n]=f,remove:(n,f)=>{if(hooks[n]===f)delete hooks[n]}};
 const win={innerWidth:1280,innerHeight:720,setTimeout:()=>1,clearTimeout(){}},doc={body:{classList:{contains:k=>k==='tvd-theme'&&theme}},querySelector:()=>overlay?{}:null};
 const Lampa={Controller:{enabled:()=>state,toggle:n=>chosen.push(n),listener:bus},Activity:{all:()=>[page]},Storage:{field:()=> 'cub',listener:bus},Listener:bus};
 const api=vm.runInNewContext(src+'\ncreateTVOSNavigation({win,doc,Lampa,active})',{win,doc,Lampa,active:()=>page});
 api.start();assert.notEqual(state.controller.back,original);
 state.controller.back();assert.deepEqual(chosen,['head']);assert.equal(count,0);
 overlay=true;state.controller.back();assert.equal(count,1);overlay=false;
 page=later;hooks.toggle({name:'items_line'});assert.equal(state.controller.back,original);state.controller.back();assert.equal(count,2);
 // Explicit top-level Catalog menu path receives Back, unlike More.
 hooks.menu({type:'action',action:'catalog'});api.activity({type:'init',object:later});api.activity({type:'start',object:later});assert.notEqual(state.controller.back,original);
 state.controller.back();assert.deepEqual(chosen,['head','head']);
 api.destroy();assert.equal(state.controller.back,original);assert.equal(Object.keys(hooks).length,0);
});

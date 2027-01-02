const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync(require('node:path').join(__dirname,'nav-source.js'),'utf8');
test('native main-source switch refreshes eligible existing catalog on first return only',()=>{
 let controller='items_line',setting=false,modal=false,child=false,source='cub',timer,result=[],focus=[];
 let main={component:'main',source:'cub',title:'Главная - CUB'},movie={component:'full',source:'cub',id:10},
    cartoon={component:'category',url:'movie',genres:16,source:'cub'},genre={component:'category',id:16,url:'movie',genres:16,source:'cub'};
 let page=main,pages=[main,cartoon,genre,movie];
 let hooks=new Map(),listener={follow:(n,fn)=>hooks.set(n,fn),remove:(n,fn)=>{if(hooks.get(n)===fn)hooks.delete(n)}};
 let tab={},head={},cls=new Set();
 const doc={body:{classList:{contains:k=>cls.has(k)}},querySelector:s=>s.includes('data-name="source"')?(setting?{}:null):s.includes('data-tvd-action')?tab:s==='.head'?head:modal?{}:null};
 const Lampa={Controller:{enabled:()=>({name:controller}),listener,collectionFocus:(t,h)=>focus.push([t,h])},
   Activity:{all:()=>pages,replace:a=>result.push([page,a])},Storage:{field:()=>source,listener},
   Account:{Permit:{get child(){return child}}}};
 const win={setTimeout:f=>{timer=f;return 7},clearTimeout:()=>timer=null};
 const api=vm.runInNewContext(src+'\ncreateTVOSNavigation({Lampa,doc,win,active})',{Lampa,doc,win,active:()=>page});
 const change=v=>{source=v;hooks.get('change')({name:'source',value:v})};
 const go=n=>{controller=n;hooks.get('toggle')({name:n})};
 const tick=()=>{if(timer){let t=timer;timer=null;t()}};
 api.start();api.start();assert.equal(hooks.size,2);
 go('head');assert.equal(focus.length,1);go('settings');go('head');assert.equal(focus.length,1);
 setting=true;go('select');cls.add('settings--open');change('tmdb');tick();assert.equal(result.length,0);
 go('settings_component');assert.equal(result.length,0);go('settings');cls.delete('settings--open');setting=false;go('head');tick();
 assert.equal(result.length,1);assert.equal(result[0][1].source,'tmdb');assert.equal(result[0][1].title,'Главная - TMDB');
 go('content');tick();assert.equal(result.length,1);
 page=movie;api.activity({type:'start',object:page});tick();assert.equal(result.length,1);
 page=genre;api.activity({type:'start',object:page});tick();assert.equal(result.length,1);
 page=cartoon;api.activity({type:'start',object:page});tick();assert.equal(result.length,2);assert.equal(result[1][1].source,'tmdb');
 setting=true;child=true;go('select');change('cub');child=false;go('content');tick();assert.equal(result.length,2);
 api.destroy();assert.equal(hooks.size,0);
});

test('native History More returns to Main directly, while top-level History still uses Head',()=>{
 const base={component:'main'},more={component:'watch_history'},menu={component:'watch_history'};let page=more,heads=0,backs=0,owner={back:()=>backs++};
 const ctl={name:'content',controller:owner},handlers={};
 const ctx={homeHistory:{isMore:p=>p===more},Lampa:{Controller:{enabled:()=>ctl,toggle:()=>heads++,listener:{follow:(n,fn)=>handlers[n]=fn,remove:()=>{}}},Activity:{all:()=>[base,page]},Storage:{field:()=> 'cub'}},doc:{body:{classList:{contains:k=>k==='tvd-theme'}},querySelector:()=>null},win:{innerWidth:1280,innerHeight:720,setTimeout:()=>0,clearTimeout:()=>{}},active:()=>page};
 const api=vm.runInNewContext('function tvosTopCatalogBack(){return true;}\n'+src+'\ncreateTVOSNavigation(ctx)',{ctx});api.start();owner.back();assert.equal(backs,1);assert.equal(heads,0);
 page=menu;api.activity({type:'start',object:menu});owner.back();assert.equal(heads,1);assert.equal(backs,1);api.destroy();owner.back();assert.equal(backs,2);
});

const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','lampa-tv-os-glass-duplicate.js'),'utf8');
const code=src.slice(src.indexOf('    function glassConnected('),src.indexOf('    var glassLayoutSupport'))+src.slice(src.indexOf('    function cinemaGridRoute'),src.indexOf('    function syncHome('));
const host=()=>{const set=new Set();return {isConnected:true,appendChild(){},classList:{add:k=>set.add(k),remove:k=>set.delete(k),contains:k=>set.has(k)}}};
function fixture(name='favorite',url=''){
 let enabled=true,owned=null,view,restores=0,gridActions=0,callback,ended=0;const subscribers=new Set();
 const nativeCard=data=>({data,el:host(),render(){return this.el;},destroy(){this.destroyed=true;}});
 const items={onBuild(data){this.loaded.push(data.results);this.emit('pushLoaded');},onPushLoaded(){this.items.push(...(this.loaded.shift()||[]).map(nativeCard));},onScroll(){},onPageView(){},onResize(){}};
 const map={Items:items,Explorer:{},Next:{},Pagination:{onScroll(){}}},pages=[{id:2,title:'a'},{id:3,title:'b'}];
 const page={component:name,url,source:'cub',page:1,title:'Film',activity:{is_started:true}};
 const g={body:host(),html:host(),params:{items:{mapping:'grid'}},scroll:{immediate(){restores++;},render:host},components:[items,map.Pagination,map.Next],
  pages:{},items:[],loaded:[],active:0,object:page,use(m){this.components.push(m);},has(m){return this.components.includes(m);},unuse(m){this.components=this.components.filter(c=>c!==m);},
  emit(event,...args){if(event==='instance'){gridActions++;return;}if(event==='right'){ended++;return;}
    const method='on'+event[0].toUpperCase()+event.slice(1);this.components.slice().forEach(m=>m[method]?.apply(this,args));},start(){owned=this;}};
 page.activity.component=g;
 const pushed=[];const Lampa={Activity:{backward(){},active:()=>page,push(p){pushed.push(p)},extractObject(p){const {activity,...rest}=p;return rest}},Controller:{own:x=>x===owned,enabled:()=>({name:owned===g?'content':'settings'}),listener:{follow:(n,fn)=>subscribers.add(fn),remove:(n,fn)=>subscribers.delete(fn)}},Layer:{visible(){}},Maker:{map:()=>map,make(){const mods=[];return view={html:host(),use(x){mods.push(x);},create(){},build(data){const l={items:data[0].results.map(nativeCard),data:data[0],scroll:{immediate(){}},active:0,use(m){this.hook=m;},toggle(){owned=this;}};
   this.row=l;mods.forEach(m=>m.onInstance?.(l));l.items.forEach(c=>l.hook.onInstance(c,c.data));},destroy(){this.gone=true;},emit(){},resize(){},pause(){}}}}};
 const ss=[],issues=[],mount=(v,m,p,opts)=>{callback=opts;v.__glassHome={seekGrid(l,index){l.active=index;}}};
 const feed=()=>({startPage:2,total:()=>10,locate:()=>1,batch:()=>pages,destroy(){}});
 const api=new Function('Lampa','window','gridScreens','pluginEnabled','mountHome','cinemaGridFeed','reportGlassIssue',code+';return {syncCinemaGrid,cinemaGridRoute,cinemaGridCard};')(Lampa,{innerWidth:1920,innerHeight:1080},ss,()=>enabled,mount,feed,e=>issues.push(e));
 return {api,g,map,pages,page,ss,issues,subscribers,pushed,returnToContent(){owned=g;subscribers.forEach(fn=>fn());},sync(){api.syncCinemaGrid(page)},off(){enabled=false;api.syncCinemaGrid(page)},get view(){return view},get options(){return callback},get native(){return items},get owned(){return owned},stats:()=>({restores,gridActions,ended})};
}
test('only native cinema grids are eligible; mixed search, actors, folders and non-media rows stay native',()=>{
 const f=fixture();for(const name of ['favorite','watch_history','relise','subscribes','recomend'])assert.ok(f.api.cinemaGridRoute({...f.page,component:name},f.g,f.map));
 for(const name of ['bookmarks','full','episodes','discuss','mytorrents','unknown'])assert.equal(f.api.cinemaGridRoute({...f.page,component:name},f.g,f.map),false);
 for(const type of ['movie','tv','anime','person','multi','torrents'])assert.equal(f.api.cinemaGridRoute({...f.page,component:'category_full',url:'search/'+type},f.g,f.map),['movie','tv','anime'].includes(type));
 assert.ok(f.api.cinemaGridCard({id:42,name:'TV',media_type:'tv'}));assert.equal(f.api.cinemaGridCard({id:42,name:'Person',known_for:[]}),false);
 f.g.components.push(f.map.Explorer);f.g.explorer={toggle(){}};assert.ok(f.api.cinemaGridRoute({...f.page,component:'ai_recommendations'},f.g,f.map));
 assert.equal(f.api.cinemaGridRoute({...f.page,component:'third_party'},f.g,f.map),false);
 f.g.params.items.mapping='list';assert.equal(f.api.cinemaGridRoute(f.page,f.g,f.map),false);
});
test('grid delegates card actions, paging and focus; OFF restores native grid and selected record',()=>{
 const f=fixture();f.sync();f.sync();assert.equal(f.ss.length,1);
 f.g.emit('build',{results:f.pages,page:1,total_pages:10});assert.ok(f.g.html.classList.contains('glass-grid-cinema'));assert.equal(f.stats().gridActions,2);
 const ctl={toggle(){throw Error('native grid not visible');}};f.g.emit('controller',ctl);ctl.toggle();assert.equal(f.owned,f.view.row);f.view.row.active=1;
 assert.equal(f.view.row.data.total_pages,10);f.view.row.hook.onMore();assert.deepEqual(f.pushed,[{component:'favorite',url:'',source:'cub',page:1,title:'Film',glassMoreGrid:{component:'favorite'}}]);
 f.off();assert.equal(f.g.components[0],f.native);assert.equal(f.g.__glassGrid,undefined);assert.equal(f.ss.length,0);assert.equal(f.view.gone,true);
 assert.equal(f.g.items[f.g.active].data,f.pages[1]);assert.equal(f.g.last,f.g.items[1].el);assert.equal(f.owned,f.g);assert.equal(f.stats().restores,1);assert.deepEqual(f.issues,[]);
});
test('empty / non-media response uses native handlers and does not create a hero or replace controls',()=>{
 for(const data of [[],[{id:1,name:'P',media_type:'person'}]]){
  const f=fixture();f.sync();f.g.emit('build',{results:data,total_pages:1});
  assert.equal(f.g.__glassGrid,undefined);assert.equal(f.g.components[0],f.native);assert.equal(f.view,undefined);assert.equal(f.g.items.length,data.length);
 }
});

test('enabling from Settings waits for native content to return and keeps the selected item without stealing the modal',()=>{
 const f=fixture();f.g.emit('build',{results:f.pages});f.g.active=1;f.g.last=f.g.items[1].el;
 let starts=0;const original=f.g.start;f.g.start=()=>{starts++;const ctl={toggle:original.bind(f.g)};f.g.emit('controller',ctl);ctl.toggle();};
 f.sync();assert.equal(f.subscribers.size,1);assert.equal(starts,0);assert.equal(f.owned,null);
 f.returnToContent();assert.equal(starts,1);assert.equal(f.owned,f.view.row);assert.equal(f.owned.items[f.owned.active].data,f.pages[1]);assert.equal(f.subscribers.size,0);
 f.off();assert.equal(f.subscribers.size,0);
});

test('uses the original native pager in the header and removes only its own affordance on exit',()=>{
 const f=fixture(),classes=new Set(),handlers=new Map();
 f.g.navigator={nodeType:1,classList:{contains:x=>classes.has(x),add:(...a)=>a.forEach(x=>classes.add(x)),remove:(...a)=>a.forEach(x=>classes.delete(x))},
  addEventListener:(k,fn)=>handlers.set(k,fn),removeEventListener:(k,fn)=>{if(handlers.get(k)===fn)handlers.delete(k)}};
 f.sync();f.g.emit('build',{results:f.pages,total_pages:10});f.view.emit=()=>{};f.g.emit('start');
 assert.ok(classes.has('selector'));assert.ok(handlers.has('hover:enter'));f.off();
 assert.equal(classes.size,0);assert.equal(handlers.size,0);
});

test('native More route stays a grid, unrelated direct grid remains cinematic, filters and page retained',()=>{
 const f=fixture('category_full','movie/popular');f.page.filter={year:2026};f.page.genres='18';f.page.page=4;
 const marker={glassMoreGrid:{component:'category_full'}};
 assert.equal(f.api.cinemaGridRoute({...f.page,...marker},f.g,f.map),false);
 assert.ok(f.api.cinemaGridRoute({...f.page},f.g,f.map));
 f.sync();f.g.emit('build',{results:f.pages,page:4,total_pages:7});
 f.view.row.hook.onMore();
 assert.deepEqual(f.pushed[0],{component:'category_full',url:'movie/popular',source:'cub',page:4,title:'Film',filter:{year:2026},genres:'18',glassMoreGrid:{component:'category_full'}});
 const last=fixture();last.sync();last.g.emit('build',{results:last.pages,page:7,total_pages:7});
 assert.equal(last.view.row.data.total_pages,1);
 last.view.row.hook.onMore();assert.equal(last.pushed.length,0);
});

test('enabling Glass on a retained multi-page native grid preserves page boundaries and focus',()=>{
 const f=fixture('category_full','movie/popular');f.g.emit('build',{results:f.pages});f.g.pages={1:{}};f.page.page=2;f.g.loaded.push([f.pages[1]]);f.g.active=1;f.g.last=f.g.items[1].el;
 f.sync();assert.equal(f.g.__glassGrid,undefined);assert.equal(f.g.components[0],f.native);assert.equal(f.g.active,1);assert.equal(f.g.last,f.g.items[1].el);
});

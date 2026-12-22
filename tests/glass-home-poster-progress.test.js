const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');
const src=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass.js'),'utf8');
const section=src.slice(src.indexOf('    function homePosterProgressEnabled('),src.indexOf('    function mountHome('));
function fixture(){
 let enabled=true,marks={history:true},calls=0,timers=new Map(),sequence=0,hashes=0;const timer=fn=>{timers.set(++sequence,fn);return sequence;},clear=id=>timers.delete(id);
 function node(){const children=[],classes=new Set();return {style:{},children,querySelector(q){return children.find(n=>'.'+n.className===q)||children.map(n=>n.querySelector(q)).find(Boolean)||null;},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k)},appendChild(n){children.push(n);n.remove=()=>children.splice(children.indexOf(n),1)},get firstElementChild(){return children[0]},get lastElementChild(){return children.at(-1)}};}
 const Lampa={Favorite:{check:()=>{calls++;return marks;}},Utils:{hash:x=>{hashes++;return x;}},Timeline:{filename:()=> 'file_view',link:(card,s,e)=>({card:(card.original_name?'tv_':'movie_')+card.id,season:s,episode:e})},Storage:{get:(k,d)=>k==='file_view'?{}:enabled}};
 const api=new Function('Lampa','document','homeScreens','setTimeout','clearTimeout',section+'return {homePosterProgress,paintHomePoster,clearHomePosterCard,homePosterProgressEnabled,refreshHomePosterProgress,resetPosterTimelineIndex};')(Lampa,{createElement:node},[],timer,clear);
 function item(data){let dom=node(),view=node();view.className='card__view';dom.appendChild(view);return {data,dom,view,render:()=>dom};}
 return {api,item,marks:v=>marks=v,enabled:v=>enabled=v,calls:()=>calls,hashes:()=>hashes,step(){const first=timers.entries().next().value;if(first){timers.delete(first[0]);first[1]();}},flush(){while(timers.size)this.step();},pending:()=>timers.size};
}
const movie={id:1,original_title:'Fixture Movie'},series={id:2,original_name:'Fixture Show',number_of_seasons:3};
const road=(extra={})=>({...{time:1500,duration:3000,percent:50,updated:1},...extra});
test('movie requires actual local time, history and not viewed or thrown; never uses favorites alone',()=>{
 const f=fixture(),records={'Fixture Movie':road({card:'movie_1'})};assert.deepEqual(f.api.homePosterProgress(movie,records),{percent:50,label:'Осталось 25 мин'});
 for(const marks of [{favorite:true},{history:true,viewed:true},{history:true,thrown:true}]){f.marks(marks);assert.equal(f.api.homePosterProgress(movie,records),null);}
 f.marks({history:true});for(const value of [road({time:0}),road({time:3000}),road({duration:0}),road({card:'movie_99'}),80])assert.equal(f.api.homePosterProgress(movie,{'Fixture Movie':value}),null);
});
test('exact latest linked concrete episode across all seasons: asynchronous indexing, no subscribe guess, no stale completed programme',()=>{
 const f=fixture(),first=road({card:'tv_2',season:1,episode:2}),later=road({card:'tv_2',season:42,episode:100,updated:20});
 const records={'legacy title hash':first,'renamed title hash':later};for(let n=0;n<1500;n++)records['unrelated'+n]=road({card:'tv_'+(1000+n),season:1,episode:1});
 assert.equal(f.api.homePosterProgress(series,records),null);assert.equal(f.pending(),1);assert.equal(f.hashes(),0);
 f.step();assert.equal(f.api.homePosterProgress(series,records),null);assert.equal(f.pending(),1);
 f.flush();assert.deepEqual(f.api.homePosterProgress(series,records),{percent:50,label:'Сезон 42 · Серия 100'});assert.equal(f.hashes(),0);
 const missing={};assert.equal(f.api.homePosterProgress({...series,subscribe:{season:3,episode:4}},missing),null);f.flush();assert.equal(f.api.homePosterProgress({...series,subscribe:{season:3,episode:4}},missing),null);
 const complete={...records,'renamed title hash':{...later,time:3000,percent:100}};assert.equal(f.api.homePosterProgress(series,complete),null);f.flush();assert.equal(f.api.homePosterProgress(series,complete),null);
 const tie={a:later,b:{...later,season:2}};f.api.homePosterProgress(series,tie);f.flush();assert.equal(f.api.homePosterProgress(series,tie),null);
});
test('legacy records require explicit episode, and reset cancels pending index',()=>{
 const f=fixture(),records={'25Fixture Show':road({updated:0})};
 assert.equal(f.api.homePosterProgress(series,records),null);f.api.resetPosterTimelineIndex();assert.equal(f.pending(),0);
 const exact={...series,season_number:2,episode_number:5};assert.equal(f.api.homePosterProgress(exact,records),null);f.flush();assert.deepEqual(f.api.homePosterProgress(exact,records),{percent:50,label:'Сезон 2 · Серия 5'});
 assert.equal(f.api.homePosterProgress(series,records),null);
});
test('duplicate posters in different rows share result and each hides duplicate native scale only while custom bar exists',()=>{
 const f=fixture(),a=f.item(movie),b=f.item(movie),unwatched=f.item({id:9,original_title:'Other'}),records={'Fixture Movie':road({card:'movie_1'})},cache={};
 for(const item of [a,b,unwatched])f.api.paintHomePoster(item,records,cache);
 assert.equal(f.calls(),2);for(const item of [a,b]){assert.equal(item.view.firstElementChild.firstElementChild.style.width,'50%');assert.equal(item.dom.classList.contains('glass-poster-progress-active'),true);}
 assert.equal(unwatched.view.children.length,0);f.enabled(false);assert.equal(f.api.homePosterProgressEnabled(),false);
 for(const item of [a,b]){f.api.paintHomePoster(item,null,{});assert.equal(item.view.children.length,0);assert.equal(item.dom.classList.contains('glass-poster-progress-active'),false);}
 f.enabled(true);assert.equal(f.api.homePosterProgressEnabled(),true);
});
test('standard cards in any list are eligible by movie/TV data, not by component; persons and folders stay clean',()=>{
 const f=fixture(),records={'Fixture Movie':road({card:'movie_1'}),'25Fixture Show':road({card:'tv_2',season:2,episode:5})};
 for(const field of [{...movie,media_type:'person'},{...movie,media_type:'collection'},{id:2,original_name:'Fixture Show',profile_path:'/p.jpg'},{...movie,media_type:'episode'}]){
  const item=f.item(field);f.api.paintHomePoster(item,records,{});assert.equal(item.view.children.length,0);
 }
 f.api.homePosterProgress(series,records);f.flush();
 for(const data of [movie,series]){const item=f.item(data);f.api.paintHomePoster(item,records,{});assert.equal(item.view.children.length,1);}
});

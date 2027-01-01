const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');
const src=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass-duplicate.js'),'utf8');
const section=src.slice(src.indexOf('    function homePosterProgressEnabled('),src.indexOf('    function mountHome('));
function fixture(){
 let enabled=true,marks={history:true},last={},lang='ru',calls=0,timers=new Map(),sequence=0,hashes=0;const timer=fn=>{timers.set(++sequence,fn);return sequence;},clear=id=>timers.delete(id);
 function node(tag='div'){
  const children=[],classes=new Set();let value='';const matches=(n,q)=>q[0]==='.'?n.classList.contains(q.slice(1).split(':')[0])&&(!q.includes(':not(')||!n.classList.contains(q.match(/:not\(\.([^)]*)\)/)[1])):n.tagName===q;
  return {tagName:tag,style:{},children,parentNode:null,get className(){return [...classes].join(' ')},set className(n){classes.clear();n.split(' ').filter(Boolean).forEach(k=>classes.add(k));},get textContent(){return value},set textContent(v){value=v},querySelector(q){return this.querySelectorAll(q)[0]||null;},querySelectorAll(q){const sel=q.split(',');return children.flatMap(n=>[(sel.some(k=>matches(n,k))?n:null),...n.querySelectorAll(q)].filter(Boolean));},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k)},appendChild(n){children.push(n);n.parentNode=this;n.remove=()=>{const at=children.indexOf(n);if(at>=0)children.splice(at,1);n.parentNode=null;}},get firstElementChild(){return children[0]},get lastElementChild(){return children.at(-1)}};
 }

 const Lampa={Favorite:{check:()=>{calls++;return marks;}},Utils:{hash:x=>{hashes++;return x;}},Timeline:{filename:()=> 'file_view',link:(card,s,e)=>({card:(card.original_name?'tv_':'movie_')+card.id,season:s,episode:e})},Storage:{get:(k,d)=>k==='file_view'?{}:k==='online_watched_last'?last:enabled}};
 const api=new Function('Lampa','document','homeScreens','setTimeout','clearTimeout','getUiLang',section+'return {homePosterProgress,paintHomePoster,clearHomePosterCard,homePosterProgressEnabled,refreshHomePosterProgress,resetPosterTimelineIndex,syncNativePosterWatched,posterWatchedEvent};')(Lampa,{createElement:node},[],timer,clear,()=>lang);
 function item(data){let dom=node(),view=node();view.className='card__view';dom.appendChild(view);return {data,dom,view,render:()=>dom};}
 return {api,item,node,last:v=>last=v,lang:v=>lang=v,marks:v=>marks=v,enabled:v=>enabled=v,calls:()=>calls,hashes:()=>hashes,step(){const first=timers.entries().next().value;if(first){timers.delete(first[0]);first[1]();}},flush(){while(timers.size)this.step();},pending:()=>timers.size};
}
const movie={id:1,original_title:'Fixture Movie'},series={id:2,original_name:'Fixture Show',number_of_seasons:3};
const road=(extra={})=>({...{time:1500,duration:3000,percent:50,updated:1},...extra});
test('movie requires real local progress but not history; explicit viewed or thrown remain excluded',()=>{
 const f=fixture(),records={'Fixture Movie':road({card:'movie_1'})};assert.deepEqual(f.api.homePosterProgress(movie,records),{percent:50,label:'Осталось 25 мин'});
 for(const marks of [{history:true,viewed:true},{history:true,thrown:true}]){f.marks(marks);assert.equal(f.api.homePosterProgress(movie,records),null);}
 f.marks({favorite:true});assert.deepEqual(f.api.homePosterProgress(movie,records),{percent:50,label:'Осталось 25 мин'});for(const value of [road({time:0}),road({time:3000}),road({card:'movie_99'}),0,100])assert.equal(f.api.homePosterProgress(movie,{'Fixture Movie':value}),null);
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


test('native legacy online history resolves the exact played episode only when matching timecode exists',()=>{
 const f=fixture();f.last({'Fixture Show':{season:4,episode:4}});const records={'44Fixture Show':road({time:420,duration:1500,percent:28})};
 assert.equal(f.api.homePosterProgress(series,records),null);f.flush();assert.deepEqual(f.api.homePosterProgress(series,records),{percent:28,label:'Сезон 4 · Серия 4'});
 f.last({'Fixture Show':{season:4,episode:8}});assert.equal(f.api.homePosterProgress(series,records),null);
});
test('movie label compact hours and minutes, percent-only records never invent time, language updates',()=>{
 const f=fixture();let records={'Fixture Movie':road({time:60,duration:5700,percent:1})};
 assert.equal(f.api.homePosterProgress(movie,records).label,'Осталось 1 ч 34 мин');
 f.lang('en');assert.equal(f.api.homePosterProgress(movie,records).label,'Left 1 h 34 min');
 assert.deepEqual(f.api.homePosterProgress(movie,{'Fixture Movie':42}),{percent:42,label:''});
 assert.deepEqual(f.api.homePosterProgress(movie,{'Fixture Movie':road({time:0,duration:0,percent:42})}),{percent:42,label:''});
});
test('native watched backing and duplicate scale are scoped, caption inherits original typography and no second Glass label exists',()=>{
 assert.doesNotMatch(src,/glass-poster-progress-label/);
 assert.match(src,/\.card\.glass-poster-progress-active \.card-watched\{background:transparent!important/);
 assert.match(src,/\.card\.glass-poster-progress-active \.card-watched \.time-line\{display:none!important\}/);
 assert.match(src,/span\.glass-poster-native-caption\{color:white!important;text-shadow:/);
 assert.match(src,/\.card\.glass-poster-progress-active:hover \.card-watched\{opacity:1!important/);
 assert.match(src,/\.glass-poster-progress\{position:absolute;left:5%;right:5%;bottom:3%;height:4px/);
});
test('cold fallback becomes real native Watched node, preserves additional rows and restores original caption on clear',()=>{
 const f=fixture(),item=f.item(movie),records={'Fixture Movie':road({card:'movie_1'})};
 f.api.paintHomePoster(item,records,{});assert.equal(item.view.querySelector('.glass-poster-native-fallback'),null);item.dom.classList.add('focus');f.api.syncNativePosterWatched(item.view,true);f.flush();
 const fallback=item.view.querySelector('.glass-poster-native-fallback');assert.ok(fallback);assert.equal(fallback.querySelector('span').textContent,'Осталось 25 мин');
 const native=f.node();native.className='card-watched';const row=f.node();row.className='card-watched__item';const span=f.node('span');span.textContent='Просмотрено 25 м.';row.appendChild(span);const line=f.node();line.className='time-line';row.appendChild(line);native.appendChild(row);const upcoming=f.node();upcoming.className='card-watched__item';const upcomingSpan=f.node('span');upcomingSpan.textContent='Следующая серия';upcoming.appendChild(upcomingSpan);native.appendChild(upcoming);item.view.appendChild(native);
 f.api.syncNativePosterWatched(item.view);assert.equal(item.view.querySelector('.glass-poster-native-fallback'),null);assert.equal(item.view.querySelector('.card-watched'),native);assert.equal(span.textContent,'Осталось 25 мин');assert.equal(upcomingSpan.textContent,'Следующая серия');
 f.api.clearHomePosterCard(item.dom);assert.equal(span.textContent,'Просмотрено 25 м.');assert.equal(upcomingSpan.textContent,'Следующая серия');assert.equal(item.view.querySelector('.time-line'),line);assert.equal(item.view.querySelector('.glass-poster-progress'),null);
});
test('percent-only movie keeps bar and hides obsolete native caption without inventing time',()=>{
 const f=fixture(),item=f.item(movie),native=f.node();native.className='card-watched';const row=f.node();row.className='card-watched__item';const span=f.node('span');span.textContent='Просмотрено 42%';row.appendChild(span);native.appendChild(row);item.view.appendChild(native);
 f.api.paintHomePoster(item,{'Fixture Movie':42},{});assert.ok(item.view.querySelector('.glass-poster-progress'));assert.equal(span.classList.contains('glass-poster-native-caption-missing'),true);assert.equal(span.textContent,'Просмотрено 42%');
 f.api.clearHomePosterCard(item.dom);assert.equal(span.classList.contains('glass-poster-native-caption-missing'),false);assert.equal(span.textContent,'Просмотрено 42%');
});


test('rapid remote focus requests materialize only the last still-focused fallback, without delaying any progress bar',()=>{
 const f=fixture(),items=Array.from({length:20},(_,i)=>f.item({...movie,id:i+100,original_title:'Fixture '+i})),records={};
 items.forEach((item,i)=>{records[item.data.original_title]=road({card:'movie_'+item.data.id});f.api.paintHomePoster(item,records,{});});
 for(let i=0;i<items.length;i++){
  if(i)items[i-1].dom.classList.remove('focus');items[i].dom.classList.add('focus');f.api.syncNativePosterWatched(items[i].view,true);
  assert.equal(f.pending(),1);assert.ok(items[i].view.querySelector('.glass-poster-progress'));assert.equal(items[i].view.querySelector('.glass-poster-native-fallback'),null);
 }
 f.flush();assert.equal(items.filter(item=>item.view.querySelector('.glass-poster-native-fallback')).length,1);assert.ok(items.at(-1).view.querySelector('.glass-poster-native-fallback'));
 const next=f.item(movie);f.api.paintHomePoster(next,{'Fixture Movie':road({card:'movie_1'})},{});next.dom.classList.add('focus');f.api.syncNativePosterWatched(next.view,true);assert.equal(f.pending(),1);
 f.api.clearHomePosterCard(next.dom);assert.equal(f.pending(),0);f.flush();assert.equal(next.view.querySelector('.glass-poster-native-fallback'),null);
});


test('captured pointer enter tracks stable hover without querying :hover or forcing focus; departure cancels',()=>{
 const f=fixture(),first=f.item(movie),second=f.item(movie),records={'Fixture Movie':road({card:'movie_1'})};
 for(const item of [first,second]){item.dom.classList.add('card');f.api.paintHomePoster(item,records,{});}
 f.api.posterWatchedEvent({type:'mouseover',target:first.dom});assert.equal(f.pending(),1);f.api.posterWatchedEvent({type:'mouseout',target:first.dom});assert.equal(f.pending(),0);
 f.api.posterWatchedEvent({type:'mouseover',target:second.dom});assert.equal(f.pending(),1);f.flush();assert.ok(second.view.querySelector('.glass-poster-native-fallback'));assert.equal(second.dom.classList.contains('focus'),false);assert.equal(first.view.querySelector('.glass-poster-native-fallback'),null);
});

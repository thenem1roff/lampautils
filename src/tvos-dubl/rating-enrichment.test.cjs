const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
function stand(){
  let time=1000000,timers=[],id=0,scene={component:'main'},listener,child=false,dcma=false,key='native',calls=[];
  const win={lampa_settings:{},setTimeout(fn,delay){timers.push({id:++id,fn,t:time+delay});return id;},clearTimeout(n){timers=timers.filter(x=>x.id!==n);}};
  const list=(p,ok,err)=>calls.push({url:p.url,query:decodeURIComponent(p.query),ok:x=>ok(x&&x.results?x:{results:x?[x]:[]}),err});
  const Lampa={Account:{get Permit(){return {child};}},TMDB:{key:()=>key},Utils:{dcma:()=>dcma},Storage:{field:()=> 'ru',listener:{follow:(n,fn)=>listener=fn,remove:()=>listener=null}},Api:{sources:{cub:{list,clear(){throw Error('must not clear native CUB queue');}},tmdb:{isAdult:x=>!!x.flag}}}};
  const box=vm.createContext({Date:{now:()=>time},tvosFeedPage:p=>p.component==='category'&&/^(tmdb|cub)$/.test(p.source)&&/^(movie|tv|anime)$/.test(p.url)});
  vm.runInContext(fs.readFileSync(path.join(__dirname,'rating-enrichment.js'),'utf8'),box);
  const r=box.createTVOSRatingEnrichment({Lampa,win,active:()=>scene});r.enable(true);
  const obj=(n,t='movie',source='tmdb')=>({id:n,media_type:t,source,title:'Item '+n});
  const info=(n,t='movie',source='tmdb')=>r.describe(obj(n,t,source),source,t);
  const reply=(n,t='movie',source='cub',imdb=6.5,kp=6.9)=>({...obj(n,t,source),imdb_rating:imdb,kp_rating:kp,vote_average:9.9});
  const step=ms=>{const target=time+ms;while(1){timers.sort((a,b)=>a.t-b.t);if(!timers.length||timers[0].t>target)break;const x=timers.shift();time=x.t;x.fn();}time=target;};
  return {r,win,info,obj,reply,step,calls,scene:p=>scene=p,scope:n=>listener&&listener({name:n}),child:v=>child=v,dcma:v=>dcma=v,key:v=>key=v};
}
const empty={imdb:'',kp:''}, both={imdb:'7.6',kp:7.8};
const read=r=>r?{imdb:r.imdb,kp:r.kp}:null;
function last(arr){return arr[arr.length-1];}

test('selected title debounce, bounded draining slot, only last selected gets update',()=>{
  const s=stand(),updates=[];for(let i=1;i<=8;i++){s.r.want('home',s.info(i),empty,x=>updates.push([i,read(x)]));s.step(60);}assert.equal(s.calls.length,0);
  s.step(340);assert.equal(s.calls.length,1);assert.equal(s.calls[0].url,'search/movie');assert.equal(s.calls[0].query,'Item 8');
  s.r.want('home',s.info(9),empty,x=>updates.push([9,read(x)]));s.step(600);assert.equal(s.calls.length,2);
  s.calls[0].ok(s.reply(8));s.step(0);assert.equal(s.calls.length,2);assert.equal(updates.length,0);assert.equal(s.calls[1].query,'Item 9');
  s.calls[1].ok(s.reply(9));assert.deepEqual(updates,[[9,{imdb:'6.5',kp:'6.9'}]]);
  assert.deepEqual(read(s.r.want('home',s.info(8),empty,()=>{})),{imdb:'6.5',kp:'6.9'});s.step(500);assert.equal(s.calls.length,2);
});
test('known own scores never require CUB, missing score can use verified data, no actual TMDB score in overlay',()=>{
  const s=stand();const i=s.info(1);s.r.want('home',i,both,()=>{});s.step(800);assert.equal(s.calls.length,0);
  const got=[];s.r.want('home',i,{imdb:7.9},x=>got.push(x));s.step(0);assert.equal(s.calls.length,1);s.calls[0].ok(s.reply(1));assert.equal(last(got).kp,'6.9');assert.ok(!('tmdb' in last(got)));
  for(const a of [null,'','nan',-1,0,10.01,'0','9x','6 5',{},true])assert.equal(s.r.value(a),'');assert.equal(s.r.value('6,45'),'6.5');
});
test('strict movie/TV, id, type, provider, known short value; do not transfer a different reply to selected',()=>{
  const s=stand(),i=s.info(1),j=s.info(1,'tv');
  for(const x of [s.reply(2),s.reply(1,'tv'),s.reply(1,'movie','tmdb'),{...s.reply(1),tmdb_id:2},{...s.reply(1),blocked:true},{...s.reply(1),status_code:34}])assert.equal(s.r.validReply(i,x,'cub'),false);
  assert.equal(s.r.describe({id:1,title:'Film',name:'name'},'cub'),null);assert.equal(s.r.describe({id:1,media_type:'person'},'cub'),null);
  assert.equal(s.r.describe({id:1,tmdb_id:2,media_type:'movie'},'tmdb'),null);
  assert.equal(s.r.describe({id:'01',media_type:'movie'},'cub'),null);assert.equal(s.r.describe(s.obj(1,'movie','kinopoisk'),'cub'),null);
  s.r.want('home',i,empty,()=>{});s.step(400);s.calls[0].ok(s.reply(1));assert.deepEqual(read(s.r.want('home',i,empty,()=>{})),{imdb:'6.5',kp:'6.9'});
  s.r.want('home',j,empty,()=>{});s.step(400);assert.equal(s.calls.length,2);assert.equal(s.calls[1].url,'search/tv');s.calls[1].ok(s.reply(1,'tv','cub',8.1,8.2));assert.deepEqual(read(s.r.want('home',j,empty,()=>{})),{imdb:'8.1',kp:'8.2'});
});
test('native CUB visual hydration coalesces, partial/failed lookups retry only on a later selection beyond negative TTL',()=>{
  const s=stand(),i=s.info(1,'movie','cub');s.r.want('home',i,empty,()=>{},true);s.step(1000);assert.equal(s.calls.length,0);
  assert.equal(s.r.observe(i,s.reply(1,'movie','cub',6.5,undefined),'cub'),true);s.r.want('home',i,empty,()=>{},false);s.step(1000);assert.equal(s.calls.length,0);
  const j=s.info(2);s.r.want('home',j,empty,()=>{});s.step(400);s.calls[0].err();s.r.want('home',j,empty,()=>{});s.step(1000);assert.equal(s.calls.length,1);
  s.r.cancel('home');s.step(120001);s.r.want('home',j,empty,()=>{});s.step(400);assert.equal(s.calls.length,2);
  s.calls[1].ok({...s.reply(2),imdb_rating:6.5,kp_rating:null});assert.deepEqual(read(s.r.want('home',j,empty,()=>{})),{imdb:'6.5',kp:''});s.step(500);assert.equal(s.calls.length,2);
});
test('watchdog releases lost native request; stale callback after account change ignored',()=>{
  const s=stand();let updates=[];s.r.want('home',s.info(1),empty,x=>updates.push(read(x)));s.step(400);s.scope('account_user');assert.deepEqual(updates,[null]);
  s.r.want('home',s.info(2),empty,x=>updates.push(read(x)));s.step(1000);s.calls[0].ok(s.reply(1));s.step(0);assert.equal(s.calls.length,2);assert.deepEqual(updates,[null]);
  s.r.want('home',s.info(3),empty,x=>updates.push(read(x)));s.step(34450);assert.equal(s.calls.length,3);s.calls[1].ok(s.reply(2));assert.deepEqual(updates,[null]);
  s.calls[2].ok(s.reply(3));assert.deepEqual(last(updates),{imdb:'6.5',kp:'6.9'});
});
test('no CUB lookup for child, restricted, blocked, disabled, or unsupported native screen',()=>{
  const s=stand();function want(i){s.r.want('home',i,empty,()=>{});s.step(500);}
  s.child(true);want(s.info(1));s.child(false);s.dcma(true);want(s.info(1));s.dcma(false);
  want(s.r.describe({...s.obj(1),adult:true},'tmdb'));want(s.r.describe({...s.obj(1),flag:true},'tmdb'));
  s.win.lampa_settings.disable_features={cub:true};want(s.info(1));delete s.win.lampa_settings.disable_features;
  s.scene({component:'category_full',source:'cub',url:'movie'});want(s.info(1));s.scene({component:'favorite'});want(s.info(1));s.scene({component:'category',source:'cub',url:'person'});want(s.info(1));
  assert.equal(s.calls.length,0);s.scene({component:'category',source:'tmdb',url:'movie'});want(s.info(1));assert.equal(s.calls.length,1);s.r.enable(false);s.calls[0].ok(s.reply(1));assert.equal(s.r.want('home',s.info(1),empty,()=>{}),null);
});
test('bounded memory expires old entries; cancellation prevents dispatch',()=>{
  const s=stand();let notified=0;for(let i=1;i<=81;i++){assert.equal(s.r.observe(s.info(i),s.reply(i),'cub'),true);}assert.equal(s.r.want('home',s.info(1),empty,()=>notified++),null);s.step(400);assert.equal(s.calls.length,1);s.r.cancel('home');s.calls[0].ok(s.reply(1));assert.equal(notified,0);
  s.step(600001);assert.equal(s.r.want('home',s.info(81),empty,()=>{}),null);
});

test('catalogue search: exact same type/id only; no TMDB key; empty visual detail must not suppress fallback',()=>{
  const s=stand();s.key('');const i=s.r.describe({id:238615,title:'Вне/себя',release_date:'2015-07-10'},'tmdb');
  const native={vote_average:6.4},thin={id:238615,title:'Вне/себя',source:'cub',release_date:'2015-07-10'};
  assert.equal(s.r.observe(i,thin,'cub'),false);let out;
  s.r.want('detail',i,native,x=>out=read(x));s.scene({component:'full'});s.r.cancel('detail');s.r.want('detail',i,native,x=>out=read(x));s.step(400);
  assert.equal(s.calls.length,1);assert.equal(s.calls[0].url,'search/movie');assert.equal(s.calls[0].query,'Вне/себя');
  s.calls[0].ok({results:[{...thin,id:689012,imdb_rating:9.9},{...thin,imdb_rating:'6.5',kp_rating:'6.9'}]});
  assert.deepEqual(out,{imdb:'6.5',kp:'6.9'});assert.deepEqual(native,{vote_average:6.4});
});
test('homonym, no exact match, duplicate or wrong provider never render; missing title does not search',()=>{
  for(const rows of [[{id:2,title:'same',imdb_rating:9.9}],[{id:1,name:'same',first_air_date:'2015',imdb_rating:8}],
    [{id:1,title:'same',source:'tmdb',imdb_rating:8}],[{id:1,title:'same',imdb_rating:4},{id:1,title:'same',imdb_rating:9}]]){
    const s=stand();let out;s.r.want('home',s.info(1),empty,x=>out=read(x));s.step(400);s.calls[0].ok({results:rows});
    assert.deepEqual(out,{imdb:'',kp:''});
  }
  const s=stand();s.r.want('home',s.r.describe({id:1,media_type:'movie'},'tmdb'),empty,()=>{});s.step(500);assert.equal(s.calls.length,0);
});

test('ready and peek are read-only and resolve both native/cache values without a search',()=>{
  const s=stand(),i=s.info(238615);
  assert.equal(s.r.ready(i,empty),false);assert.equal(s.r.peek(i),null);
  assert.equal(s.r.ready(i,both),true);assert.equal(s.r.ready(i),false);
  assert.equal(s.r.observe(i,{...s.reply(238615),imdb_rating:6.5,kp_rating:null},'cub'),true);
  assert.deepEqual(read(s.r.peek(i)),{imdb:'6.5',kp:''});
  assert.equal(s.r.ready(i,{kp:6.9}),true);assert.equal(s.r.ready(i,empty),false);
  const copy=s.r.peek(i);copy.imdb='10.0';
  assert.equal(s.r.peek(i).imdb,'6.5');
  s.r.observe(i,s.reply(238615),'cub');
  assert.equal(s.r.ready(i,empty),true);
  s.step(401);assert.equal(s.calls.length,0);
  s.step(600001);assert.equal(s.r.peek(i),null);assert.equal(s.r.ready(i,empty),false);
});
test('ready distinguishes pending, cached negative, expiry, and current scoped cached value',()=>{
  const s=stand(),i=s.info(2),notifications=[];
  s.r.want('home',i,empty,r=>notifications.push(read(r)));s.step(400);
  assert.equal(s.calls.length,1);assert.equal(s.r.ready(i,empty),false);
  s.calls[0].err();
  assert.equal(s.r.ready(i,empty),true);assert.deepEqual(notifications,[empty]);
  s.r.cancel('home');s.step(119999);assert.equal(s.r.ready(i,empty),true);
  s.step(2);assert.equal(s.r.ready(i,empty),false);assert.equal(s.r.peek(i),null);
  assert.equal(s.r.observe(i,s.reply(2),'cub'),true);assert.equal(s.r.ready(i,empty),true);
  s.scope('account_user');assert.equal(s.r.peek(i),null);assert.equal(s.r.ready(i,empty),false);
  s.step(1000);assert.equal(s.calls.length,1);
});
test('denied or unsupported identities are immediately ready without leaking cached overlays',()=>{
  const s=stand(),i=s.info(3);s.r.observe(i,s.reply(3),'cub');
  const deny=[()=>s.child(true),()=>{s.child(false);s.dcma(true);},()=>{s.dcma(false);s.win.lampa_settings.disable_features={cub:true};},()=>{delete s.win.lampa_settings.disable_features;s.r.enable(false);}];
  for(const block of deny){block();assert.equal(s.r.ready(i,empty),true);assert.equal(s.r.peek(i),null);}
  s.r.enable(true);
  for(const invalid of [null,s.r.describe({id:3,media_type:'movie'},'tmdb'),s.r.describe({...s.obj(3),blocked:true},'tmdb')]){
    assert.equal(s.r.ready(invalid,empty),true);assert.equal(s.r.peek(invalid),null);
  }
  s.step(400);assert.equal(s.calls.length,0);
});

test('13s speculative CUB search does not starve a new foreground title; two-slot cap',()=>{
  const s=stand(),updates=[];
  s.r.want('home-prefetch',s.info(1),empty,r=>updates.push(['prefetch',read(r)]));s.step(400);assert.equal(s.calls.length,1);
  s.r.cancel('home-prefetch');s.r.want('home',s.info(2),empty,r=>updates.push(['focus2',read(r)]));s.step(450);assert.equal(s.calls.length,2);
  s.r.want('home-prefetch',s.info(3),empty,r=>updates.push(['unexpected',read(r)]));s.step(800);
  s.calls[1].ok(s.reply(2));assert.deepEqual(updates,[['focus2',{imdb:'6.5',kp:'6.9'}]]);
  s.r.cancel('home');s.r.want('home-prefetch',s.info(3),empty,r=>updates.push(['prefetch3',read(r)]));s.step(1000);
  assert.equal(s.calls.length,2); // Do not start speculation beside a draining search.
  s.r.cancel('home-prefetch');s.r.want('home',s.info(4),empty,r=>updates.push(['focus4',read(r)]));s.step(400);
  assert.equal(s.calls.length,3); // Calls 1 and 4 are now the only two in flight.
  s.r.want('home',s.info(5),empty,r=>updates.push(['focus5',read(r)]));s.step(10350);assert.equal(s.calls.length,3);
  assert.equal(updates.length,1);
  s.calls[0].ok(s.reply(1));s.step(0);assert.equal(s.calls.length,4);assert.equal(s.calls[3].query,'Item 5');
  s.calls[2].ok(s.reply(4));assert.equal(updates.length,1);
  s.calls[3].ok(s.reply(5));assert.equal(updates.length,2);assert.equal(last(updates)[0],'focus5');
});
test('promoted prefetch of same type/id shares one pending request and replaces callback',()=>{
  const s=stand(),calls=[];
  s.r.want('home-prefetch',s.info(2,'tv','tmdb'),empty,r=>calls.push('spec'));s.step(400);
  s.r.cancel('home-prefetch');s.r.want('home',s.info(2,'tv','cub'),empty,r=>calls.push(read(r)));s.step(800);
  assert.equal(s.calls.length,1);s.calls[0].ok(s.reply(2,'tv'));assert.deepEqual(calls,[{imdb:'6.5',kp:'6.9'}]);
  assert.equal(s.r.ready(s.info(2,'tv'),empty),true);
});
test('new foreground can start beside retired foreground and stale replies only warm their scoped cache',()=>{
  const s=stand(),updates=[];
  s.r.want('home',s.info(1),empty,r=>updates.push('retired1'));s.step(400);
  s.r.cancel('home');s.scene({component:'full'});s.r.want('detail',s.info(2),empty,r=>updates.push(['retired2',read(r)]));s.step(500);
  assert.equal(s.calls.length,2);
  s.r.cancel('detail');s.r.want('detail',s.info(3),empty,r=>updates.push(['latest',read(r)]));s.step(600);
  assert.equal(s.calls.length,2);
  s.calls[0].ok(s.reply(1));s.step(0);assert.equal(s.calls.length,3);assert.equal(s.calls[2].query,'Item 3');
  assert.equal(s.r.ready(s.info(1),empty),true);s.calls[1].ok(s.reply(2));
  assert.deepEqual(updates,[]);s.calls[2].ok(s.reply(3));assert.deepEqual(updates,[['latest',{imdb:'6.5',kp:'6.9'}]]);
});
test('speculative cannot cancel a foreground debounce; only runs on feed routes',()=>{
  const s=stand();
  s.r.want('home',s.info(1),empty,()=>{});
  s.r.want('home-prefetch',s.info(2),empty,()=>{});s.step(400);
  assert.equal(s.calls.length,1);assert.equal(s.calls[0].query,'Item 1');s.calls[0].ok(s.reply(1));s.r.cancel('home');
  s.scene({component:'full'});s.r.want('home-prefetch',s.info(2),empty,()=>{});s.step(500);assert.equal(s.calls.length,1);
});

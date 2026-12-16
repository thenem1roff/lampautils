const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'fixtures','glass-card-failure-3.js'),'utf8');
const task=new Function(source.slice(source.indexOf('  var TASK = {'),source.indexOf('  // END DIAGNOSTIC TASK'))+';return TASK;')();
function fixture(){
 let time=0, seq=0, timers={},events={},cleanups=[],calls=0;
 const bus={follow:(n,f)=>events[n]=f,remove:(n,f)=>{if(events[n]===f)delete events[n];}};
 const native=function(p,ok,err){calls++;p.done=ok;p.fail=err;};
 const Lampa={Listener:bus,Api:{full:native}};
 const window={Promise,performance:{now:()=>time},setTimeout:(fn,delay)=>{timers[++seq]={fn,at:time+delay};return seq;},clearTimeout:id=>delete timers[id]};
 const document={body:{classList:{contains:()=>true},getAttribute:()=>null}};
 const ctx={window,document,Lampa,onCleanup:f=>cleanups.push(f),isCancelled:()=>false};
 function advance(to){while(true){const ids=Object.keys(timers).sort((a,b)=>timers[a].at-timers[b].at);const id=ids[0];if(!id||timers[id].at>to)break;const x=timers[id];delete timers[id];time=x.at;x.fn();}time=to;}
 function card(id=1){
  const flags=new Set(['activity--active','activity--load']);
  const root={classList:{contains:()=>false},querySelector:()=>null};
  const slide={nodeType:1,classList:{contains:k=>flags.has(k)},querySelector:sel=>sel==='.empty'?(flags.has('empty')?{}:null):(flags.has('empty')||flags.has('no_root')?null:root)};
  const object={component:'full',method:'movie',id,activity:{render:()=>slide}};
  events.activity({component:'full',type:'init',object});
  Lampa.Api.full(object,()=>{events.full({type:'start',object});events.full({type:'complite',object});},()=>{});
  return {object,flags};
 }
 return {ctx,events,advance,card,Lampa,native,cleanups,calls:()=>calls,timers};
}
test('measure API, slow request and visible card, strip URLs and IDs, restore hooks',async()=>{
 const f=fixture(),p=task.run(f.ctx),c=f.card(123456);
 const params={url:'https://user:PASS@secret.host:443/3/movie/123456/credits?api_key=SECRET',timeout:10000};
 f.events.request_before({params});f.advance(10000);f.events.request_error({params,error:{status:0,responseURL:'https://redirect.host/secret?token=SECRET'},exception:'timeout'});
 c.object.done({});c.flags.delete('activity--load');f.advance(105000);
 const r=await p,x=r.cards[0];
 assert.equal(x.marks.api_complete,10000);assert.equal(x.marks.full_start,10000);
 assert.equal(x.marks.card_visible,10100);assert.deepEqual(x.network[0],['tmdb_credits',0,10000,'error',0,10000,'secret.host','timeout','redirect.host']);
 assert.deepEqual(r.hosts['secret.host'],{ok:0,error:1,pending:0,max_ms:10000});
 assert.equal(r.completed,1);assert.equal(f.calls(),1);assert.equal(f.Lampa.Api.full,f.native);
 assert.equal(Object.keys(f.events).length,0);assert.equal(Object.keys(f.timers).length,0);
 assert.doesNotMatch(JSON.stringify(r),/SECRET|PASS|user:|123456|\/secret\?/);
});
test('repeated cards and late request attribution stay separate',async()=>{
 const f=fixture(),p=task.run(f.ctx),a=f.card(5),req={url:'https://x/api/discuss/get/movie_5/1/ru'};
 f.events.request_before({params:req});f.advance(300);
 const b=f.card(5);f.events.request_secuses({params:req});b.object.done();b.flags.delete('activity--load');
 f.advance(105000);const r=await p;
 assert.equal(r.cards[0].closed,'next_card');assert.equal(r.cards[0].network[0][0],'cub_discuss');
 assert.equal(r.cards[0].network[0][2],300);assert.equal(r.cards[1].repeat,1);assert.equal(r.cards[1].network.length,0);
});
test('cleanup during outer timeout stops listeners and restores original API',()=>{
 const f=fixture();task.run(f.ctx);f.card();f.cleanups.forEach(fn=>fn());
 assert.equal(f.Lampa.Api.full,f.native);assert.equal(Object.keys(f.events).length,0);assert.equal(Object.keys(f.timers).length,0);
});

test('reports actual first and retry host, no unrelated or local addresses, no credentials',async()=>{
 const f=fixture();f.Lampa.Storage={field:()=>true};const p=task.run(f.ctx),c=f.card(5);
 const params={url:'https://apitmdb.cub.best/3/movie/5/videos?email=PRIVATE'};
 f.events.request_before({params});f.advance(500);
 f.events.request_error({params,error:{status:0},exception:'timeout'});
 params.url='https://apitmdb.cub.black/3/movie/5/videos?api_key=PRIVATE';
 f.events.request_before({params});f.advance(700);f.events.request_secuses({params});
 const other={url:'https://private.example/api/account?token=PRIVATE'};
 f.events.request_before({params:other});f.events.request_secuses({params:other});
 const local={url:'http://192.168.1.1:8080/3/movie/5/credits'};
 f.events.request_before({params:local});f.events.request_secuses({params:local});
 c.object.done();c.flags.delete('activity--load');f.advance(105000);
 const r=await p;
 assert.equal(r.proxy_tmdb,true);
 assert.deepEqual(r.hosts['apitmdb.cub.best'],{ok:0,error:1,pending:0,max_ms:500});
 assert.deepEqual(r.hosts['apitmdb.cub.black'],{ok:1,error:0,pending:0,max_ms:200});
 assert.equal(r.cards[0].network[2][6],null);assert.equal(r.cards[0].network[3][6],null);
 assert.doesNotMatch(JSON.stringify(r),/PRIVATE|private\.example|192\.168\.1\.1/);
});
test('distinguishes unfinished requests, empty result and visible empty screen',async()=>{
 const f=fixture(),p=task.run(f.ctx),a=f.card(5);
 a.flags.add('no_root');
 const params={url:'https://api.themoviedb.org/3/movie/5/credits'};
 f.events.request_before({params});f.advance(22000);
 const b=f.card(6);b.object.done({});b.flags.add('empty');b.flags.delete('activity--load');f.advance(25000);
 const c=f.card(7);c.object.fail({status:404,empty:true});c.flags.add('empty');c.flags.delete('activity--load');f.advance(105000);
 const r=await p;
 assert.equal(r.cards[0].pending_requests,1);assert.equal(r.cards[0].last_screen.loading,true);
 assert.equal(r.cards[0].marks.api_complete,undefined);
 assert.equal(r.cards[1].api_result.movie,false);assert.equal(r.cards[1].closed,'empty');
 assert.equal(r.cards[2].api_error_status.http,404);assert.equal(r.cards[2].closed,'empty');
});

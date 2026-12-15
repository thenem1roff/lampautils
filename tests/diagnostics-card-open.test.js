const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','diagnostics.js'),'utf8');
const task=new Function(source.slice(source.indexOf('  var TASK = {'),source.indexOf('  // END DIAGNOSTIC TASK'))+';return TASK;')();
function fixture(){
 let time=0, seq=0, timers={},events={},cleanups=[],calls=0;
 const bus={follow:(n,f)=>events[n]=f,remove:(n,f)=>{if(events[n]===f)delete events[n];}};
 const native=function(p,ok){calls++;p.done=ok;};
 const Lampa={Listener:bus,Api:{full:native}};
 const window={Promise,performance:{now:()=>time},setTimeout:(fn,delay)=>{timers[++seq]={fn,at:time+delay};return seq;},clearTimeout:id=>delete timers[id]};
 const document={body:{classList:{contains:()=>true},getAttribute:()=>null}};
 const ctx={window,document,Lampa,onCleanup:f=>cleanups.push(f),isCancelled:()=>false};
 function advance(to){while(true){const ids=Object.keys(timers).sort((a,b)=>timers[a].at-timers[b].at);const id=ids[0];if(!id||timers[id].at>to)break;const x=timers[id];delete timers[id];time=x.at;x.fn();}time=to;}
 function card(id=1){
  const flags=new Set(['activity--active','activity--load']);
  const root={classList:{contains:()=>false},querySelector:()=>null};
  const slide={nodeType:1,classList:{contains:k=>flags.has(k)},querySelector:()=>root};
  const object={component:'full',method:'movie',id,activity:{render:()=>slide}};
  events.activity({component:'full',type:'init',object});
  Lampa.Api.full(object,()=>{events.full({type:'start',object});events.full({type:'complite',object});});
  return {object,flags};
 }
 return {ctx,events,advance,card,Lampa,native,cleanups,calls:()=>calls,timers};
}
test('measure API, slow request and visible card, strip URLs and IDs, restore hooks',async()=>{
 const f=fixture(),p=task.run(f.ctx),c=f.card(123456);
 const params={url:'https://secret.host/3/movie/123456/credits?api_key=SECRET',timeout:10000};
 f.events.request_before({params});f.advance(10000);f.events.request_error({params,error:{status:0}});
 c.object.done({});c.flags.delete('activity--load');f.advance(105000);
 const r=await p,x=r.cards[0];
 assert.equal(x.marks.api_complete,10000);assert.equal(x.marks.full_start,10000);
 assert.equal(x.marks.card_visible,10100);assert.deepEqual(x.network[0],['tmdb_credits',0,10000,'error',0,10000]);
 assert.equal(r.completed,1);assert.equal(f.calls(),1);assert.equal(f.Lampa.Api.full,f.native);
 assert.equal(Object.keys(f.events).length,0);assert.equal(Object.keys(f.timers).length,0);
 assert.doesNotMatch(JSON.stringify(r),/SECRET|secret\.host|123456/);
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

'use strict';
// Exercise the exact stock onLoadFull guard with original owner, callbacks,
// synchronous pre-registration and asynchronous results after Back.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const assert=require('node:assert/strict'),{test}=require('node:test');
const src=fs.readFileSync(path.join(__dirname,'detail.js'),'utf8');
function env(){
 let enabled=true,all=[],requests=[],hits=[];
 const Api={full(owner,yes,no){requests.push({owner,yes,no,receiver:this});return owner.token;}};
 const L={Api,Activity:{all:()=>all}},doc={body:{classList:{contains:()=>enabled}}};
 const box={L,doc};vm.runInNewContext(src.slice(src.indexOf('  function guardPending('),src.indexOf('  function prepareFull(')),box);
 function make(name){
  const object={component:'full',token:{name}},full={components:[],destroyed:false};
  const activity={component:full,is_started:false,loader(status){hits.push(['loader',name,status]);},toggle(){hits.push(['toggle',name]);}};
  object.activity=activity;
  // Same native signature, including the methods that could wrongly steal
  // the current route if the callback runs after the old Full was popped.
  const item={onLoadFull:function onLoadFull(){return Api.full(object,function(data){hits.push(['ok',name,data,this]);object.activity.loader(false);object.activity.toggle();},function(err){hits.push(['error',name,err,this]);});}};
  full.components.push(item);return {object,full,activity,item,old:item.onLoadFull};
 }
 return {guard:box.guardPending,Api,make,all,requests,hits,enable:v=>enabled=v};
}
test('native Full late success/error after Back is dropped; no other API call or handler is replaced',()=>{
 const e=env(),a=e.make('A'),b=e.make('B'),orig=e.Api.full;
 for(const f of [a,b])e.guard(f.object);
 e.all.push(a.object);a.activity.is_started=true;
 assert.equal(a.item.onLoadFull.call(a.full),a.object.token);
 assert.equal(e.Api.full,orig);assert.equal(a.item.onLoadFull,a.old);
 e.all.splice(0,1,b.object);b.activity.is_started=true;
 assert.equal(b.item.onLoadFull.call(b.full),b.object.token);
 assert.equal(e.Api.full,orig);assert.equal(e.requests.length,2);
 e.requests[0].yes.call({late:true},'late');e.requests[0].no.call({},'late failure');
 assert.deepEqual(e.hits,[]);
 const origin={real:true};e.requests[1].yes.call(origin,'B');
 assert.deepEqual(e.hits,[['ok','B','B',origin],['loader','B',false],['toggle','B']]);assert.equal(e.requests[1].receiver,e.Api);
});
test('native synchronous response during create(), live archived and recreated owner keep correct behavior',()=>{
 const e=env(),a=e.make('sync'),old=e.Api.full;
 e.Api.full=function(o,yes,no){assert.equal(o,a.object);yes.call(this,'ok');return 42;};
 const before=e.Api.full;e.guard(a.object);assert.equal(a.item.onLoadFull.call(a.full),42);assert.equal(e.Api.full,before);
 assert.equal(e.hits.length,3); // before Activity.push inserts the new owner
 e.Api.full=old;
 const b=e.make('archive');e.all.push(b.object);b.activity.is_started=true;e.guard(b.object);b.item.onLoadFull.call(b.full);
 b.activity.is_started=false;e.all.push(e.make('later').object);e.requests[0].yes('valid archive');assert.equal(e.hits.length,6);
 const c=e.make('recreated');e.all.push(c.object);c.activity.is_started=true;e.guard(c.object);c.item.onLoadFull.call(c.full);c.object.activity={};e.requests[1].yes('old slide');assert.equal(e.hits.length,6);
});
test('foreign callback registered after guard, disabled theme and unknown component remain untouched',()=>{
 const e=env(),a=e.make('foreign');e.guard(a.object);
 const outer=function(o,yes,no){return {o,yes,no}};e.Api.full=outer;
 e.all.push(a.object);a.activity.is_started=true;
 const wrapped=a.item.onLoadFull.call(a.full);assert.equal(e.Api.full,outer);e.all.pop();wrapped.yes('dropped');assert.deepEqual(e.hits,[]);
 const b=e.make('off');e.guard(b.object);e.enable(false);const ret=b.item.onLoadFull.call(b.full);assert.equal(ret.o,b.object);ret.yes('native');assert.equal(e.hits.length,3);assert.equal(b.item.onLoadFull,b.old);
 const c=e.make('unknown');c.item.onLoadFull=function onLoadFull(){return 123;};const old=c.item.onLoadFull;e.guard(c.object);assert.equal(c.item.onLoadFull,old);
});

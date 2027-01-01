/* Optional poster-cache requests and transient Blob ownership. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'..','..','lampa-tv-os-glass.js'),'utf8');
const tick=()=>new Promise(r=>setImmediate(r));
const imageURL=n=>'https://images.example.test/t/p/w500/'+n+'.jpg';
function fixture(){
  const writes=[],requests=[],revoked=[],events=[],timers=new Map();let serial=0;
  const doc={querySelectorAll:()=>[],querySelector:()=>null,getElementById:()=>null,body:{contains:t=>t.connected,classList:{remove(){}},style:{removeProperty(){}}}};
  const Lampa={Storage:{get:(k,d)=>d},Listener:{follow(){}},Activity:{},Controller:{},TMDB:{}};
  class Observer{constructor(cb){this.cb=cb;events.push(this);}observe(){}disconnect(){}}
  const win={Lampa,MutationObserver:Observer};
  const timer=fn=>{timers.set(++serial,fn);return serial},clear=id=>timers.delete(id);
  const api=new Function('window','document','Lampa','MutationObserver','URL','fetch','setTimeout','clearTimeout','setInterval','clearInterval',source.replace('    var startupRequested = false',`
    window.testAPI={imgLoad,setCardImage,observeCards,
      config(read,write){getImgEntry=read;updateImageStore=write;},
      replaceReset(fn){resetOneCard=fn;},
      counts(){return [activeWrites,imageWrites.length];}};
    var startupRequested = false`)+';return window.testAPI;')(win,doc,Lampa,Observer,{createObjectURL:()=> 'blob:'+(++serial),revokeObjectURL:s=>revoked.push(s)},url=>new Promise(r=>requests.push({url,respond:r})),timer,clear,timer,clear);
  api.config((k,cb)=>cb(null,true),(change,done)=>{writes.push(change);if(done)done();});
  return {api,writes,revoked,requests,events,doc};
}
function reply(policy='public,max-age=600') {return {ok:true,status:200,headers:{get:k=>k==='Cache-Control'?policy:null},blob:async()=>({size:512,type:'image/png'})};}
test('24 uncached poster URLs produce one request each instead of direct plus cache fetch',async()=>{
  const f=fixture(),direct=[],blobs=[];
  for(let i=0;i<24;i++)f.api.imgLoad(imageURL(i),s=>(s.startsWith('blob:')?blobs:direct).push(s),true);
  assert.deepEqual(f.api.counts(),[3,0]);
  assert.equal(direct.length,21);assert.equal(f.requests.length,3);
  f.requests.forEach(x=>x.respond(reply('no-store')));await tick();
  assert.equal(direct.length+f.requests.length,24);assert.equal(blobs.length,3);
  assert.deepEqual(f.writes,[]);assert.deepEqual(f.api.counts(),[0,0]);
});
test('concurrent foreground misses share bytes, persistence is policy checked, private URLs stay direct',async()=>{
  const f=fixture(),seen=[];
  for(const policy of ['no-store','PRIVATE','no-cache','public,max-age=600']){
    const before=f.requests.length;
    f.api.imgLoad(imageURL(policy),s=>seen.push(s),true);
    f.api.imgLoad(imageURL(policy),s=>seen.push(s),true);
    assert.equal(f.requests.length,before+1);
    f.requests.at(-1).respond(reply(policy));await tick();
    assert.ok(seen.at(-1).startsWith('blob:'));assert.notEqual(seen.at(-1),seen.at(-2));
  }
  assert.equal(f.writes.length,1);assert.equal(f.writes[0].cacheable,true);
  const privateURL=imageURL(3)+'?token=fixture';f.api.imgLoad(privateURL,s=>seen.push(s),true);
  assert.equal(seen.at(-1),privateURL);assert.equal(f.requests.length,4);
});
test('only policy-checked records are used; failed fetch falls back to native image URL',async()=>{
  const f=fixture(),seen=[];
  f.api.config((key,cb)=>cb({key,v:{size:4},t:1},true),(change,done)=>{f.writes.push(change);if(done)done();});
  f.api.imgLoad(imageURL(1),s=>seen.push(s),true);assert.equal(f.requests.length,1);assert.equal(f.writes.length,1);
  f.requests[0].respond({ok:false,status:404});await tick();assert.deepEqual(seen,[imageURL(1)]);
  f.api.config((key,cb)=>cb({key,v:{size:4},t:2,cacheable:true},true),()=>{});
  f.api.imgLoad(imageURL(1),s=>seen.push(s),true);assert.equal(f.requests.length,1);assert.match(seen.at(-1),/^blob:/);
});
test('background URLs live only while owned by a connected DIV and are reclaimed on replacement/removal',()=>{
  const f=fixture();f.api.observeCards();
  const nodes=Array.from({length:240},(_,i)=>({connected:true,nodeType:1,tagName:'DIV',style:{},attrs:{},setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k]}}));
  nodes.forEach((n,i)=>f.api.setCardImage(n,'blob:'+i,imageURL(i),()=>true));
  assert.equal(f.revoked.length,0);
  f.api.setCardImage(nodes[0],'blob:replacement',imageURL(0),()=>true);assert.equal(f.revoked.length,1);
  for(const n of nodes)n.connected=false;
  f.events[0].cb([{addedNodes:[],removedNodes:nodes}]);
  assert.equal(f.revoked.length,241);assert.equal(nodes.some(n=>n.__glassRelease),false);
  assert.equal(nodes.some(n=>'data-glass-blob-image' in n.attrs),false);
  f.events[0].cb([{addedNodes:[],removedNodes:nodes}]);assert.equal(f.revoked.length,241);
});

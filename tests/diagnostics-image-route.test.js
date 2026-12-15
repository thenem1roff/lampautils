const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'fixtures','glass-image-route-1.js'),'utf8');
const task=new Function(source.slice(source.indexOf('  var TASK = {'),source.indexOf('  // END DIAGNOSTIC TASK'))+';return TASK;')();
test('actual poster host, native and direct probes, no sensitive URLs',async()=>{
 const images=[],cleanups=[],timers=new Map();let seq=0;
 function Image(){images.push(this);this.removeAttribute=()=>{};this.naturalWidth=342;this.naturalHeight=513;}
 const w={Promise,Image,setTimeout:f=>{timers.set(++seq,f);return seq;},clearTimeout:id=>timers.delete(id)};
 const d={querySelectorAll:()=>[{tagName:'IMG',src:'https://nl.imagetmdb.com/t/p/w500/abc.jpg?email=SECRET',complete:true,naturalWidth:0}]};
 const Lampa={TMDB:{image:p=>'https://nl.imagetmdb.com/'+p+'?email=SECRET'},Storage:{field:()=>true}};
 const p=task.run({window:w,document:d,Lampa,onCleanup:f=>cleanups.push(f)});
 assert.equal(images.length,3);images[0].onerror();images[1].onload();[...timers.values()][0]();
 const r=await p;
 assert.equal(r.proxy_tmdb,true);assert.equal(r.dom_hosts['nl.imagetmdb.com'].broken,1);
 assert.deepEqual(r.tests.map(t=>t.status),['error','ok','timeout']);
 assert.equal(r.tests[1].host,'image.tmdb.org');assert.doesNotMatch(JSON.stringify(r),/SECRET|abc\.jpg/);
 cleanups.forEach(f=>f());assert.equal(timers.size,0);
});

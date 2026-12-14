/* Isolated graphics benchmark: synthetic clock and minimal DOM. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','diagnostics.js'),'utf8');
test('effect overrides use ID specificity and preserve isolation',()=>{
  assert.ok(source.includes('body#glass-bench *,body#glass-bench *::before,body#glass-bench *::after'));
  assert.ok(source.includes("root.id='glass-bench'"));
});
const code=source.slice(source.indexOf('  var TASK = {'),source.indexOf('  // END DIAGNOSTIC TASK'));
const task=new Function(code+';return TASK;')();
function fixture(opts={}){
  let queue=[],logs=[],cleanups=[],events={},writes=0,removed=0,clock=0,notice='',focus=0;
  function node(tag){
    const attrs={},style={setProperty(k,v){this[k]=v;},removeProperty(k){delete this[k];}};
    return {tag,style,children:[],className:'',classList:{contains:()=>!opts.disabled},setAttribute(k,v){attrs[k]=v;},getAttribute:k=>attrs[k]||null,
      appendChild(n){this.children.push(n);n.parentNode=this;},removeChild(n){this.children.splice(this.children.indexOf(n),1);n.parentNode=null;if(n.tag==='iframe')removed++;},
      get firstChild(){return this.children[0];},getContext(){return {createLinearGradient:()=>({addColorStop(){}}),fillRect(){}};},toDataURL(){return 'data:image/jpeg;base64,abc';}};
  }
  const rAF=fn=>{queue.push(fn);return queue.length;};
  const frameWindow={innerWidth:1920,innerHeight:1080,requestAnimationFrame:rAF,cancelAnimationFrame(){queue=[];}};
  const frameDoc={body:node('body'),head:node('head'),createElement:node};
  const doc={body:node('body'),hidden:false,getElementById:()=>opts.noTheme?null:{textContent:opts.css||'body.appletv-agnative-topnav .card{color:red}'},
    createElement(tag){const n=node(tag);if(tag==='iframe'){n.contentWindow=frameWindow;n.contentDocument=opts.noFrame?null:frameDoc;}return n;},
    addEventListener(n,fn){events[n]=fn;},removeEventListener(n){delete events[n];},querySelector(){return {id:focus++};}};
  const w={Promise,innerWidth:1920,innerHeight:1080,navigator:{},CSS:{supports:()=>true},requestAnimationFrame:rAF,cancelAnimationFrame(){queue=[];},
    localStorage:{getItem:()=>null,setItem(){writes++;}}};
  const L={Storage:{get:()=>'',set(){writes++;}},Controller:{enabled:()=>({name:'content'})},Noty:{show:m=>notice=m}};
  const ctx={window:w,document:doc,Lampa:L,log:x=>logs.push(x),onCleanup:fn=>cleanups.push(fn),isCancelled:()=>false};
  return {ctx,doc,logs,events,cleanups,removed:()=>removed,writes:()=>writes,notice:()=>notice,
    tick(ms=16.67){clock+=ms;const q=queue;queue=[];q.forEach(fn=>fn(clock));},pending:()=>queue.length};
}
test('missing theme and external CSS are rejected without mutating settings',()=>{
  for(const opts of [{noTheme:true},{disabled:true},{css:'@import "x";'}]){
    const f=fixture(opts),r=task.run(f.ctx);
    assert.ok(r.reason);assert.equal(f.pending(),0);assert.equal(f.writes(),0);
  }
});
test('all isolated phases and live navigation report frame timing and clean up',async()=>{
  const f=fixture(),p=task.run(f.ctx);
  for(let i=0;i<6000&&f.pending();i++)f.tick();
  const r=await p;
  assert.equal(r.runs.length,19);assert.ok(r.fixture_cards[4]>r.fixture_cards[3]);assert.equal(r.runs[0][0],'idle_start');assert.equal(r.runs[18][0],'idle_end');
  assert.equal(r.baseline_ms,16.7);assert.equal(r.runs[1][1],60);assert.ok(r.live.valid);
  assert.equal(f.writes(),0);assert.equal(f.removed(),1);assert.equal(f.pending(),0);assert.equal(Object.keys(f.events).length,0);
  assert.ok(r.runs.some(x=>x[0]==='high_no_blur'));assert.ok(r.runs.some(x=>x[0]==='high_appletv_orbit'));
});
test('slow frames are retained and timeout cleanup removes fixture and cancels work',()=>{
  const f=fixture();task.run(f.ctx);
  for(let i=0;i<65;i++)f.tick(50);
  assert.ok(f.logs.some(x=>Array.isArray(x)&&x[0]==='idle_start'&&x[1]===20));
  f.cleanups.forEach(fn=>fn());assert.equal(f.removed(),1);assert.equal(f.pending(),0);assert.equal(f.writes(),0);
});
test('unsupported isolated frame and app visibility change end safely',async()=>{
  const f=fixture({noFrame:true}),r=await task.run(f.ctx);
  assert.equal(r.reason,'isolated_frame_unavailable');assert.equal(f.removed(),1);
  const g=fixture(),p=task.run(g.ctx);g.doc.hidden=true;g.events.visibilitychange();
  assert.equal((await p).reason,'hidden_or_app_switched');assert.equal(g.removed(),1);assert.equal(g.pending(),0);
});
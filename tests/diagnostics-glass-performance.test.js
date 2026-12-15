/* Isolated graphics benchmark: synthetic clock and minimal DOM. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'fixtures','glass-effects-benchmark-2.js'),'utf8');
test('effect overrides use ID specificity and preserve isolation',()=>{
  assert.ok(source.includes('body#glass-bench *,body#glass-bench *::before,body#glass-bench *::after'));
  assert.ok(source.includes("root.id='glass-bench'"));
});
const code=source.slice(source.indexOf('  var TASK = {'),source.indexOf('  // END DIAGNOSTIC TASK'));
const task=new Function(code+';return TASK;')();
function fixture(opts={}){
  let queue=[],logs=[],cleanups=[],events={},writes=0,removed=0,clock=0,notice='',focus=0;
  function node(tag){
    const attrs={},style={setProperty(k,v,priority){this[k]=v;this[k+'_priority']=priority;},removeProperty(k){delete this[k];}};
    return {tag,style,children:[],className:'',classList:{contains:()=>!opts.disabled},setAttribute(k,v){attrs[k]=v;},getAttribute:k=>attrs[k]||null,
      appendChild(n){this.children.push(n);n.parentNode=this;},removeChild(n){this.children.splice(this.children.indexOf(n),1);n.parentNode=null;if(n.tag==='iframe')removed++;},
      get firstChild(){return this.children[0];},complete:true,naturalWidth:780,contains(n){return n===this;},
      getBoundingClientRect(){const x=parseFloat(style.left)||0,y=parseFloat(style.top)||0;
        if(tag==='div'&&this.className==='bench-grid')return {left:0,top:0,right:1824,bottom:950.4,width:1824,height:950.4};
        const width=opts.collapsed?1:parseFloat(style.width)||parseFloat(this.parentNode&&this.parentNode.style.width)||200;
        const height=opts.collapsed?1:parseFloat(style.height)||100;
        const px=this.className==='card__view'?parseFloat(this.parentNode.style.left)||0:x;
        const py=this.className==='card__view'?parseFloat(this.parentNode.style.top)||0:y;
        return {left:px,top:py,right:px+width,bottom:py+height,width,height};},getContext(){return {createLinearGradient:()=>({addColorStop(){}}),fillRect(){}};},toDataURL(){return 'data:image/jpeg;base64,abc';}};
  }
  const rAF=fn=>{queue.push(fn);return queue.length;};
  const frameWindow={innerWidth:1920,innerHeight:1080,requestAnimationFrame:rAF,cancelAnimationFrame(){queue=[];}};
  const frameDoc={body:node('body'),head:node('head'),createElement:node};
  const doc={body:node('body'),hidden:false,getElementById:()=>opts.noTheme?null:{textContent:opts.css||'body.appletv-agnative-topnav .card{color:red}'},
    createElement(tag){const n=node(tag);if(tag==='iframe'){n.contentWindow=frameWindow;n.contentDocument=opts.noFrame?null:frameDoc;}return n;},
    addEventListener(n,fn){events[n]=fn;},removeEventListener(n){delete events[n];},querySelector(){return opts.touch?null:{id:focus++};},querySelectorAll(){return opts.noCatalog?[]:[node('div')];}};
  const w={Promise,innerWidth:1920,innerHeight:1080,navigator:{},CSS:{supports:()=>true},requestAnimationFrame:rAF,cancelAnimationFrame(){queue=[];},
    localStorage:{getItem:()=>null,setItem(){writes++;}}};
  const L={Storage:{get:()=>'',set(){writes++;}},Controller:{enabled:()=>({name:'content'})},Noty:{show:m=>notice=m}};
  const ctx={window:w,document:doc,Lampa:L,log:x=>logs.push(x),onCleanup:fn=>cleanups.push(fn),isCancelled:()=>false};
  return {ctx,doc,logs,events,cleanups,removed:()=>removed,writes:()=>writes,notice:()=>notice,
    tick(ms=16.67){clock+=ms;if(opts.touch&&events.touchmove)events.touchmove({type:'touchmove'});const q=queue;queue=[];q.forEach(fn=>fn(clock));},pending:()=>queue.length};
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
  assert.equal(r.runs.length,19);assert.equal(r.fixture_valid,true);assert.equal(r.fixture_geometry.high_off.visible,r.fixture_cards[3]);assert.ok(r.fixture_cards[4]>r.fixture_cards[3]);assert.equal(r.runs[0][0],'idle_start');assert.equal(r.runs[18][0],'idle_end');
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
test('collapsed fixture aborts graphics phases and does not report a valid fixture',async()=>{
  const f=fixture({collapsed:true}),p=task.run(f.ctx);
  for(let i=0;i<6000&&f.pending();i++)f.tick();
  const r=await p;
  assert.equal(r.fixture_valid,false);
  assert.equal(r.runs.length,1);
  assert.equal(r.fixture_geometry.high_off.visible,0);
});
test('touch navigation without card focus is valid, missing catalog is not',async()=>{
  for(const opts of [{touch:true},{noCatalog:true}]){
    const f=fixture(opts),p=task.run(f.ctx);
    for(let i=0;i<6500&&f.pending();i++)f.tick();
    const r=await p;
    assert.equal(r.live.valid,!!opts.touch);
    assert.equal(r.live.focus_changes,0);
    if(opts.touch)assert.ok(r.live.input_windows>=5);
    else assert.equal(r.live.reason,'catalog_not_visible');
    assert.equal(Object.keys(f.events).length,0);
  }
});
test('fixture card dimensions override theme important resets',()=>{
  assert.ok(source.includes("st.setProperty('width',cw+'px','important')"));
  assert.ok(source.includes("st.setProperty('height',ch+'px','important')"));
  assert.ok(source.includes("v.setProperty('padding-bottom','0','important')"));
});
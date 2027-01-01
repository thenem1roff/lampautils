const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const src=fs.readFileSync(require('node:path').join(__dirname,'..','..','lampa-tv-os-glass.js'),'utf8');
const code=src.slice(src.indexOf('    function glassConnected('),src.indexOf('    function homeCSS('));
function fixture(engineWidth){
  let probes=0,reads=0,top=105;
  function parent(){return {nodes:[],appendChild(n){this.nodes.push(n);n.parentNode=this;},removeChild(n){assert.ok(this.nodes.includes(n));this.nodes.splice(this.nodes.indexOf(n),1);n.parentNode=null;}}}
  const head=parent(),body=parent(),doc={head,body,createElement(t){const el=Object.assign(parent(),{tag:t,style:{cssText:''},textContent:''});
    if(t==='div')probes++;
    if(t==='i')Object.defineProperty(el,'offsetWidth',{get(){reads++;assert.equal(el.parentNode.parentNode,body);assert.match(el.style.cssText,/flex:0 0 calc\(\(var\(--glass-probe-unit\) \+ 3px\) \* 2\)/);assert.match(el.parentNode.style.cssText,/--glass-probe-unit:7px/);return engineWidth;}});
    return el;}};
  const api=new Function('document',code+'return {glassConnected,glassModernLayout,legacyHomeGeometry};')(doc);
  function root(){const attrs={};return {ownerDocument:doc,getBoundingClientRect:()=>({top}),setAttribute:(k,v)=>attrs[k]=v,getAttribute:k=>attrs[k],removeAttribute:k=>delete attrs[k]};}
  return {doc,api,root,body,head,counts:()=>[probes,reads],setTop:n=>top=n};
}
test('real inherited calc + flex measurement selects the path once, defers without body, and removes its probe',()=>{
  for(const [w,ok] of [[20,true],[1,false],[80,false]]){
    const f=fixture(w);f.doc.body=null;assert.equal(f.api.glassModernLayout(),false);assert.deepEqual(f.counts(),[0,0]);f.doc.body=f.body;
    assert.equal(f.api.glassModernLayout(),ok);assert.equal(f.api.glassModernLayout(),ok);assert.deepEqual(f.counts(),[1,1]);assert.equal(f.body.nodes.length,0);
  }
});
test('numeric card geometry is scoped to an active root, adapts, deduplicates writes, and releases only its own scope',()=>{
  const f=fixture(1),r=f.root(),m={width:200,gap:12};const a=f.api.legacyHomeGeometry(r);
  a.size(m,900,20);const sheet=f.head.nodes[0],id=r.getAttribute('data-glass-layout');assert.ok(id);assert.equal(f.head.nodes.length,1);assert.match(sheet.textContent,/height:775\.000px/);
  assert.match(sheet.textContent,/height:376\.500px/);assert.match(sheet.textContent,/flex:0 0 200\.000px/);assert.match(sheet.textContent,/0 12\.000px 0 0/);
  let txt=sheet.textContent,writes=0;Object.defineProperty(sheet,'textContent',{get:()=>txt,set:v=>{txt=v;writes++}});
  a.size(m,900,20);assert.equal(writes,0);a.size({width:160,gap:7},720,0);assert.equal(writes,1);assert.match(txt,/height:240\.000px/);
  const other=f.root(),o=f.api.legacyHomeGeometry(other);o.size(m,900,20);assert.notEqual(other.getAttribute('data-glass-layout'),id);
  a.release();assert.equal(f.head.nodes.length,1);assert.equal(r.getAttribute('data-glass-layout'),undefined);
  other.setAttribute('data-glass-layout','from-another-plugin');o.release();assert.equal(other.getAttribute('data-glass-layout'),'from-another-plugin');
  const modern=fixture(20),r2=modern.root();modern.api.legacyHomeGeometry(r2).size(m,900,0);assert.equal(modern.head.nodes.length,0);
});
test('connected focus fallback respects explicit detached nodes and works against the owner document',()=>{
  const {api}=fixture(1),root={contains:n=>n===a},a={ownerDocument:{documentElement:root}},b={ownerDocument:{documentElement:root}};
  assert.equal(api.glassConnected(null),false);assert.equal(api.glassConnected(a),true);assert.equal(api.glassConnected(b),false);
  a.isConnected=false;assert.equal(api.glassConnected(a),false);assert.equal(api.glassConnected({isConnected:true}),true);
});
test('only a CSS Grid capable engine gets the auto-width reset; old native flex grid keeps its responsive percentage widths',()=>{
  const resets=src.split(/\r?\n/).filter(x=>x.includes("' .card {")&&/width:\s*auto\s*!important/.test(x));
  assert.equal(resets.length,1);assert.match(resets[0],/@supports\(display:grid\)/);
});

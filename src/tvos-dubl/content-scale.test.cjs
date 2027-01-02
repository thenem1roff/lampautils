'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const test=require('node:test'),assert=require('node:assert/strict');
const src=fs.readFileSync(path.join(__dirname,'player.js'),'utf8').replace(/\r\n/g,'\n');
function setup(){
  let node=null,sets=0;
  const store={},doc={getElementById:()=>node,createElement:()=>({get textContent(){return this.text;},set textContent(v){this.text=v;sets++;}})};
  doc.head={appendChild(n){n.parentNode=this;node=n;},removeChild(n){assert.equal(n,node);node=null;}};
  const ctx={document:doc,Lampa:{Storage:{get:(k,d)=>Object.hasOwn(store,k)?store[k]:d}},BODY_CLASS:'glass',contentScaleIds:['player','torrents','episodes'],contentScalePrefix:'p_',contentScaleStyleId:'style'};
  vm.runInNewContext(src.slice(src.indexOf('    function contentScaleOptions('),src.indexOf('    function playerGlassCSS(')),ctx);
  return {ctx,store,getNode:()=>node,writes:()=>sets};
}
test('content scale accepts exactly the seven percentages and invalid or obsolete values leave baseline alone',()=>{
  const {ctx}=setup();
  assert.deepEqual(Object.values(ctx.contentScaleOptions()),['80%','90%','100%','110%','120%','130%','140%']);
  for(const n of [80,90,100,110,120,130,140])assert.equal(ctx.contentScaleValue(String(n)),n);
  for(const n of [null,false,81,150,79,'080','0.8','80px','-80','',{},' 80'])assert.equal(ctx.contentScaleValue(n),100);
  assert.equal(ctx.contentScaleRules('player',100),'');
  for(const id of ['torrents','episodes'])assert.equal(ctx.contentScaleRules(id,'bad'),ctx.contentScaleRules(id,100));
  assert.equal(ctx.contentScaleRules('foreign',140),'');
});
test('rules scale real native em containers independently, preserve the native media breakpoints and never target the video',()=>{
  const {ctx}=setup();
  for(const n of [80,90,100,110,120,130,140]){
    const p=ctx.contentScaleRules('player',n),t=ctx.contentScaleRules('torrents',n),e=ctx.contentScaleRules('episodes',n);
    if(n===100)assert.equal(p,'');else{
      assert.ok(p.includes('body.glass .player.tvd-native-player .player-panel'));assert.ok(p.includes('orientation:portrait'));
      assert.ok(p.includes('font-size:'+Math.round(1.7*n*100)/10000+'vh !important;'));
    }
    assert.ok(t.includes('body.glass .torrent-list{font-size:'+Math.round(1.55*n*.8*100)/10000+'vh'));
    assert.ok(t.includes('max-height:900px'));assert.ok(e.includes('body.glass .torrent-files{'));
    for(const k of [t,e]){
      const f=n*.8/100;
      assert.ok(k.includes('font-size:clamp('+(Math.round(14*f*1e4)/1e4)+'px,min('+(Math.round(1.55*f*1e4)/1e4)+'vh,'+(Math.round(1.35*f*1e4)/1e4)+'vw),'+(Math.round(22*f*1e4)/1e4)+'px) !important;'));
      assert.ok(k.includes('font-size:'+(Math.round(14*f*1e4)/1e4)+'px !important;')); // legacy small-height
      assert.ok(k.includes('font-size:'+(Math.round(22*f*1e4)/1e4)+'px !important;')); // legacy large-height
    }
    assert.doesNotMatch(t,/torrent-files|player|explorer/);assert.doesNotMatch(e,/torrent-list|player|explorer/);
    assert.doesNotMatch(p+t+e,/\.player\s*\{|\bvideo\s*\{|torrent-item\s*\{|[{};](?:zoom|transform):|var\(--/);
  }
});
test('a single style is reused, unchanged settings do not rewrite it; disable/reset remove all overrides without clearing preferences',()=>{
  const {ctx,store,getNode,writes}=setup(),sync=ctx.syncContentScales;
  sync(true);const first=getNode(), defaultCss=first.textContent;
  assert.ok(defaultCss.includes('torrent-list'));assert.ok(defaultCss.includes('torrent-files'));assert.ok(!defaultCss.includes('player-panel'));assert.equal(writes(),1);
  sync(true);assert.equal(writes(),1);
  store.p_player='80';sync(true);assert.equal(getNode(),first);assert.ok(first.textContent.includes('player-panel'));assert.equal(writes(),2);
  store.p_episodes='140';sync(true);assert.equal(getNode(),first);assert.ok(first.textContent.includes('torrent-files'));assert.ok(first.textContent.includes('torrent-list'));
  store.p_player='100';sync(true);assert.ok(!getNode().textContent.includes('player-panel'));
  sync(false);assert.equal(getNode(),null);assert.equal(store.p_episodes,'140');
  sync(true);assert.ok(getNode());store.p_episodes='100';sync(true);assert.equal(getNode().textContent,defaultCss);
  assert.deepEqual(store,{p_player:'100',p_episodes:'100'});
});
test('live resizing only repositions a selected visible row that the scale actually displaces, using Lampa Scroll, never firing input',()=>{
  const {ctx}=setup();let name='content',rect={top:100,bottom:120,height:20},updates=0;
  const pane={getBoundingClientRect:()=>({top:60,bottom:310}),Scroll:{update:(n,c)=>{assert.equal(n,row);assert.equal(c,true);updates++;}}};
  const row={closest:()=>pane,getBoundingClientRect:()=>rect};
  ctx.Lampa.Controller={enabled:()=>({name})};ctx.window={innerHeight:500};
  ctx.document.querySelector=s=>{assert.equal(s,name==='modal'?'.modal .torrent-files .selector.focus':'.activity--active .torrent-list .selector.focus');return row;};
  assert.equal(ctx.contentScaleAnchor('player'),null);assert.equal(ctx.contentScaleAnchor('episodes'),null);
  const a=ctx.contentScaleAnchor('torrents');a();assert.equal(updates,0);
  rect={top:310,bottom:340,height:30};a();assert.equal(updates,1);
  assert.equal(ctx.contentScaleAnchor('torrents'),null);
  name='modal';rect={top:310,bottom:340,height:30};assert.equal(ctx.contentScaleAnchor('episodes'),null);
  rect={top:61,bottom:81,height:20};assert.equal(typeof ctx.contentScaleAnchor('episodes'),'function');
});

const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','..','lampa-tv-os-glass.js'),'utf8');
const code=src.slice(src.indexOf('    function glassConnected('),src.indexOf('    var glassLayoutSupport'))+'function glassModernLayout(){return !legacyLayout;}'+src.slice(src.indexOf('    function homeCarousel('),src.indexOf('    function homePosterProgressEnabled('));
function fixture(mode='min',columns=7,nativeTV=true,legacyLayout=false){
  let width=240,current,clock=10000,calls=[],destroyed=0,max=0,maxFlight=0,flight=0,timers=[],labels=[],focusCalls=0,visibleCalls=0;
  const map={Items:{},More:{onVisible(){},onScroll(){}}},pool=new Map();
  const doc={createElement(){const n={textContent:'',setAttribute(){},remove(){n.removed=true;}};labels.push(n);return n;}};
  const api={Platform:{screen:()=>nativeTV},Storage:{get:()=> 'max'},Maker:{map:()=>map},Layer:{visible(){visibleCalls++;}},Controller:{own:l=>l===current,collectionSet(){},collectionFocus(el){focusCalls++;let l=el.l,i=el.it;l.last=el;l.active=l.items.indexOf(i);assert.ok(l.active>=0);l.emit('active',i);}}};
  const feed=l=>l.noFeed?null:{startPage:2,load(n,ok,no){let t={n,l,ok(batch){flight--;ok(batch);},no(){flight--;no();},cancel(){t.cancelled=true;}};calls.push(t);maxFlight=Math.max(maxFlight,++flight);return t.cancel;}};
  const rail=new Function('legacyLayout','Lampa','window','document','homeMetrics','homeRowFeed','logoTypeOf','Navigator','Date','setTimeout','clearTimeout','getPerfMode','graphicsKey',code+'return homeCarousel;')(
    legacyLayout,api,{innerWidth:1920,innerHeight:1080},doc,()=>({count:columns,width,gap:1}),feed,c=>c.media_type||'movie',{remove(){}},{now:()=>clock},fn=>{timers.push(fn);return fn;},()=>{},()=>mode,id=>id)({source:'cub',component:'main'},l=>l===current);
  const card=(id,type='movie')=>({id,source:'cub',media_type:type,title:'Item '+id});
  function line(name,n=12,noFeed=false){
    const body={rectReads:0,getBoundingClientRect(){this.rectReads++;return {};},insertBefore(){},classList:new Set(),style:{priorities:{},getPropertyValue(k){return this[k]||''},getPropertyPriority(k){return this.priorities[k]||''},setProperty(k,v,p){this[k]=String(v);this.priorities[k]=p||''},removeProperty(k){delete this[k];delete this.priorities[k]}}};
    body.classList.remove=body.classList.delete;const viewport={scrollLeft:0};const l={noFeed,name,more:null,data:{source:'cub',results:Array.from({length:n},(_,i)=>card(i+1)),total_pages:noFeed?1:99},items:[],components:[map.Items,map.More],params:{items:{}},view:8,active:0,
      html:{isConnected:true,querySelector(q){return q==='.items-line__head'?{appendChild(){}}:null;}},
      use(m){this.components.push(m);},unuse(m){this.components=this.components.filter(x=>x!==m);},has(m){return this.components.includes(m);},scroll:{shifts:0,position:0,shift(n){this.shifts++;this.lastShift=n;if(nativeTV)this.position+=n;else viewport.scrollLeft+=n;},immediate(){},body(){return body;},render(){return viewport;},vieport(){return {position:nativeTV?-this.position:viewport.scrollLeft,content:columns*(width+1)};}},
      emit(t,x){if(t==='createAndAppend'){const it={data:x,destroy(){destroyed++;},render(){return el;}};const el={l,it,getBoundingClientRect:()=>({left:l.items.indexOf(it)*241})};l.items.push(it);max=Math.max(max,l.items.length);}
        else for(const mod of this.components){let f=mod['on'+t.charAt(0).toUpperCase()+t.slice(1)];if(f)f.call(this,x,x?.data);}}
    };l.data.results.slice(0,8).forEach(c=>l.emit('createAndAppend',c));rail.attach(l);l.control={left(){pool.set('left',1);},right(){}};l.emit('controller',l.control);return l;
  }
  function select(l){if(current!==l){if(current)rail.leave(current,true);current=l;}return l;}
  function step(l,n=1,dir='right',ms=75){for(let i=0;i<n;i++){clock+=ms;l.control[dir]();}}
  return {line,select,step,card,rail,resizeWidth:v=>{width=v;rail.resize()},setMode:v=>{mode=v;rail.resize();},calls,labels,timers,stat:()=>({max,maxFlight,destroyed,focusCalls,visibleCalls}),at:l=>l.items[l.active]?.data?.id,
    batch:(page,cards,more=true)=>({cards,more,nextPage:page+1,page}),time:n=>clock+=n};
}
test('cinema rail streams forward, deduplicates by type/source/id and restores the same sequence backward without new requests',()=>{
  const f=fixture(),l=f.select(f.line('main'));let handled=0;const forward=[];
  for(let i=0;i<140;i++){
    f.step(l);const id=f.at(l);if(id!==forward.at(-1))forward.push(id);
    if(f.calls.length>handled){const p=f.calls[handled++],end=12*p.n;p.ok(f.batch(p.n,Array.from({length:13},(_,j)=>f.card(end-12+j)),p.n<10));}
  }
  assert.deepEqual(f.calls.map(x=>x.n),[2,3,4,5,6,7,8,9,10]);assert.equal(f.at(l),120);
  assert.deepEqual(forward,Array.from({length:119},(_,i)=>i+2));
  assert.ok(l.items.length<=13);assert.ok(f.stat().max<=13);assert.ok(f.stat().destroyed>=100);assert.equal(f.stat().maxFlight,1);
  f.step(l,135,'left');assert.equal(f.at(l),1);assert.equal(f.calls.length,9);assert.equal(l.data.results.length,12);
  f.rail.destroy();assert.ok(l.has(l.components[0]));assert.ok(l.items.length<=12);
});
test('a stale response cannot move focus or insert data after a row switch; single pending request starts for the current row',()=>{
  const f=fixture(),a=f.select(f.line('a')),b=f.line('b');f.step(a,15);assert.equal(f.calls.length,1);
  f.select(b);assert.equal(a.items.length,7);f.step(b,15);assert.equal(f.calls.length,1);assert.equal(f.at(b),12);
  f.calls[0].ok(f.batch(2,[f.card(888)],false));assert.equal(f.calls.length,2);assert.equal(f.calls[1].l,b);
  f.calls[1].ok(f.batch(2,[f.card(13)],false));assert.equal(f.at(b),13);
  f.select(a);f.step(a);assert.equal(f.calls.length,3);assert.equal(f.calls[2].n,2);assert.notEqual(f.at(a),888);
  f.rail.destroy();assert.equal(f.calls[2].cancelled,true);
});
test('failed or duplicate pages do not spin: only a fresh Right can retry; empty terminal response leaves the last real card',()=>{
  const f=fixture(),l=f.select(f.line('f'));f.step(l,20);f.calls[0].no();
  f.step(l,30);assert.equal(f.calls.length,1);assert.ok(f.labels.some(n=>n.textContent.includes('повторить')));
  f.time(1600);f.step(l);assert.equal(f.calls.length,2);f.calls[1].ok(f.batch(2,[f.card(1),f.card(12)],true));
  f.step(l,10);assert.equal(f.calls.length,2);f.time(500);f.step(l);assert.equal(f.calls[2].n,3);
  f.calls[2].ok(f.batch(3,[],false));f.step(l,20);assert.equal(f.at(l),12);assert.equal(f.calls.length,3);
  const local=f.select(f.line('history',19,true));f.step(local,30);assert.equal(f.at(local),19);assert.equal(f.calls.length,3);
  f.rail.destroy();
});

test('thousands of catalogue entries do not grow the live Card window; movie and TV with the same ID remain distinct',()=>{
  const f=fixture(),l=f.select(f.line('long'));let used=0;
  for(let i=0;i<3200;i++){f.step(l);if(f.calls.length>used){const p=f.calls[used++],start=12*(p.n-1);const page=Array.from({length:12},(_,j)=>f.card(start+1+j));if(p.n===2)page.unshift(f.card(12,'tv'));p.ok(f.batch(p.n,page,p.n<250));}}
  assert.equal(used,249);assert.equal(f.at(l),3000);assert.ok(l.items.length<=13);assert.equal(f.stat().maxFlight,1);
  let movies=0,tvs=0;for(let i=0;i<3100;i++){const c=l.items[l.active].data;if(c.id===12){if(c.media_type==='tv')tvs++;else movies++;}f.step(l,1,'left');}
  assert.equal(f.at(l),1);assert.equal(tvs,1);assert.equal(movies,1);assert.equal(f.calls.length,249);assert.ok(l.items.length<=13);f.rail.destroy();
});

test('three profile budgets, hot shrink, one viewport on inactive rows and exceptionally wide real viewports',()=>{
  for(const [profile,visible,budget] of [['min',7,13],['common',7,20],['max',7,25],['custom',7,25],['min',18,18]]){
    const f=fixture(profile,visible),l=f.select(f.line('long',140,true));f.step(l,100);
    assert.equal(f.at(l),101);assert.equal(l.items.length,budget);assert.ok(f.stat().max<=budget);
    const ref=l.items[l.active];f.setMode('min');assert.equal(l.items.length,Math.max(13,visible));assert.equal(l.items[l.active],ref);
    f.select(f.line('other'));assert.equal(l.items.length,visible);assert.equal(l.items[l.active],ref);
    f.select(l);f.step(l);assert.equal(f.at(l),102);f.step(l,101,'left');assert.equal(f.at(l),1);
  }
});

test('virtual window preserves native layout coordinates in both directions without snapping an in-flight transition',()=>{
  const f=fixture(),l=f.select(f.line('long',160,true)),track=l.scroll.body(true);
  function check(){const start=Number(track.style['--glass-rail-base']||0);
    l.items.forEach((card,i)=>assert.equal(start+i,card.data.id-1,'retained poster must keep its logical slot'));
    assert.equal(l.scroll.shifts,0,'native shift disables transitions, even for an already animating next card');}
  for(let i=0;i<130;i++){f.step(l);check();}
  const selected=l.items[l.active];f.select(f.line('other'));check();assert.equal(l.items[l.active],selected);
  f.select(l);for(let i=0;i<120;i++){f.step(l,1,'left');check();}
  f.rail.destroy();assert.ok(!track.classList.has('glass-rail-window'));assert.equal(track.style['--glass-rail-base'],undefined);
  assert.match(src,/\.glass-rail-window::before[^\n]*flex:0 0 calc\([^\n]*--glass-rail-base[^\n]*--poster-w[^\n]*--poster-space/);
});

test('free native scrolling and raw touch never pan into a long virtual prefix; discrete navigation resumes after touch',()=>{
  const f=fixture(),l=f.select(f.line('long',280,true)),style=l.scroll.body(true).style;
  f.step(l,180);const base=Number(style['--glass-rail-base']);assert.ok(base*241>30000);
  f.rail.pan(l,true);assert.equal(Number(style['--glass-rail-base']),0);assert.equal(l.scroll.lastShift,-base*241);assert.ok(l.scroll.body(true).classList.has('glass-rail-panning'));
  f.rail.pan(l,true);assert.equal(l.scroll.shifts,1);
  f.rail.pan(l,false);assert.equal(Number(style['--glass-rail-base']),base);assert.equal(l.scroll.lastShift,base*241);assert.ok(!l.scroll.body(true).classList.has('glass-rail-panning'));
  f.step(l,20);assert.equal(l.scroll.shifts,2);assert.equal(f.at(l),201);f.rail.destroy();
  const g=fixture('min',7,false),m=g.select(g.line('native',280,true));
  g.step(m,200);assert.equal(g.at(m),201);assert.ok(m.scroll.shifts>0);assert.ok(!m.scroll.body(true).style['--glass-rail-base']);
  g.step(m,200,'left');assert.equal(g.at(m),1);g.rail.destroy();
});

test('legacy virtual prefix equals the logical offset throughout deep navigation, and teardown respects other styles',()=>{
  for(const late of [false,true]){
    const f=fixture('min',7,true,true),l=f.select(f.line('long',160,true)),style=l.scroll.body(true).style;
    style.setProperty('padding-left','3px','');
    for(let i=0;i<110;i++){
      f.step(l);const id=l.items[0].data.id;assert.equal(f.at(l),i+2);
      if(id>1){assert.equal(style.getPropertyValue('padding-left'),(id-1)*241+'px');assert.equal(style.getPropertyPriority('padding-left'),'important');}
      assert.equal(l.scroll.shifts,0);
    }
    const selected=l.last;f.rail.pan(l,true);assert.equal(style.getPropertyValue('padding-left'),'0px');f.rail.pan(l,false);
    assert.equal(l.last,selected);assert.equal(style.getPropertyValue('padding-left'),(l.items[0].data.id-1)*241+'px');
    if(late)style.setProperty('padding-left','41px','important');
    f.rail.destroy();assert.equal(style.getPropertyValue('padding-left'),late?'41px':'3px');assert.equal(style.getPropertyPriority('padding-left'),late?'important':'');
  }
});
test('only a changed card stride recenters the already-selected native card during a deep resize',()=>{
  for(const legacy of [false,true]){
    const f=fixture('min',7,true,legacy),l=f.select(f.line('long',160,true));const calls=[];l.scroll.immediate=(el,center)=>calls.push([el,center]);
    f.step(l,110);const anchor=l.last,id=f.at(l);assert.equal(id,111);assert.equal(calls.length,0);
    f.resizeWidth(240);assert.equal(calls.length,0);f.resizeWidth(151);assert.deepEqual(calls,[[anchor,true]]);assert.equal(l.last,anchor);assert.equal(f.at(l),111);
    if(legacy)assert.equal(l.scroll.body(true).style.getPropertyValue('padding-left'),(l.items[0].data.id-1)*152+'px');
    f.resizeWidth(151);assert.equal(calls.length,1);f.step(l,105,'left');assert.equal(f.at(l),6);
  }
});

test('native touch scroll and inertia progress from physical viewport without selecting posters; moving right and left keeps a bounded continuous window',()=>{
  for(const [profile,budget] of [['min',13],['common',20],['max',25]]){
    const f=fixture(profile,7,false), l=f.select(f.line('native',12)), stride=241;
    let handled=0,logical=0;
    f.rail.pan(l,true);
    const first=l.items[0];
    function move(delta){
      const scroll=l.scroll.render(true),base=l.items[0].data.id-1;
      const p=Math.max(0,Math.min((l.items.length-7)*stride,scroll.scrollLeft+delta));
      scroll.scrollLeft=p;
      l.emit('scroll',p);
      assert.equal((l.items[0].data.id-1)*stride+scroll.scrollLeft,base*stride+p,'visible survivor must keep its physical position');
      l.emit('scroll',scroll.scrollLeft); // native compensating event must not grow another batch
      l.items.forEach((card,i)=>assert.equal(card.data.id,l.items[0].data.id+i));
      assert.ok(l.items.length<=budget);
      if(f.calls.length>handled){
        const ticket=f.calls[handled++],start=(ticket.n-1)*12;
        ticket.ok(f.batch(ticket.n,Array.from({length:12},(_,i)=>f.card(start+i+1)),ticket.n<8));
      }
      return (l.items[0].data.id-1)*stride+scroll.scrollLeft;
    }
    move(stride);assert.equal(l.items[l.active],first);
    f.rail.pan(l,false); // native touchend/cancel; subsequent scroll is inertia
    for(let i=0;i<120;i++){let p=move(stride);assert.ok(p>=logical);logical=p;}
    assert.ok(logical>=80*stride);assert.equal(handled,7);assert.equal(f.stat().focusCalls,0);assert.ok(f.stat().max<=budget);
    f.rail.pan(l,true);
    for(let i=0;i<120;i++){let p=move(-stride);assert.ok(p<=logical);logical=p;}
    assert.equal(logical,0);assert.equal(l.items[0].data.id,1);assert.equal(f.calls.length,7);assert.equal(f.stat().focusCalls,0);
    f.rail.pan(l,false);
    f.step(l);assert.equal(f.stat().focusCalls,1);assert.ok(l.last);
    f.select(f.line('other'));assert.equal(l.items.length,7);
    f.rail.destroy();
  }
});
test('native touch at the clamped end requests once per movement; delayed, failed or stale replies never focus or chain',()=>{
  const f=fixture('min',7,false),l=f.select(f.line('a',8)),other=f.line('b',8);
  f.rail.pan(l,true);
  f.rail.panMove(l,1);assert.equal(f.calls.length,1);
  for(let i=0;i<30;i++){f.rail.panMove(l,1);l.emit('scroll',0);}
  assert.equal(f.calls.length,1);
  const old=l.items.slice();f.select(other);
  f.calls[0].ok(f.batch(2,[f.card(888)],true));assert.ok(l.items.every(x=>old.includes(x)));
  f.rail.pan(other,true);f.rail.panMove(other,1);assert.equal(f.calls.length,2);
  f.calls[1].no();for(let i=0;i<30;i++)other.emit('scroll',0);
  assert.equal(f.calls.length,2);assert.equal(f.stat().focusCalls,0);
  f.rail.pan(other,false);f.rail.pan(other,true);f.rail.panMove(other,1);
  assert.equal(f.calls.length,2,'a fresh but too-early gesture must not retry');
  f.time(1500);other.emit('scroll',0);assert.equal(f.calls.length,2,'idle/compensation must not retry');
  f.rail.pan(other,false);f.rail.pan(other,true);f.rail.panMove(other,1);
  assert.equal(f.calls.length,3,'a fresh swipe at a clamped end must retry without a tap');
  assert.equal(f.calls[2].n,2);f.calls[2].ok(f.batch(2,[],false));
  f.rail.panMove(other,1);assert.equal(f.calls.length,3);assert.equal(f.stat().focusCalls,0);
  f.rail.destroy();
});
test('TV transform touchmove follows viewport even without onScroll, and preserves legacy virtual padding when the pan ends',()=>{
  const f=fixture('min',7,true,true),l=f.select(f.line('tv',60,true)),stride=241,style=l.scroll.body(true).style;
  f.rail.pan(l,true);
  for(let i=0;i<80;i++){
    const p=Math.min((l.items.length-7)*stride,l.scroll.position+stride);
    l.scroll.position=p;
    f.rail.panMove(l,1);
  }
  assert.ok(l.items[0].data.id>=45);assert.ok(l.items.length<=13);
  const id=l.items[0].data.id,p=l.scroll.position;
  f.rail.pan(l,false);
  assert.equal(style.getPropertyValue('padding-left'),(id-1)*stride+'px');assert.equal(l.scroll.position,p+(id-1)*stride);
  f.rail.pan(l,true);
  for(let i=0;i<80;i++){l.scroll.position=Math.max(0,l.scroll.position-stride);f.rail.panMove(l,-1);}
  assert.equal(l.items[0].data.id,1);assert.equal(l.scroll.position,0);assert.equal(f.stat().focusCalls,0);
  f.rail.pan(l,false);f.rail.destroy();
});

test('rail touch observers are passive without changing capture or leaking a probe in older WebViews',()=>{
  const text=require('fs').readFileSync(require('path').join(__dirname,'../../lampa-tv-os-glass.js'),'utf8');
  const code=text.slice(text.indexOf('    var railTouchOptions;'),text.indexOf('    function mountHome('));
  for (const support of [true,false]){
    let bound=null,n=0;
    const host={addEventListener(k,f,o){bound=[k,f,support?!!o.capture:!!o];if(support)void o.passive;n++;},removeEventListener(k,f,o){assert.deepEqual([k,f,support?!!o.capture:!!o],bound);bound=null;}};
    const get=Function(code+'return passiveRailEvents;')();
    assert.deepEqual(get(host),support?{capture:false,passive:true}:false);get(host);assert.equal(n,1);assert.equal(bound,null);
  }
});

test('deep resize commits no-transition geometry once only on TV; no forced layout from the arrow path',()=>{
  for(const tv of [true,false]){
    const f=fixture('min',7,tv),l=f.select(f.line('history',140,true)),track=l.scroll.body(true);
    f.step(l,110);assert.equal(f.at(l),111);assert.equal(track.rectReads,0);
    f.resizeWidth(151);assert.equal(track.rectReads,tv?1:0);f.resizeWidth(151);assert.equal(track.rectReads,tv?1:0);
    f.step(l,80,'left');assert.equal(track.rectReads,tv?1:0);assert.equal(f.at(l),31);
    f.rail.destroy();
  }
});

test('a queued explicit swipe retry survives a stale flight on another row; no focus or double request',()=>{
  const f=fixture('min',7,false),a=f.select(f.line('a',8)),b=f.line('b',8);
  f.rail.pan(a,true);f.rail.panMove(a,1);f.calls[0].no();f.rail.pan(a,false);
  f.select(b);f.rail.pan(b,true);f.rail.panMove(b,1);f.rail.pan(b,false);
  f.time(2000);f.select(a);f.rail.pan(a,true);f.rail.panMove(a,1);
  assert.deepEqual(f.calls.map(x=>x.l.name),['a','b']);
  f.calls[1].ok(f.batch(2,[],false));
  assert.deepEqual(f.calls.map(x=>[x.l.name,x.n]),[['a',2],['b',2],['a',2]]);
  f.calls[2].ok(f.batch(2,[f.card(9)],false));assert.equal(f.stat().focusCalls,0);assert.equal(f.stat().maxFlight,1);
  assert.ok(f.labels.every(x=>x.removed));f.rail.destroy();
});
test('a 19-second CUB success at the focused native edge is accepted once; the wait never issues a second request',()=>{
  for(const legacy of [false,true]){
    const f=fixture('min',7,true,legacy),l=f.select(f.line('family'));f.step(l,15);
    const ticket=f.calls[0];f.time(18000);f.timers[0]();
    assert.match(f.labels.at(-1).textContent,/ещё загружает/);f.step(l,3);assert.equal(ticket.cancelled,undefined);assert.equal(f.calls.length,1);
    f.time(1500);ticket.ok(f.batch(2,[f.card(13)],false));assert.equal(f.at(l),13);assert.ok(f.labels.at(-1).removed);
    f.step(l,12,'left');assert.equal(f.at(l),1);assert.equal(f.calls.length,1);f.rail.destroy();
  }
});
test('abandoned slow CUB replies never block other rows, append stale cards or double-complete',()=>{
  const f=fixture(),a=f.select(f.line('a')),b=f.line('b');
  f.step(a,15);f.timers[0]();f.select(b);assert.ok(f.calls[0].cancelled);
  f.step(b,15);assert.equal(f.calls.length,2);f.calls[0].ok(f.batch(2,[f.card(888)],false));
  assert.equal(f.at(b),12);f.calls[1].ok(f.batch(2,[f.card(13)],false));assert.equal(f.at(b),13);f.rail.destroy();
});
test('silently lost native callbacks still time out; a held key never retries and separate attempts remain visible',()=>{
  const f=fixture(),l=f.select(f.line('family'));
  let marker;l.html.ownerDocument={documentElement:{setAttribute(k,v){assert.equal(k,'data-glass-rail-failure');marker=v;}}};
  f.step(l,15);f.timers[0]();f.timers[1]();assert.equal(marker,'cub:2:wait:1');assert.ok(f.calls[0].cancelled);
  f.step(l,50);assert.equal(f.calls.length,1);f.time(1600);f.step(l);assert.equal(f.calls.length,2);
  f.calls[1].no();assert.equal(marker,'cub:2:unknown:2');assert.match(f.labels.at(-1).textContent,/стр\. 2 · попытка 2/);f.rail.destroy();
});

function railGestures(free){
  const block=src.slice(src.indexOf('      var panLine=null'),src.indexOf('      function wheel(e){',src.indexOf('      var panLine=null')));
  const moves=[],rows=[],pans=[],line={scroll:{render:()=>({contains:target=>target==='poster'})}},rail={pan(l,on){assert.equal(l,line);pans.push(on);return free;},panMove(l,dir,pixels){assert.equal(l,line);moves.push([dir,pixels]);}};
  const hooks=Function('picked','rail','move','var touch,live=true,paused=false;'+block+'return {startTouch,moveTouch,endTouch,stopPan};')(line,rail,n=>rows.push(n));
  const pt=(x,y,id=19)=>({clientX:x,clientY:y,identifier:id});
  function event(type,points=[],changed=points,{target='poster',cancelable=true}={}){
    let prevented=0;hooks[type]({target,touches:points,changedTouches:changed,cancelable,preventDefault(){assert.ok(cancelable);prevented++;}});return prevented;
  }
  return {moves,rows,pans,pt,event,cancel:hooks.stopPan};
}
test('direct tablet swipe follows signed finger deltas once, changes direction immediately, and cannot move after release',()=>{
  const f=railGestures(true),p=f.pt,e=f.event;
  assert.equal(e('startTouch',[p(300,100)]),0);assert.equal(e('moveTouch',[p(296,98)]),0);
  assert.equal(e('moveTouch',[p(272,100)]),1);assert.equal(e('moveTouch',[p(113,102)]),1);
  assert.equal(e('moveTouch',[p(143,102)]),1);assert.equal(e('endTouch',[],[p(143,102)]),0);
  assert.deepEqual(f.moves,[[1,28],[1,159],[-1,-30]]);const total=f.moves.length;
  assert.equal(e('moveTouch',[p(95,102)]),0);assert.equal(f.moves.length,total);assert.deepEqual(f.rows,[]);assert.deepEqual(f.pans,[true,false]);
});
test('small tap, vertical row change, pinch and cancellation never cause horizontal movement or stray navigation',()=>{
  const f=railGestures(true),p=f.pt,e=f.event;
  e('startTouch',[p(200,100)]);assert.equal(e('moveTouch',[p(198,100)]),0);e('endTouch',[],[p(198,100)]);
  e('startTouch',[p(200,180)]);assert.equal(e('moveTouch',[p(201,140)]),0);
  e('moveTouch',[p(200,50)]);e('endTouch',[],[p(200,50)]);
  e('startTouch',[p(280,180)]);e('startTouch',[p(280,180),p(420,198,20)]);e('moveTouch',[p(120,180),p(430,198,20)]);e('endTouch',[p(430,198,20)],[p(120,180)]);e('endTouch',[],[p(430,198,20)]);
  e('startTouch',[p(300,100)]);assert.equal(e('moveTouch',[p(110,100,20)]),0);f.cancel();e('endTouch',[],[p(299,40)]);
  assert.deepEqual(f.moves,[]);assert.deepEqual(f.rows,[1]);
});
test('unmanaged viewport and TV keep their own scroll; only cancelable horizontal movement on a free rail is claimed',()=>{
  const tv=railGestures(false),p=tv.pt;
  tv.event('startTouch',[p(300,200)]);assert.equal(tv.event('moveTouch',[p(240,202)]),0);tv.event('endTouch',[],[p(240,202)]);assert.deepEqual(tv.moves,[[1,undefined]]);
  const f=railGestures(true);f.event('startTouch',[p(300,200)],[],{target:'elsewhere'});assert.equal(f.event('moveTouch',[p(100,200)]),0);
  f.event('startTouch',[p(300,200)]);assert.equal(f.event('moveTouch',[p(240,200)],[],{cancelable:false}),0);assert.deepEqual(f.moves,[]);
});
test('a touched poster does not pre-shift the free rail; closing the gesture preserves normal arrow navigation',()=>{
  const f=fixture('min',7,false),l=f.select(f.line('main',60,true)),vp=l.scroll.render(true);
  assert.equal(f.rail.pan(l,true),true);l.active=6;l.emit('active',l.items[6]);assert.equal(l.items.length,8);assert.equal(l.scroll.shifts,0);
  f.rail.panMove(l,1,112);assert.equal(vp.scrollLeft,112);l.emit('scroll',112);f.rail.pan(l,false);
  const pos=vp.scrollLeft;for(let i=0;i<5;i++)l.emit('scroll',pos);assert.equal(vp.scrollLeft,pos);assert.equal(f.stat().focusCalls,0);
  f.step(l);assert.equal(f.stat().focusCalls,1);assert.equal(f.at(l),8);
});

const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','lampa-tv-os-glass.js'),'utf8');
const code=src.slice(src.indexOf('    function glassConnected('),src.indexOf('    var glassLayoutSupport'))+'function glassModernLayout(){return !legacyLayout;}'+src.slice(src.indexOf('    function homeCarousel('),src.indexOf('    function homePosterProgressEnabled('));
function fixture(mode='min',columns=7,nativeTV=true,legacyLayout=false){
  let width=240,current,clock=10000,calls=[],destroyed=0,max=0,maxFlight=0,flight=0,timers=[],labels=[];
  const map={Items:{},More:{onVisible(){},onScroll(){}}},pool=new Map();
  const doc={createElement(){const n={textContent:'',setAttribute(){},remove(){n.removed=true;}};labels.push(n);return n;}};
  const api={Platform:{screen:()=>nativeTV},Storage:{get:()=> 'max'},Maker:{map:()=>map},Layer:{visible(){}},Controller:{own:l=>l===current,collectionSet(){},collectionFocus(el){let l=el.l,i=el.it;l.last=el;l.active=l.items.indexOf(i);assert.ok(l.active>=0);l.emit('active',i);}}};
  const feed=l=>l.noFeed?null:{startPage:2,load(n,ok,no){let t={n,l,ok(batch){flight--;ok(batch);},no(){flight--;no();},cancel(){t.cancelled=true;}};calls.push(t);maxFlight=Math.max(maxFlight,++flight);return t.cancel;}};
  const rail=new Function('legacyLayout','Lampa','window','document','homeMetrics','homeRowFeed','logoTypeOf','Navigator','Date','setTimeout','clearTimeout','getPerfMode','graphicsKey',code+'return homeCarousel;')(
    legacyLayout,api,{innerWidth:1920,innerHeight:1080},doc,()=>({count:columns,width,gap:1}),feed,c=>c.media_type||'movie',{remove(){}},{now:()=>clock},fn=>{timers.push(fn);return fn;},()=>{},()=>mode,id=>id)({source:'cub',component:'main'},l=>l===current);
  const card=(id,type='movie')=>({id,source:'cub',media_type:type,title:'Item '+id});
  function line(name,n=12,noFeed=false){
    const body={insertBefore(){},classList:new Set(),style:{priorities:{},getPropertyValue(k){return this[k]||''},getPropertyPriority(k){return this.priorities[k]||''},setProperty(k,v,p){this[k]=String(v);this.priorities[k]=p||''},removeProperty(k){delete this[k];delete this.priorities[k]}}};
    body.classList.remove=body.classList.delete;const l={noFeed,name,more:null,data:{source:'cub',results:Array.from({length:n},(_,i)=>card(i+1)),total_pages:noFeed?1:99},items:[],components:[map.Items,map.More],params:{items:{}},view:8,active:0,
      html:{isConnected:true,querySelector(q){return q==='.items-line__head'?{appendChild(){}}:null;}},
      use(m){this.components.push(m);},unuse(m){this.components=this.components.filter(x=>x!==m);},has(m){return this.components.includes(m);},scroll:{shifts:0,shift(n){this.shifts++;this.lastShift=n;},immediate(){},body(){return body;},render(){return {};}},
      emit(t,x){if(t==='createAndAppend'){const it={data:x,destroy(){destroyed++;},render(){return el;}};const el={l,it,getBoundingClientRect:()=>({left:l.items.indexOf(it)*241})};l.items.push(it);max=Math.max(max,l.items.length);}
        else for(const mod of this.components){let f=mod['on'+t.charAt(0).toUpperCase()+t.slice(1)];if(f)f.call(this,x,x?.data);}}
    };l.data.results.slice(0,8).forEach(c=>l.emit('createAndAppend',c));rail.attach(l);l.control={left(){pool.set('left',1);},right(){}};l.emit('controller',l.control);return l;
  }
  function select(l){if(current!==l){if(current)rail.leave(current,true);current=l;}return l;}
  function step(l,n=1,dir='right',ms=75){for(let i=0;i<n;i++){clock+=ms;l.control[dir]();}}
  return {line,select,step,card,rail,resizeWidth:v=>{width=v;rail.resize()},setMode:v=>{mode=v;rail.resize();},calls,labels,timers,stat:()=>({max,maxFlight,destroyed}),at:l=>l.items[l.active]?.data?.id,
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

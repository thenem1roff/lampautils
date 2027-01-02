const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const script=fs.readFileSync(__dirname+'/home-paging.js','utf8');
const card=(id,type='movie',source='tmdb')=>({id,media_type:type,source,title:'Movie '+id});
const row=(url='movie/popular',source='tmdb')=>({url,source,page:1,total_pages:4,results:Array.from({length:20},(_,i)=>card(i+1,'movie',source))});
function pure(){
 const box=vm.createContext({});vm.runInContext(script,box);return box;
}
const main={component:'main'};
test('native page plan preserves precise API provider, filters and page type',()=>{
 const b=pure(),p=b.tvosHomePagePlan({...row('discover/tv?with_keywords=88'),keywords:13,genres:'16',query:'A',filter:{vote:7},companies:4},{component:'category',genres:'18'});
 assert.equal(p.params.source,'tmdb');assert.equal(p.params.url,'discover/tv?with_keywords=88');assert.equal(p.params.genres,'18');assert.equal(p.params.keywords,13);
 assert.equal(p.params.filter.vote,7);assert.equal(p.first,1);assert.equal(p.last,4);
 for(const u of ['movie/popular','movie/upcoming','trending/tv/week','discover/movie?with_genres=14'])assert.ok(b.tvosHomePagePlan(row(u),main));
 for(const u of ['?sort=now_playing','?sort=latest&genre=80','top/fire/movie','top/hundred/tv','collections/17'])assert.ok(b.tvosHomePagePlan(row(u,'cub'),main));
 for(const u of ['https://x/movie/popular','search/movie','movie/5/credits','person/popular','movie/popular?page=1'])assert.equal(b.tvosHomePagePlan(row(u),main),null);
 assert.equal(b.tvosHomePagePlan({...row(),source:''},main),null);
 assert.equal(b.tvosHomePagePlan({...row(),total_pages:1},main),null);
 assert.equal(b.tvosHomePagePlan({...row(),results:[card(1,'person')]},main),null);
 assert.equal(b.tvosHomePagePlan({...row(),results:[{id:1,title:'T',source:'unknown'}]},main),null);
});
function stand(opt={}){
 let now=1000000,timers=[],tid=0,enabled,scope={},ls={},events={},requests=[],getRecs=[],profile={},activeLine=null,chosenCap=opt.cap||0,ctrl='items_line',toggles={},reloads=[];
 function elem(cls,parent){
  let x={parentNode:parent,children:[],classes:cls.split(' '),classList:{
    contains:c=>x.classes.includes(c),
    toggle(c,on){this.remove(c);if(on)x.classes.push(c);},
    remove:c=>{x.classes=x.classes.filter(name=>name!==c);}
  },scrollWidth:0,getBoundingClientRect:()=>({width:200,height:400,left:0,right:200,top:720,bottom:1120}),
    append(n){n.parentNode=this;this.children.push(n);},insertBefore(n,m){this.children=this.children.filter(x=>x!==n);this.children.splice(this.children.indexOf(m),0,n);n.parentNode=this;}};
  if(parent)parent.children.push(x);return x;
 }
 const body=elem('body tvd-theme'),shelf=elem('tvd-home-shelf',body);body.contains=el=>!!el;
 const activity={component:'main',source:'tmdb',activity:{component:{active:0,items:[]}}};let a=activity;
 const doc={body,addEventListener:(n,f)=>events[n]=f,removeEventListener:n=>delete events[n]};
 const win={innerWidth:1280,innerHeight:720,navigator:{hardwareConcurrency:8,deviceMemory:8},setTimeout(fn,delay){timers.push({id:++tid,fn,t:now+delay});return tid;},clearTimeout(i){timers=timers.filter(t=>t.id!==i);},requestAnimationFrame(fn){return this.setTimeout(fn,16);},cancelAnimationFrame(i){this.clearTimeout(i)}};
 const Lampa={Platform:{tv:()=>!!profile.physicalTV},Account:{Permit:profile},Controller:{listener:{follow:(n,f)=>toggles[n]=f,remove:n=>delete toggles[n]},enabled:()=>({name:ctrl,controller:{link:activeLine}}),own:line=>line===activeLine,collectionFocus(x){x.focused=true;}},Api:{list(p,ok,no){requests.push({p,ok,no});}},Recomends:{get(){return getRecs;}},Layer:{visible(){}},Listener:{follow:(n,f)=>ls[n]=f,remove:n=>delete ls[n]},Storage:{listener:{follow:(n,f)=>scope[n]=f,remove:n=>delete scope[n]}}};
 if(opt.rebuild)Lampa.Activity={all:()=>[a],replace(o){reloads.push(o);a.activity.component.items=[];delete a.activity.component.__tvdHomeLimitBuilt106;delete a.activity.component.__tvdHomePageBudget106;}};
 const box=vm.createContext({Date:{now:()=>now}});vm.runInContext(script,box);
 const mgr=box.createTVOSHomePaging({Lampa,doc,win,active:()=>a,isFeed:p=>p.component==='category',
    performance:{rowLimit:()=>chosenCap,keys:{profile:'prof',cap:'cap'}}});
 function line(data=row()){
  let html=elem('items-line',shelf),inside=elem('scroll',html),track=elem('scroll__body',inside);
  let near=false,oldScroll=()=>{},nativ={html,data,items:[],tv:false,active:0,last:null,
   scroll:{onScroll:oldScroll,vieport:()=>({position:near?Math.max(0,track.scrollWidth-1400):0,body:track.scrollWidth,content:1400}),body:()=>track,render:()=>inside},
   emit(name,c){assert.equal(name,'createAndAppend');let el=elem('card',track);this.items.push({html:el,data:c});track.scrollWidth=this.items.length*200;},
   edge(v){near=v;}, oldScroll};
  data.results.forEach(x=>nativ.emit('createAndAppend',x));
  let m=elem('card-more',track);nativ.more={html:m};nativ.items.push(nativ.more);
  activity.activity.component.items.push(nativ);return nativ;
 }
 function focus(line,edge=true){activeLine=line;line.edge(edge);activity.activity.component.active=activity.activity.component.items.indexOf(line);events['hover:focus']({type:'hover:focus',target:line.items[edge?line.items.length-2:0].html});}
 function step(ms){const n=now+ms;while(1){timers.sort((a,b)=>a.t-b.t);if(!timers.length||timers[0].t>n)break;const x=timers.shift();now=x.t;x.fn();}now=n;}
 return {mgr,win,body,profile,requests,reloads,line,focus,step,
  cap:v=>{chosenCap=v;if(scope.change)scope.change({name:'cap'});},
  toggle:(name,classes)=>{ctrl=name;body.classes=classes.split(' ');if(toggles.toggle)toggles.toggle({name});},
  scope:n=>scope.change({name:n}),events,ls,switch:a2=>{a=a2;ls.activity({type:'start'});},activity,recs:r=>getRecs=r};
}
const response=(n,start,count=20)=>({page:n,total_pages:5,results:Array.from({length:count},(_,i)=>card(start+i))});
test('native append in 3-card chunks: page2 then3, strict dedupe and same native More',()=>{
 const s=stand(),line=s.line(),initial=line.data,more=line.more,first=line.items[0].html;
 s.mgr.enable(true);s.focus(line,false);s.step(200);assert.equal(s.requests.length,0);
 s.focus(line);s.step(100);assert.equal(s.requests.length,1);assert.equal(s.requests[0].p.page,2);
 // Includes duplicates and an invalid media identity.
 const r=response(2,20,21);r.results.push(card(9,'person'));s.requests[0].ok(r);
 s.step(16);assert.equal(line.data.results.length,23);s.step(500);assert.equal(line.data.results.length,40);
 assert.equal(initial.results.length,20);assert.equal(line.items[0].html,first);assert.equal(line.items[line.items.length-1],more);
 assert.deepEqual(line.items.map(x=>x.html),line.scroll.body(true).children);
 assert.equal(s.requests.length,1);
 s.focus(line);s.step(100);assert.equal(s.requests[1].p.page,3);s.requests[1].ok(response(3,41));s.step(600);
 assert.equal(line.data.results.length,60);assert.equal(s.requests.length,2);
});
test('six rapid rows: one draining + current slot only, old responses stay lightweight until their row is selected',()=>{
 const s=stand(),rows=Array.from({length:6},()=>s.line());
 s.mgr.enable(true);s.focus(rows[0]);s.step(100);assert.equal(s.requests.length,1);
 for(let i=1;i<6;i++){s.focus(rows[i]);s.step(200);}
 assert.equal(s.requests.length,2);s.requests[1].ok(response(2,21));s.step(100);
 assert.equal(s.requests.length,3);assert.equal(rows[1].data.results.length,20);
 for(let i=2;i<5;i++)assert.equal(rows[i].data.results.length,20);
 s.requests[2].ok(response(2,21));s.step(500);assert.equal(rows[5].data.results.length,40);
 s.focus(rows[0]);s.step(300);assert.equal(s.requests.length,3); // Rejoin a still pending exact row.
 s.requests[0].ok(response(2,21));s.step(400);assert.equal(rows[0].data.results.length,40);
 s.focus(rows[1]);s.step(400);assert.equal(rows[1].data.results.length,40);assert.equal(s.requests.length,3);
});
test('stale callback after source/profile change or navigation does not append',()=>{
 for(let variant of ['source','account','back']){
  const s=stand(),line=s.line();s.mgr.enable(true);s.focus(line);s.step(100);assert.equal(s.requests.length,1);
  if(variant==='back')s.switch({component:'full'});else s.scope(variant);
  s.requests[0].ok(response(2,21));s.step(500);assert.equal(line.data.results.length,20);
 }
});
test('failed page preserves More and retries on a new gesture after cooldown only',()=>{
 const s=stand(),line=s.line();s.mgr.enable(true);s.focus(line);s.step(100);s.requests[0].no();
 s.focus(line);s.step(100);assert.equal(s.requests.length,1);s.step(3000);assert.equal(s.requests.length,1);
 s.focus(line);s.step(100);assert.equal(s.requests.length,2);assert.equal(s.requests[1].p.page,2);
});
test('local recommendations use unseen native records rather than HTTP or randomized pages',()=>{
 const s=stand(),data={...row(),source:'',url:'',row_name:'recomend_watch',params:{emit:{onlyMore(){}}}},line=s.line(data);
 // Native selection is shuffled; ensure both already-seen and duplicate local items.
 s.recs([card(20),card(30),card(31),card(30),card(32,'tv')]);
 s.mgr.enable(true);s.focus(line);s.step(400);assert.equal(s.requests.length,0);assert.equal(line.data.results.length,22);
 assert.equal(line.data.results[20].id,30);assert.equal(line.data.results[21].id,31);
 s.focus(line);s.step(400);assert.equal(line.data.results.length,22);
});
test('finite unsupported row and legacy memory cap preserve native More',()=>{
 const s=stand();s.win.navigator.hardwareConcurrency=2;const unsupported=s.line({...row(),url:null}),line=s.line();
 line.tv=true;s.profile.physicalTV=true;s.mgr.enable(true);s.focus(unsupported);s.step(300);assert.equal(s.requests.length,0);
 for(let p=2;p<=4;p++){s.focus(line);s.step(100);s.requests[s.requests.length-1].ok(response(p,20*(p-1)+1));s.step(400);}
 assert.equal(line.data.results.length,64);s.focus(line);s.step(400);assert.equal(s.requests.length,3);assert.equal(line.items[line.items.length-1],line.more);
 assert.equal(line.more.html.classList.contains('tvd-home-more-paging'),false);
});

test('standard home keeps paging beyond the old cap and hides More during fast scrolling',()=>{
 const s=stand(),line=s.line({...row(),total_pages:19}),more=line.more;
 const hidden=()=>more.html.classList.contains('tvd-home-more-paging');
 line.items.pop();line.scroll.body(true).children.pop();line.more=null;
 line.scroll.onScroll=()=>{if(!line.more){line.more=more;line.items.push(more);line.scroll.body(true).append(more.html);}};
 s.mgr.enable(true);s.focus(line);line.scroll.onScroll();
 assert.equal(hidden(),true,'a More created synchronously by native scroll is hidden before the next frame');
 for(let page=2;page<=19;page++){
  s.focus(line);s.step(100);
  const request=s.requests.at(-1);
  assert.equal(request.p.page,page);assert.equal(hidden(),true);
  request.ok({...response(page,20*(page-1)+1),total_pages:19});s.step(500);
 }
 assert.equal(line.data.results.length,380);
 s.focus(line);s.step(600);
 assert.equal(s.requests.length,18);assert.equal(hidden(),true);
 s.mgr.enable(false);assert.equal(hidden(),false);
});

test('child, restricted clients and unsupported source never auto-fetch a native page',()=>{
 for(const restriction of ['child','child_small','demo','white_use','read_only','iptv','disabled_cub','other_source']){
  const s=stand(),line=s.line();
  if(restriction==='child'||restriction==='child_small')s.profile[restriction]=true;
  else if(restriction==='other_source')s.activity.source='foreign';
  else if(restriction==='disabled_cub')s.win.lampa_settings={disable_features:{cub:true}};
  else s.win.lampa_settings={[restriction]:true};
  s.mgr.enable(true);s.focus(line);s.step(300);
  assert.equal(s.requests.length,0);assert.equal(line.items[line.items.length-1],line.more);
 }
 // A late response may neither append nor reserve records after child mode.
 const s=stand(),line=s.line();s.mgr.enable(true);s.focus(line);s.step(100);assert.equal(s.requests.length,1);
 s.profile.child=true;s.scope('account_profile');s.requests[0].ok(response(2,21));s.step(500);assert.equal(line.data.results.length,20);
});

test('right at unchanged More boundary retries failed page only on genuine navigation after cooldown',()=>{
 const s=stand(),line=s.line();
 s.mgr.enable(true);s.focus(line);s.step(100);assert.equal(s.requests.length,1);s.requests[0].no();
 line.active=line.items.length-1;line.last=line.more.html;
 // More has no hover:focus/scroll events while native keyboard keeps trying
 // Right. Emulate those genuine Right notifications, not a new focus event.
 for(let i=0;i<22;i++){s.events.keydown({key:'ArrowRight'});s.step(100);}
 assert.equal(s.requests.length,1);
 s.events.keydown({key:'ArrowLeft'});s.step(400);assert.equal(s.requests.length,1);
 s.events.keydown({key:'ArrowRight'});s.step(100);assert.equal(s.requests.length,2);assert.equal(s.requests[1].p.page,2);
 for(let i=0;i<20;i++){s.events.keydown({key:'ArrowRight'});s.step(100);}
 assert.equal(s.requests.length,2);s.requests[1].ok(response(2,21));s.step(500);assert.equal(line.data.results.length,40);
});
test('desktop remote-style native scroll is not subject to touchscreen geometry cap',()=>{
 const s=stand();const line=s.line();line.tv=true;
 const wide=(left)=>({width:400,left,right:left+400,top:720,bottom:1120,height:400});
 line.items[0].html.getBoundingClientRect=()=>wide(0);line.items[1].html.getBoundingClientRect=()=>wide(400);
 s.mgr.enable(true);s.focus(line);s.step(100);
 assert.equal(line.__tvdHomePage106.max,Infinity);
 const t=stand();t.win.navigator.maxTouchPoints=5;const touch=t.line();touch.tv=true;
 touch.items[0].html.getBoundingClientRect=()=>wide(0);touch.items[1].html.getBoundingClientRect=()=>wide(400);
 t.mgr.enable(true);t.focus(touch);t.step(100);assert.equal(touch.__tvdHomePage106.max,70);
});

test('Weak cap16 trims only an actually pageable native row BEFORE Card construction; original page and More intact',()=>{
 const s=stand({cap:16}),source=row(),finite={...row(),total_pages:1},unsupported={...row(),url:'unknown'};
 const noMore={...row(),params:{module:123}},grid={component:'category_full',source:'tmdb'};
 const result=s.mgr.limitRows([source,finite,unsupported,noMore],s.activity);
 assert.equal(result[0].results.length,16);assert.equal(source.results.length,20);
 assert.equal(result[0].page,1);assert.equal(result[0].url,source.url);assert.equal(result[0].source,source.source);
 assert.equal(result[0].__tvdHomeUntrimmed106,source.results);
 assert.ok(!Object.keys(result[0]).includes('__tvdHomeUntrimmed106'));
 assert.equal(result[1],finite);assert.equal(result[2],unsupported);assert.equal(result[3],noMore);
 assert.equal(s.mgr.limitRows([source],grid)[0],source);
 const line=s.line(result[0]);s.mgr.enable(true);s.focus(line);s.step(200);
 assert.equal(line.items.length,17);assert.equal(line.items[16],line.more);assert.equal(s.requests.length,0);
});
test('Weak 16/32/48/64 each stop real next-page requests at exactly their cap',()=>{
 for(const cap of [16,32,48,64]){
  const s=stand({cap}),line=s.line(s.mgr.limitRows([row()],s.activity)[0]);s.mgr.enable(true);s.focus(line);s.step(100);
  if(cap===16){assert.equal(line.data.results.length,16);assert.equal(s.requests.length,0);continue;}
  let n=2;while(line.data.results.length<cap){
   const f=s.requests.at(-1);assert.equal(f.p.page,n);f.ok(response(n,20*(n-1)+1));s.step(500);n++;
   s.focus(line);s.step(100);
  }
  assert.equal(line.data.results.length,cap);assert.equal(line.items.length,cap+1);assert.equal(s.requests.length,n-2);
  for(let i=0;i<5;i++){s.focus(line);s.step(1000);}
  assert.equal(s.requests.length,n-2);
 }
});
test('change cap while settings open: one native rebuild on exit, never on a hidden full/grid',()=>{
 const s=stand({cap:64,rebuild:true}),line=s.line(s.mgr.limitRows([row()],s.activity)[0]);
 s.mgr.enable(true);s.focus(line);s.step(100);assert.equal(s.requests.length,1);assert.equal(s.mgr.rebuilding(s.activity),false);
 s.toggle('settings_component','body tvd-theme settings--open');
 s.cap(16);s.step(100);assert.equal(s.reloads.length,0);assert.equal(s.mgr.rebuilding(s.activity),false);
 s.requests[0].ok(response(2,21));s.step(500);assert.equal(line.data.results.length,20);
 s.toggle('items_line','body tvd-theme');assert.equal(s.mgr.rebuilding(s.activity),true);s.step(100);
 assert.equal(s.reloads.length,1);assert.equal(s.reloads[0].page,1);
 s.step(200);assert.equal(s.reloads.length,1);
});

test('cold delayed untrimmed native rows schedule one real rebuild without waiting for input; History defers only an armed reload',()=>{
 for(const source of ['history','line','route']){
  const s=stand({cap:16,rebuild:true});s.mgr.enable(true);s.step(300);assert.equal(s.reloads.length,0);
  const line=s.line();assert.equal(line.data.results.length,20);
  if(source==='history'){assert.equal(s.mgr.rebuilding(s.activity),true);assert.equal(s.mgr.rebuilding(s.activity),true);}
  else if(source==='route')s.ls.activity({type:'append'});
  else s.ls.line({type:'visible',line});
  s.step(500);assert.equal(s.reloads.length,1,source);assert.equal(s.mgr.rebuilding(s.activity),false);s.step(1000);assert.equal(s.reloads.length,1);
 }
 const blocked=stand({cap:16,rebuild:true});blocked.mgr.enable(true);blocked.toggle('settings','body tvd-theme settings--open');blocked.line();assert.equal(blocked.mgr.rebuilding(blocked.activity),false);blocked.step(100);assert.equal(blocked.reloads.length,0);blocked.toggle('content','body tvd-theme');blocked.step(100);assert.equal(blocked.reloads.length,1);
});

test('later pre-plugin native line over cap cannot hide behind an earlier correct build marker',()=>{
 const s=stand({cap:16,rebuild:true});s.mgr.enable(true);const short=s.line({...row(),results:row().results.slice(0,8)});
 s.focus(short,false);s.step(200);assert.equal(s.activity.activity.component.__tvdHomeLimitBuilt106,16);
 const late=s.line();s.ls.line({type:'visible',line:late});s.step(300);assert.equal(s.reloads.length,1);s.step(300);assert.equal(s.reloads.length,1);
});

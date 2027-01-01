/* Off-screen card recovery, coexistence with native handlers, cache and teardown. */
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '..','..', 'lampa-tv-os-glass.js'), 'utf8');
const tick = () => new Promise(resolve => setImmediate(resolve));

function fixture() {
  const values = {}, timers = new Map(), revoked = [], observers = [], calls = [];
  let serial = 0;
  const Lampa = {
    Storage: {get:(k,d)=>values[k] ?? d},
    Listener: {follow(){}},
    Activity: {push:()=>'push'},
    Controller: {toggle:()=>'toggle'},
    TMDB: {api:p=>p,key:()=>'test',image:p=>p}
  };
  const doc = {querySelectorAll:()=>[], querySelector:()=>null, getElementById:()=>null,
    body:{contains:t=>t.connected, classList:{remove(){}},removeAttribute(){},style:{removeProperty(){}}}};
  class Observer {
    constructor(fn){this.fn=fn;observers.push(this);}
    observe(){this.active=true;}
    disconnect(){this.active=false;}
  }
  const win = {Lampa, MutationObserver:Observer};
  const timer = fn=>{timers.set(++serial,fn);return serial;};
  const clear = id=>timers.delete(id);
  const api = new Function('window','document','Lampa','MutationObserver','URL','fetch',
    'setTimeout','clearTimeout','setInterval','clearInterval',
    source.replace('    var startupRequested = false', `
      window.testApi = {
        switchCardToBackdrop,resetOneCard,grid(load){imgLoad=load;getCardImageMode=()=>"poster";badgeEnabled=()=>false;},
        beginActivityCards,trackCards(fn){switchCardToBackdrop=fn;switchEpisodeCardToBackdrop=fn;},
        resolveCardPoster,syncEpisodeCards,queueDepth(){return posterQueue.length;},
        episodes(level){graphicsRuntimeValues={episodes:level};},
        requestVisibleLogo,setCardImage,fetchCleanPoster,fetchTitledBackdrop,removePluginUi,observeCards,
        startClock,patchActivityPushForMenu,patchControllerToggleForLeftdock,attemptStore,cancelArtworkWork,
        validMeta,updateImageStore,config(db,limit){_db=db;cacheMaxBytes=limit;},
        writes(){return Object.keys(_fetchTried).length;},
        metadata(read,write){metaGet=read;metaSet=write;}
      };
      var startupRequested = false`)+';return window.testApi;')(
      win, doc, Lampa, Observer, {revokeObjectURL:s=>revoked.push(s)},
      (...args)=>{calls.push(args[0]);return win.reply(...args);},timer,clear,timer,clear);
  return {api,Lampa,doc,win,timers,revoked,observers,calls,
    disable(){values.appletv_agnative_topnav_enabled='off';api.removePluginUi();},
    enable(){values.appletv_agnative_topnav_enabled='on';}};
}

test('logo received while detached is reused when the original card comes back',()=>{
  const {api,Lampa}=fixture();
  const replies=[], shown=[];
  api.metadata((k,cb)=>cb(),()=>{});
  Lampa.Reguest=function(){this.native=(url,ok)=>replies.push(ok);};
  const target={connected:true,classList:{contains:()=>true}};
  api.requestVisibleLogo(target,{media_type:'movie',id:10,title:'Система'},(logos,settle)=>{
    shown.push(logos[0].path);settle(true);
  });
  target.connected=false;
  replies[0]({logos:[{iso_639_1:'ru',file_path:'/logo.png'}]});
  assert.deepEqual(shown,[]);
  target.connected=true;
  target.__glassLogoResume();
  assert.deepEqual(shown,['/logo.png']);
  assert.equal(replies.length,1);
  assert.equal(target.__glassLogoRequest,null);
});

test('a failed logo file can retry on later focus, successful replacement stops retries',()=>{
  const {api}=fixture();
  const target={connected:true,classList:{contains:()=>true}};
  const events=[];
  const data={id:1,title:'Система',media_type:'movie',images:{logos:[{iso_639_1:'ru',file_path:'/logo.png'}]}};
  const now=Date.now;
  try {
    api.requestVisibleLogo(target,data,(logos,settle)=>{events.push(1);settle(events.length===2);});
    target.__glassLogoRequest();
    assert.equal(events.length,1);
    Date.now=()=>now()+3000;
    target.__glassLogoRequest();
    assert.equal(events.length,2);
    assert.equal(target.__glassLogoRequest,null);
  } finally {Date.now=now;}
});

test('native load, direct errors and native timeout survive a broken cached poster',()=>{
  const {api,revoked}=fixture();
  const handlers={}, fail=()=>{}, load=()=>{};
  const img={tagName:'IMG',style:{},src:'old',onerror:fail,onload:load,
    addEventListener:(k,fn)=>handlers[k]=fn, removeEventListener:k=>delete handlers[k],
    getAttribute(k){return this[k];}};
  let removed=0,stopped=0;
  api.setCardImage(img,'blob:broken','direct',()=>true,()=>removed++);
  handlers.error({stopImmediatePropagation(){stopped++;}});
  assert.equal(img.src,'direct');
  assert.equal(img.onerror,fail);assert.equal(img.onload,load);
  assert.equal(removed,1);assert.equal(stopped,1);
  assert.deepEqual(revoked,['blob:broken']);assert.deepEqual(handlers,{});
  api.setCardImage(img,'blob:valid','new',()=>true);
  handlers.load();
  assert.deepEqual(revoked,['blob:broken','blob:valid']);assert.deepEqual(handlers,{});
  assert.equal(img.onerror,fail);assert.equal(img.onload,load);
});

test('429, invalid JSON and network failures never persist missing alternatives',async()=>{
  for (const method of ['fetchCleanPoster','fetchTitledBackdrop']){
    const {api,win,calls}=fixture(), writes=[];
    api.metadata((k,cb)=>cb(),(k,v)=>writes.push(v));
    const read=()=>new Promise(resolve=>api[method](1,'tv',resolve));
    for (const response of [
      async()=>({ok:false,status:429,json:async()=>({})}),
      async()=>({ok:true,json:async()=>{throw Error('json');}}),
      async()=>({ok:true,json:async()=>({status_message:'invalid'})}),
      async()=>{throw Error('offline');}
    ]){
      win.reply=response;assert.equal(await read(),null);
    }
    assert.deepEqual(writes,[]);
    win.reply=async()=>({ok:true,json:async()=>({posters:[{file_path:'/a.jpg'}],backdrops:[{iso_639_1:'ru',file_path:'/a.jpg'}]})});
    assert.equal(await read(),'/a.jpg');assert.equal(await read(),'/a.jpg');
    assert.deepEqual(writes,['/a.jpg']);assert.equal(calls.length,5);
  }
});

test('legacy null is rechecked, valid negative metadata expires and old paths survive migration',()=>{
  const {api}=fixture(), t=Date.now(), key='poster/movie/4';
  assert.ok(!api.validMeta({key,v:null,t}));
  assert.ok(api.validMeta({key,v:'/good.jpg',t}));
  assert.ok(api.validMeta({key,v:null,t,until:t+60000}));
  assert.ok(!api.validMeta({key,v:null,t,until:t-1}));
  assert.ok(!api.validMeta({key:'logo-v3/movie/4/ru/',v:{until:t-1}}));
});

test('poster queue limits concurrent work, merges matching requests and discards late results',async()=>{
  const {api,win,calls}=fixture(), pending=[], done=[];
  api.metadata((k,cb)=>cb(),()=>{});
  win.reply=()=>new Promise(r=>pending.push(r));
  for (let id=1;id<=12;id++) api.fetchCleanPoster(id,'movie',x=>done.push(x));
  api.fetchCleanPoster(1,'movie',x=>done.push(x));
  assert.equal(calls.length,4);
  const result={ok:true,json:async()=>({posters:[{file_path:'/a.jpg'}]})};
  pending[0](result);await tick();
  assert.equal(calls.length,5);assert.deepEqual(done,['/a.jpg','/a.jpg']);
  api.cancelArtworkWork();
  pending.forEach(cb=>cb(result));await tick();
  assert.equal(calls.length,5);assert.equal(done.length,2);
});

test('aborted body and HTTP failures release cache attempts for retry, parallel duplicates coalesce',async()=>{
  const {api,win,calls}=fixture();
  win.reply=async()=>({ok:true,blob:async()=>{throw Error('interrupted');}});
  api.attemptStore('image','k');api.attemptStore('image','k');
  await tick();assert.equal(api.writes(),0);assert.equal(calls.length,1);
  win.reply=async()=>({ok:false,status:503});
  api.attemptStore('image','k');await tick();
  assert.equal(api.writes(),0);assert.equal(calls.length,2);
});

// IDB request ordering is simulated here. Cross-transaction and schema migration
// checks also run separately in Chromium against real IndexedDB.
test('byte accounting handles v3 rows, replacements, oldest-first eviction and oversize writes',async()=>{
  const {api}=fixture(), rows=new Map();
  let total;
  function row(key,size,t){return {key,v:{size},t};}
  rows.set('old',row('old',27,1));
  rows.set('legacyError',{key:'legacyError',v:null,t:2,failed:true});
  function read(result){
    const req={result};
    queueMicrotask(()=>req.onsuccess({target:req}));
    return req;
  }
  function cursor(){
    const req={}, entries=[...rows.values()].sort((a,b)=>a.t-b.t);
    function advance(){
      const value=entries.shift();
      req.onsuccess({target:{result:value?{value,delete:()=>rows.delete(value.key),continue:advance}:null}});
    }
    queueMicrotask(advance);return req;
  }
  const store={get:k=>read(rows.get(k)),openCursor:cursor,index:()=>({openCursor:cursor}),
    put:entry=>rows.set(entry.key,entry),delete:k=>rows.delete(k)};
  const db={transaction(names,mode){
    assert.deepEqual(names,['img','usage']);assert.equal(mode,'readwrite');
    const usage={get:()=>read(total),put:n=>{total=n;queueMicrotask(()=>tx.oncomplete());}};
    const tx={objectStore:name=>name==='img'?store:usage};return tx;
  }};
  api.config(db,50);
  const write=entry=>new Promise(r=>api.updateImageStore(entry,r));
  await write(row('new',27,3));assert.deepEqual([...rows.keys()],['new']);assert.equal(total,27);
  await write(row('new',10,4));assert.equal(total,10);
  await write(row('extra',35,5));assert.equal(total,45);
  await write(row('too-big',51,6));assert.equal(total,45);assert.ok(!rows.has('too-big'));
  await write({key:'new',t:3});assert.equal(total,45);
  await write({key:'new',t:4});assert.equal(total,35);
  api.config(db,30);await write(null);assert.equal(total,0);assert.equal(rows.size,0);
});

test('disable disconnects observer, cancels delayed work and clock, re-enable creates one of each',()=>{
  const {api,doc,timers,observers,disable,enable}=fixture();
  function start(){api.observeCards();api.startClock();}
  start();start();assert.equal(observers.length,1);assert.equal(timers.size,1);
  const mutation=[{addedNodes:[{nodeType:1}],removedNodes:[]}];
  observers[0].fn(mutation);assert.equal(timers.size,2);
  disable();assert.equal(timers.size,0);assert.ok(!observers[0].active);
  observers[0].fn(mutation);assert.equal(timers.size,0);
  enable();start();start();assert.equal(observers.length,2);assert.equal(timers.size,1);
  observers[0].fn(mutation);assert.equal(timers.size,1);
  assert.ok(observers[1].active && doc.body);
});

test('later plugins keep their wrappers and can still call the original methods after toggling',()=>{
  const {api,Lampa,disable,enable}=fixture();
  function bind(){api.patchActivityPushForMenu();api.patchControllerToggleForLeftdock();}
  bind();
  const push=Lampa.Activity.push,toggle=Lampa.Controller.toggle;
  const laterPush=Lampa.Activity.push=(...a)=>push(...a);
  const laterToggle=Lampa.Controller.toggle=(...a)=>toggle(...a);
  disable();
  assert.equal(Lampa.Activity.push,laterPush);assert.equal(Lampa.Controller.toggle,laterToggle);
  assert.equal(laterPush({component:'menu'}),'push');assert.equal(laterToggle('menu'),'toggle');
  enable();bind();assert.equal(Lampa.Activity.push({component:'menu'}),undefined);
  disable();assert.equal(Lampa.Controller.toggle,laterToggle);assert.equal(laterToggle('menu'),'toggle');
});

function artworkCard(){
  const attrs=new Map();
  return {connected:true,setAttribute:(k,v)=>attrs.set(k,v),getAttribute:k=>attrs.get(k)??null,
    removeAttribute:k=>attrs.delete(k),querySelectorAll:()=>[],contains:()=>true};
}

const posterReply=async()=>({ok:true,status:200,json:async()=>({posters:[{file_path:'/ok.jpg'}]})});

test('burst of 280 posters drains in batches with four active and 128 queued',async()=>{
  const {api,doc,win,calls}=fixture();
  const cards=Array.from({length:280},artworkCard), results=[];
  doc.querySelectorAll=sel=>cards.filter(c=>sel==='[data-glass-poster-wait="queue"]' &&
    c.getAttribute('data-glass-poster-wait')==='queue');
  api.metadata((k,cb)=>cb(),()=>{});
  win.reply=posterReply;
  cards.forEach((card,i)=>api.resolveCardPoster(card,()=>true,api.fetchCleanPoster,i+1,'movie',v=>results.push(v)));
  assert.equal(calls.length,4);
  assert.equal(api.queueDepth(),128);
  assert.equal(cards.filter(c=>c.__glassPosterResume).length,148);
  await tick();
  assert.equal(calls.length,280);
  assert.deepEqual(results,Array(280).fill('/ok.jpg'));
  assert.equal(cards.some(c=>c.__glassPosterResume),false);
  assert.equal(api.queueDepth(),0);
});

test('temporary poster failure keeps fallback and allows recovery on the same card',async()=>{
  const {api,win,calls}=fixture(), card=artworkCard(), results=[];
  api.metadata((k,cb)=>cb(),()=>{});
  win.reply=async()=>({ok:false,status:429});
  api.resolveCardPoster(card,()=>true,api.fetchCleanPoster,1,'movie',v=>results.push(v));
  await tick();
  assert.deepEqual(results,[null]);
  assert.equal(card.getAttribute('data-glass-poster-wait'),'retry');
  win.reply=posterReply;
  card.__glassPosterResume();
  assert.equal(calls.length,1);
  card.__glassPosterResume(true);
  await tick();
  assert.deepEqual(results,[null,'/ok.jpg']);
  assert.equal(card.getAttribute('data-glass-poster-wait'),null);
});

test('online event respects Retry-After and missing art does not trigger retries',async()=>{
  const {api,win,calls}=fixture(), cards=Array.from({length:3},artworkCard);
  const responses=[{ok:false,status:503,headers:{get:()=> '60'}},
    {ok:false,status:404},{ok:true,status:200,json:async()=>({posters:[]})}];
  api.metadata((k,cb)=>cb(),()=>{});
  win.reply=async()=>responses.shift();
  cards.forEach((c,i)=>api.resolveCardPoster(c,()=>true,api.fetchCleanPoster,i+1,'movie',()=>{}));
  await tick();
  cards[0].__glassPosterResume(true);
  assert.equal(calls.length,3);
  assert.equal(cards[1].__glassPosterResume,null);
  assert.equal(cards[2].__glassPosterResume,null);
});

test('episode graphics switch restores the number and reapplies on the existing card',()=>{
  const {api,doc,win}=fixture(), card=artworkCard();
  const num={}, full={appendChild:n=>{n.parentNode=full;}};
  const body={insertBefore:n=>{n.parentNode=body;},querySelector:()=>null};
  num.parentNode=body;
  win.innerWidth=1920;
  doc.querySelectorAll=s=>s==='.card-episode'?[card]:[];
  doc.createElement=()=>({});
  card.querySelector=s=>({'.full-episode__body':body,'.full-episode':full,'.full-episode__num':num})[s];
  for(const level of ['high','ultra','high']){
    api.episodes(level);
    api.syncEpisodeCards();
    assert.equal(num.parentNode,level==='ultra'?body:full);
    assert.equal(card.getAttribute('data-nfx-ep-switched'),level==='ultra'?null:'1');
  }
});

function scanFixture(){
  const {api,observers,timers,disable}=fixture();
  const scans=[],visits=[];
  const root={connected:true,nodeType:1,firstElementChild:true,contains:c=>c.connected,
    classList:{contains:()=>false},querySelectorAll:s=>{
      if(s!=='.card,.card-episode')return [];
      scans.push(root);return cards;
    }};
  const cards=['card','card-episode'].map(type=>({
    connected:true,nodeType:1,parentNode:root,ready:true,done:false,
    classList:{contains:k=>k===type},querySelectorAll:()=>[]
  }));
  api.trackCards(card=>{visits.push(card);if(card.ready)card.done=true;});
  cards.forEach(c=>{c.hasAttribute=()=>c.done;});
  api.observeCards();
  function fire(id){const fn=timers.get(id);timers.delete(id);fn();}
  function add(...nodes){observers[0].fn([{addedNodes:nodes,removedNodes:[]}]);}
  function start(){api.beginActivityCards({activity:{render:()=>({length:1,0:root})}});}
  return {root,cards,scans,visits,fire,add,start,timers,disable};
}

test('activity and overlapping DOM insertions share one scan in either order',()=>{
  for(const reverse of [false,true]){
    const {root,cards,scans,visits,fire,add,start,timers}=scanFixture();
    start();
    add(...(reverse?[...cards,root]:[root,...cards]),root);
    const [batch,late]=timers.keys();
    fire(batch);fire(late);
    assert.deepEqual(scans,[root]);
    assert.deepEqual(visits,cards);
    assert.equal(timers.size,0);
  }
});

test('delayed activity recovery revisits only cards missing their data',()=>{
  const {cards,scans,visits,fire,start,timers}=scanFixture();
  cards[0].ready=false;start();
  const [batch,late]=timers.keys();
  fire(batch);cards[0].ready=true;fire(late);
  assert.equal(scans.length,1);
  assert.deepEqual(visits,[...cards,cards[0]]);
  assert.equal(cards[0].done,true);
});

test('a late mount is recovered while detached cards and cancelled batches are ignored',()=>{
  const {root,cards,scans,visits,fire,add,start,timers,disable}=scanFixture();
  root.connected=false;start();
  const [batch,late]=timers.keys();
  fire(batch);assert.equal(scans.length,0);
  root.connected=true;fire(late);assert.deepEqual(visits,cards);
  cards[1].connected=false;
  add(...cards);fire(timers.keys().next().value);
  assert.deepEqual(visits,[...cards,cards[0]]);
  start();disable();
  assert.equal(timers.size,0);
});

test('horizontal artwork ignores English lettering and the old bilingual cache',async()=>{
  const {api,win}=fixture();
  let key;
  api.metadata((k,cb)=>{key=k;cb()},()=>{});
  win.reply=async()=>({ok:true,json:async()=>({backdrops:[{iso_639_1:'en',file_path:'/english.jpg'}]})});
  assert.equal(await new Promise(done=>api.fetchTitledBackdrop(42,'movie',done)),null);
  assert.equal(key,'titled_backdrop_v2/movie/42/ru');
});

function gridCard(id) {
  const events={}, attrs={}, view={querySelector:()=>null};
  const image=()=>({tagName:'IMG',style:{},src:'',naturalWidth:0,complete:true,
    getAttribute(k){return this[k];},removeAttribute(k){delete this[k];},closest:()=>true});
  return {connected:true,card_data:{id,media_type:'movie',title:'Film',poster_path:'/p'+id+'.jpg'},
    classList:{contains:()=>false},closest:s=>s==='.mapping--grid',events,img:image(),
    replace(){this.img=image();},querySelector(s){return s==='.card__img'?this.img:view;},
    querySelectorAll:()=>[],getAttribute:k=>attrs[k],setAttribute:(k,v)=>attrs[k]=v,removeAttribute:k=>delete attrs[k],
    addEventListener(k,f){assert.ok(!events[k]);events[k]=f;},
    removeEventListener(k,f){assert.equal(events[k],f);delete events[k];}};
}

test('deep grid restores cleared and replaced posters after return without reloading healthy rows',()=>{
  const {api}=fixture();
  let calls=0;
  api.grid((url,done)=>{calls++;done(url);});
  const cards=Array.from({length:200},(_,i)=>gridCard(i+1));
  cards.forEach(c=>{api.switchCardToBackdrop(c);c.img.naturalWidth=500;});
  for(const start of [120,140,160,180]){
    const rows=cards.slice(start,start+10);
    rows.forEach((c,j)=>{if(j%2)c.replace();else {c.img.src='';c.img.naturalWidth=0;}});
    cards.forEach(api.switchCardToBackdrop);
    rows.forEach(c=>{
      assert.ok(c.img.src.endsWith(c.card_data.poster_path));
      c.img.naturalWidth=500;
      c.events.load({type:'load',target:c.img});
      c.events.visible();
    });
  }
  assert.equal(calls,240);
  api.resetOneCard(cards[120]);
  assert.deepEqual(cards[120].events,{});
});

test('grid visibility respects pending, detached and stale cards and bounds failed retries',()=>{
  const {api}=fixture(),c=gridCard(8),requests=[];
  api.grid((url,done)=>requests.push(()=>done(url)));
  api.switchCardToBackdrop(c);
  c.events.visible();
  c.replace();
  requests[0]();
  assert.ok(c.img.src.endsWith('/p8.jpg'));
  c.img.complete=false;
  c.events.visible();
  c.img.complete=true;
  c.connected=false;
  c.events.visible();
  assert.equal(requests.length,1);
  c.connected=true;
  c.events.visible();
  requests[1]();
  c.events.visible();
  assert.equal(requests.length,2);
  c.img.naturalWidth=500;
  c.events.load({type:'load',target:c.img});
  c.img.src='';c.img.naturalWidth=0;
  c.card_data.id=9;
  c.events.visible();
  assert.equal(requests.length,2);
});

test('a removed card releases its owned metadata request and resumes on reattachment',()=>{
 const {api,Lampa}=fixture();const requests=[],shown=[];
 api.metadata((key,done)=>done(),()=>{});Lampa.Reguest=function(){const r={cleared:0};this.native=(url,ok)=>{r.ok=ok;requests.push(r)};this.clear=()=>r.cleared++;};
 const target={connected:true,classList:{contains:()=>true}};
 api.requestVisibleLogo(target,{media_type:'movie',id:10,title:'Система'},(logos,settle)=>{shown.push(logos[0].path);settle(true);});
 target.connected=false;target.__glassPauseLogo();assert.equal(requests[0].cleared,1);
 target.connected=true;target.__glassLogoResume();assert.equal(requests.length,2);
 requests[0].ok({logos:[{iso_639_1:'ru',file_path:'/stale.png'}]});assert.deepEqual(shown,[]);
 requests[1].ok({logos:[{iso_639_1:'ru',file_path:'/current.png'}]});assert.deepEqual(shown,['/current.png']);
});

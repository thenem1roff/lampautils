/* Off-screen card recovery, coexistence with native handlers, cache and teardown. */
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '..', 'lampa-tv-os-glass-duplicate.js'), 'utf8');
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
        beginActivityCards,trackCards(fn){extractCardData=c=>{fn(c);return c.ready?{}:null;};paintStandardPoster=()=>{};switchEpisodeCardToBackdrop=fn;},
        syncEpisodeCards,
        episodes(level){graphicsRuntimeValues={episodes:level};},
        requestVisibleLogo,removePluginUi,observeCards,
        startClock,patchActivityPushForMenu,patchControllerToggleForLeftdock,attemptStore,cancelArtworkWork,
        validMeta,updateImageStore,config(db,limit){_db=db;cacheMaxBytes=limit;},
        writes(){return Object.keys(_fetchTried).length;},
        metadata(read,write){metaGet=read;metaSet=write;}
      };
      var startupRequested = false`)+';return window.testApi;')(
      win, doc, Lampa, Observer, {revokeObjectURL:s=>revoked.push(s)},
      (...args)=>{calls.push(args[0]);return win.reply(...args);},timer,clear,timer,clear);
  return {api,Lampa,doc,win,timers,revoked,observers,calls,
    disable(){values.appletv_agnative_duplicate_topnav_enabled='off';api.removePluginUi();},
    enable(){values.appletv_agnative_duplicate_topnav_enabled='on';}};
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
    classList:{contains:k=>k===type},querySelectorAll:()=>[],querySelector:()=>({})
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






test('our own preview-only churn never queues general card or torrent scans',()=>{
 const {api,timers,observers}=fixture();api.observeCards();
 const owned={nodeType:1,__glassPreviewOwned:true},child={nodeType:1,parentNode:owned};
 const ordinary={nodeType:1,connected:true,parentNode:null};
 observers[0].fn([{target:owned,addedNodes:[child],removedNodes:[]}]);
 observers[0].fn([{target:ordinary,addedNodes:[owned],removedNodes:[]}]);
 assert.equal(timers.size,0);
 observers[0].fn([{target:ordinary,addedNodes:[ordinary],removedNodes:[]}]);
 assert.equal(timers.size,1);
});

/* Native full-card source buttons: mock DOM and native groupButtons lifecycle. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass-duplicate.js'),'utf8');
const code=source.slice(source.indexOf('    function clearDirectWatchButtons('),source.indexOf('    function bindRuntimeListeners('));
function node(classes,label=''){
  const n={classes:new Set(classes.split(' ').filter(Boolean)),label,children:[],parent:null,events:{},classList:{contains:c=>n.classes.has(c)},
    contains(other){return n===other||n.children.some(c=>c.contains(other));}};
  Object.defineProperty(n,'nextElementSibling',{get:()=>n.parent&&n.parent.children[n.parent.children.indexOf(n)+1]});
  return n;
}
function append(p,n){if(n.parent)n.parent.children.splice(n.parent.children.indexOf(n),1);n.parent=p;p.children.push(n);return n;}
function matches(n,s){return n.classes.has(s[0]==='.'?s.slice(1):s);}
function all(n){return n.children.concat(...n.children.map(all));}
function wrap(nodes){
  const w={length:nodes.length,0:nodes[0],
    first:()=>wrap(nodes.slice(0,1)),
    find:s=>wrap(nodes.flatMap(n=>s==='.buttons--container > .full-start__button'?all(n).filter(c=>matches(c,'.full-start__button')&&c.parent&&matches(c.parent,'.buttons--container')):all(n).filter(c=>matches(c,s)))),
    filter:s=>wrap(nodes.filter(n=>matches(n,s))),not:s=>wrap(nodes.filter(n=>!matches(n,s))),
    hasClass:c=>!!nodes[0]&&nodes[0].classes.has(c),
    addClass(cs){nodes.forEach(n=>cs.split(' ').forEach(c=>n.classes.add(c)));return w;},
    removeClass(cs){nodes.forEach(n=>cs.split(' ').forEach(c=>n.classes.delete(c)));return w;},
    clone:()=>wrap(nodes.map(n=>{const c=node([...n.classes].join(' '),n.label);n.children.forEach(ch=>append(c,node([...ch.classes].join(' '),ch.label)));return c;})),
    prop:k=>k==='outerHTML'?[...nodes[0].classes].join(' ')+' '+nodes[0].label:undefined,
    on(events,fn){nodes.forEach(n=>events.split(' ').forEach(e=>(n.events[e]||(n.events[e]=[])).push(fn)));return w;},
    trigger(e){nodes.forEach(n=>(n.events[e]||[]).forEach(fn=>fn()));return w;},
    after(other){const a=nodes[0],n=other[0],p=a.parent;if(n.parent)n.parent.children.splice(n.parent.children.indexOf(n),1);n.parent=p;p.children.splice(p.children.indexOf(a)+1,0,n);return w;},
    remove(){nodes.forEach(n=>{if(n.parent)n.parent.children.splice(n.parent.children.indexOf(n),1);n.parent=null;});return w;},
    text(v){nodes.forEach(n=>n.label=v);return w;}
  };
  return w;
}
function fixture(opts={}){
  const root=node('full-start-new'),bar=append(root,node('full-start-new__buttons')),hidden=append(root,node('buttons--container hide'));
  const play=append(bar,node('full-start__button selector button--play','Смотреть')),book=append(bar,node('full-start__button selector button--book','Закладки'));
  const tor=append(hidden,node('full-start__button selector view--torrent'+(opts.noTorrent?' hide':''),'Торренты'));
  const yt=append(hidden,node('full-start__button selector view--trailer'+(opts.noYoutube?' hide':''),'Трейлеры'));
  append(tor,node('span','Торренты'));append(yt,node('span','Трейлеры'));
  if(opts.extra)append(hidden,node('full-start__button selector view--online','Онлайн'));
  const calls=[];wrap([tor]).on('hover:enter',()=>calls.push('torrent'));wrap([yt]).on('hover:enter',()=>calls.push('youtube'));
  let enabled=true,priority=opts.priority?wrap([tor]).clone().removeClass('focus').prop('outerHTML'):'';
  const window={$:n=>wrap([n]),lampa_settings:{read_only:!!opts.readOnly}},Lampa={Storage:{get:()=>priority},Utils:{hash:x=>x}};
  const api=new Function('window','$','Lampa','pluginEnabled','getUiLang',code+';return {installDirectWatchButtons};')(window,window.$,Lampa,()=>enabled,()=> 'ru');
  const modules=[], item={html:wrap([root]),last:play,use:m=>modules.push(m)};
  if(opts.kinopoisk)play.classes.add('button--kinopoisk');
  function group(){
    const visible=hidden.children.filter(n=>!n.classes.has('hide'));
    if(visible.length)play.classes.delete('hide');else play.classes.add('hide');
    if(priority){
      bar.children.filter(n=>n.classes.has('button--priority')).forEach(n=>wrap([n]).remove());
      const p=wrap([tor]).clone().removeClass('view--torrent').addClass('button--priority')[0];p.parent=bar;bar.children.unshift(p);
    }
    modules.forEach(m=>m.onGroupButtons.call(item));
  }
  function direct(){return bar.children.filter(n=>n.classes.has('glass-direct-source'));}
  const event={link:{items:[item]}};
  api.installDirectWatchButtons(event);api.installDirectWatchButtons(event);
  return {item,bar,hidden,play,book,tor,yt,calls,modules,group,direct,disable:()=>enabled=false};
}
test('direct buttons use native actions in order without moving native nodes or duplicating on toggle',()=>{
  const f=fixture();f.group();const buttons=f.direct();
  assert.equal(f.modules.length,1);assert.equal(buttons.length,2);
  assert.deepEqual(buttons.map(b=>b.children[0].label),['Торрент','YouTube']);
  assert.equal(f.play.classes.has('hide'),true);assert.equal(f.item.last,buttons[0]);
  assert.equal(f.tor.parent,f.hidden);assert.equal(f.yt.parent,f.hidden);
  wrap([buttons[0]]).trigger('hover:enter');wrap([buttons[1]]).trigger('hover:enter');
  assert.deepEqual(f.calls,['torrent','youtube']);assert.equal(f.item.last,buttons[1]);
  f.group();assert.equal(f.direct()[0],buttons[0]);assert.equal(f.direct()[1],buttons[1]);
});
test('hidden native sources remain unavailable; single source is shown directly',()=>{
  const f=fixture({noTorrent:true});f.group();assert.deepEqual(f.direct().map(b=>b.children[0].label),['YouTube']);
  assert.equal(f.play.classes.has('hide'),true);f.yt.classes.add('hide');f.group();assert.equal(f.direct().length,0);assert.equal(f.play.classes.has('hide'),true);
});
test('extra native sources retain Watch and existing non-source controls',()=>{
  const f=fixture({extra:true});f.group();assert.equal(f.direct().length,2);assert.equal(f.play.classes.has('hide'),false);assert.equal(f.book.parent,f.bar);
});
test('duplicate native priority is hidden, disable restores native controls on regroup',()=>{
  const f=fixture({priority:true});f.group();assert.equal(f.bar.children.find(n=>n.classes.has('button--priority')).classes.has('hide'),true);
  f.disable();f.group();assert.equal(f.direct().length,0);assert.equal(f.play.classes.has('hide'),false);
  assert.equal(f.bar.children.find(n=>n.classes.has('button--priority')).classes.has('hide'),false);
});
test('read-only and Kinopoisk cards are not modified',()=>{
  for(const opts of [{readOnly:true},{kinopoisk:true}]){const f=fixture(opts);f.group();assert.equal(f.direct().length,0);assert.equal(f.play.classes.has('hide'),false);}
});
test('source changes remove stale buttons and destroy cleans up',()=>{
  const f=fixture();f.group();const old=f.direct()[0];f.item.last=old;f.tor.classes.add('hide');f.group();assert.equal(f.direct().length,1);assert.equal(f.item.last,f.direct()[0]);
  f.modules[0].onDestroy.call(f.item);assert.equal(f.direct().length,0);
});
test('hook is attached at native full completion only',()=>{
  assert.match(source,/if \(e\.type === 'complite'\) \{\s*try \{ installDirectWatchButtons\(e\)/);
});

const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass-duplicate.js'),'utf8');
const range=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)));

function node(classes='',text=''){
  const values=new Set(classes.split(/\s+/).filter(Boolean)), attrs={}, events={};
  return {nodeType:1,textContent:text,children:[],parent:null,events,offsetWidth:100,
    classList:{contains:k=>values.has(k),add:(...k)=>k.forEach(x=>values.add(x)),
      remove:(...k)=>k.forEach(x=>values.delete(x)),toggle:(k,on)=>on?values.add(k):values.delete(k)},
    getAttribute:k=>attrs[k]??null,setAttribute:(k,v)=>attrs[k]=v,removeAttribute:k=>delete attrs[k],
    addEventListener(k,f){events[k]=f;},removeEventListener(k,f){if(events[k]===f)delete events[k];},
    contains(n){return n===this||this.children.some(c=>c.contains(n));},
    closest(){return this;},
    append(n){n.parent=this;this.children.push(n);},
    insertBefore(n,b){n.parent=this;this.children.splice(this.children.indexOf(b),0,n);},
    remove(){this.parent.children.splice(this.parent.children.indexOf(this),1);this.parent=null;},
    querySelector(s){return this.children.find(n=>s.split('.').filter(Boolean).every(k=>n.classList.contains(k)))||null;}
  };
}
function mouse(target,extra={}){
  return {target,button:0,buttons:1,detail:1,clientX:0,clientY:0,preventDefault(){this.prevented=true;},
    stopImmediatePropagation(){this.stopped=true;},...extra};
}
test('mouse drag is inactive until enabled, uses native row steps and blocks only the drag click',()=>{
  const root=node(),w=node(),line={html:node(),steps:[],wheel(d){this.steps.push(d);}};
  const card=node('card');root.append(line.html);line.html.append(card);
  let picked=line;
  const bind=new Function('window',range('    function bindHomeMouseDrag(','    function mountHome(')+'return bindHomeMouseDrag;')(w);
  const api=bind(root,()=>picked);
  api.sync(false);assert.deepEqual(root.events,{});
  api.sync(true);
  root.events.mousedown(mouse(card,{clientX:300}));
  w.events.mousemove(mouse(card,{clientX:130}));
  assert.deepEqual(line.steps,[1,1]);
  w.events.mousemove(mouse(card,{clientX:230}));
  assert.deepEqual(line.steps,[1,1,-1]);
  const release=mouse(card,{buttons:0});
  w.events.mouseup(release);assert.equal(release.stopped,true);assert.deepEqual(w.events,{});
  const click=mouse(card);root.events.click(click);assert.equal(click.stopped,true);
  root.events.mousedown(mouse(card));w.events.mouseup(mouse(card,{buttons:0}));
  const plain=mouse(card);root.events.click(plain);assert.equal(plain.stopped,undefined);
  root.events.mousedown(mouse(card));w.events.mousemove(mouse(card,{clientX:2,clientY:90}));
  assert.deepEqual(line.steps,[1,1,-1]);w.events.blur();assert.deepEqual(w.events,{});
  root.events.mousedown(mouse(card));picked=null;w.events.mousemove(mouse(card,{clientX:-100}));
  assert.deepEqual(w.events,{});
  api.sync(false);assert.deepEqual(root.events,{});assert.equal(root.classList.contains('glass-mouse-drag'),false);
});
function seasonFixture(){
  const area=node(), list=node('torrent-files');area.append(list);
  let stored=false,enabled=true,listener,focused,updates=0;
  const Lampa={Storage:{get:(k,d)=>stored??d},Listener:{follow:(n,fn)=>listener=fn},
    Controller:{enabled:()=>({name:'modal'}),collectionSet(){updates++},collectionFocus(n){focused=n}},
    Modal:{update(){},render:()=>[area],scroll:()=>({render:()=>area})},Layer:{visible(){} }};
  const document={body:area,createElement:()=>node()};
  const api=new Function('Lampa','document','$','pluginEnabled','qsa','reportGlassIssue',
    'var seasonCollapseKey="season";'+range('    var seasonGroupsBound=','    // BEGIN UNIFIED CONTROLS')+
    'return {bindSeasonGroups,prepareSeasonList,seasonNumber,restoreSeasonLists};')(
    Lampa,document,n=>({on:(e,f)=>n.events[e]=f,off:(e)=>delete n.events[e]}),()=>enabled,()=>[list],(k,e)=>{throw e});
  const header=t=>{const n=node('torrnet-folder-name',t);list.append(n);return n};
  const row=()=>{const n=node('torrent-serial selector');list.append(n);return n};
  return {api,list,header,row,Lampa,set(v){stored=v;},disable(){enabled=false;},
    file(n,s,viewed){listener({type:'render',item:[n],element:{season:s,episode:1,timeline:{percent:viewed?30:0}},params:{movie:{name:'Series'}}});},
    focused:()=>focused,updates:()=>updates};
}
test('native torrent season headings collapse and expand without reordering or replacing file nodes',async()=>{
  const f=seasonFixture(),a=f.header('S01'),a1=f.row(),a2=f.row(),b=f.header('S02'),b1=f.row(),b2=f.row(),c=f.header('Season 3'),c1=f.row();
  a.classList.add('selector');
  f.api.bindSeasonGroups();
  f.Lampa.Modal.update([f.list]);await Promise.resolve();
  assert.equal(b.classList.contains('selector'),false);
  assert.equal(f.updates(),0);
  f.set(true);
  f.file(a1,1,false);f.file(a2,1,false);f.file(b1,2,true);f.file(b2,2,false);f.file(c1,3,false);
  f.Lampa.Modal.update([f.list]);
  assert.equal(a1.classList.contains('selector'),true,'native observer sees all files before initial collapse');
  await Promise.resolve();
  assert.equal(a.getAttribute('aria-expanded'),'false');assert.equal(b.getAttribute('aria-expanded'),'true');
  assert.equal(c.getAttribute('aria-expanded'),'false');
  assert.equal(f.focused(),b1);
  assert.equal(a1.classList.contains('selector'),false);assert.equal(a1.classList.contains('glass-season-hidden'),true);
  assert.equal(b2.classList.contains('selector'),true);
  a.events['hover:enter.glassSeason']();
  assert.equal(a1.classList.contains('selector'),true);assert.equal(a.getAttribute('aria-expanded'),'true');assert.equal(f.focused(),a);
  b.events['hover:enter.glassSeason']();assert.equal(b2.classList.contains('selector'),false);assert.equal(f.focused(),b);
  assert.deepEqual(f.list.children,[a,a1,a2,b,b1,b2,c,c1]);
  f.set(false);f.api.restoreSeasonLists();
  assert.equal(b2.classList.contains('selector'),true);assert.equal(b.classList.contains('selector'),false);
  assert.equal(a.classList.contains('selector'),true);assert.equal(a.getAttribute('aria-expanded'),null);
  assert.deepEqual(a.events,{});
});
test('flat serial file list generates headings from native season metadata; unrelated folders and single seasons untouched',async()=>{
  const f=seasonFixture();f.api.bindSeasonGroups();f.set(true);
  const a=f.row(),b=f.row(),c=f.row();f.file(a,1,false);f.file(b,2,false);f.file(c,2,false);
  f.Lampa.Modal.update(f.list);await Promise.resolve();
  assert.equal(f.list.children.length,5);assert.equal(f.list.children[0].textContent,'S01');
  assert.equal(f.list.children[2].textContent,'S02');assert.equal(b.classList.contains('glass-season-hidden'),true);
  f.api.restoreSeasonLists();assert.deepEqual(f.list.children,[a,b,c]);
  const g=seasonFixture();g.api.bindSeasonGroups();g.set(true);
  const h=g.header('S01');g.row();g.header('Extras');g.row();
  g.Lampa.Modal.update(g.list);await Promise.resolve();
  assert.equal(h.getAttribute('aria-expanded'),null);
});
test('both controls are optional and settings reset to disabled',()=>{
  for(const key of ['homeDragKey','seasonCollapseKey']){
    assert.ok(source.includes('component:SERVICE_COMPONENT,param:{name:'+key+",type:'trigger',default:'false'}"));
    assert.ok(source.includes('Lampa.Storage.set('+key+',false)'));
  }
});
test('the theme about field contains only the localized version; source attribution remains',()=>{
  const about=range("param: { name: 'agnative_about_info'",'// 1. Основные');
  assert.match(about,/description: t\('set_about_version'\) \+ ' ' \+ PLUGIN_VERSION\s*\n/);
  assert.doesNotMatch(about,/thenem1roff|set_about_authors|set_about_fork|PLUGIN_UPSTREAM/);
  assert.match(source,/const PLUGIN_AUTHORS/);
});
test('clearing displayed theme author preserves other plugin metadata and the theme URL',()=>{
  const base='https://thenem1roff.github.io/lampautils/';
  const theme={name:'ТВ ОС дубль',url:base+'lampa-tv-os-glass-duplicate.js',author:'old credit',status:1};
  const other={name:'Автопарсер',url:base+'autoparser.js',author:'other author'};
  let saves=0;
  const rename=new Function('Lampa',
    range('    function glassPluginUrl(','    function localGlassEntry(')+range('    function renameInstalledGlass(','    function registerSettings(')+'return renameInstalledGlass;')(
    {Plugins:{get:()=>[theme,other],save:()=>saves++}});
  rename();rename();assert.equal(saves,1);assert.equal(theme.author,'');assert.equal(theme.status,1);
  assert.equal(theme.url,base+'lampa-tv-os-glass-duplicate.js');assert.equal(other.author,'other author');
});

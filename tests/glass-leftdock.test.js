/* Home edge navigation opens the themed left menu; touch fallback is retained. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass-duplicate.js'),'utf8');
function section(start,end){return source.slice(source.indexOf('    function '+start+'('),source.indexOf('    function '+end+'('));}
const code=source.slice(source.indexOf('    function glassConnected('),source.indexOf('    var glassLayoutSupport'))+section(source.includes('function leftdockAllowed(')?'leftdockAllowed':'mainLeftdockAllowed','showLeftdock')+section('patchControllerToggleForLeftdock','buildLeftdock')+section('registerLeftdockController','ensureRightDock');
function fixture(){
  let current='content',visible=false,enabled=true,canMove=false,hasItems=true,hero=false,component='main';
  const toggleListeners=[],nativeHead={toggle(){calls.push(['nativeHead']);},left(){moves.push('native-left');}};
  const calls=[],moves=[],page={component:'main'},doc={activeElement:null},closed={player:false,modal:false,select:false},controllers={head:nativeHead,select:{},content:{},items_line:{},full_start:{left(){moves.push('full-left');}},full_descr:{left(){moves.push('descr-left');}},search_sources:{left(){moves.push('search-left');}}},head={},menuButton={offsetParent:{}},item={},dock={},focus={isConnected:true,offsetParent:{}};
  const Lampa={Player:{opened:()=>closed.player},Modal:{opened:()=>closed.modal},Select:{opened:()=>closed.select},Activity:{active:()=>page,push(...args){calls.push(['push',...args]);},backward(){calls.push(['backward']);}},
    Controller:{listener:{follow:(n,fn)=>toggleListeners.push(fn),remove:(n,fn)=>toggleListeners.splice(toggleListeners.indexOf(fn),1)},add:(name,c)=>controllers[name]=c,enabled:()=>({name:current,controller:controllers[current]}),toggle(name,...args){
      calls.push(['toggle',name,...args]);if(controllers[current]&&controllers[current].gone)controllers[current].gone(name);
      current=name;if(controllers[name]&&controllers[name].toggle)controllers[name].toggle();toggleListeners.slice().forEach(fn=>fn({name}));
    },collectionSet(...a){calls.push(['collectionSet',...a]);},collectionFocus(...a){calls.push(['collectionFocus',...a]);}}};
  const Navigator={canmove:()=>canMove,move:d=>moves.push(d)};
  const window={Lampa,Navigator,$:x=>x};
  const qs=(sel,parent)=>sel==='.selector.focus'?focus:sel.endsWith('[data-action="catalog"]')?menuButton:sel==='.agnative-leftdock'?dock:sel==='.agnative-leftdock__item.selector'?(hasItems?item:null):sel==='.head__body'?head:sel.includes('data-role="menu"')?menuButton:null;
  const api=new Function('document','window','Lampa','Navigator','$','qs','qsa','pluginEnabled','heroReadyForRouting','hideLeftdock','showLeftdock','buildLeftdock',
    'var leftdockAuthorized=false,leftdockReturnHead=false,leftdockReturn=null,catalogReturn=null,leftdockEdgePatch=null,topnavFocusMenu=false,topnavControllerReady=false,leftdockControllerReady=false,activityPushPatched=false,activityPushOriginal=null,controllerTogglePatched=false,controllerToggleOriginal=null;'+code+';return {patchControllerToggleForLeftdock,patchActivityPushForMenu,registerTopnavController,releaseHead:()=>{if(typeof releaseTopnavController==="function")releaseTopnavController()},registerLeftdockController,triggerLeftdock,markCatalog:rememberCatalogReturn};')(
    doc,window,Lampa,Navigator,x=>x,qs,()=>[menuButton],()=>enabled,()=>hero,()=>visible=false,()=>visible=true,()=>dock);
  api.registerTopnavController({});api.registerLeftdockController(dock);api.patchControllerToggleForLeftdock();api.patchActivityPushForMenu();
  return {api,Lampa,controllers,calls,moves,menuButton,nativeHead,focus,doc,closed,page,toggleListeners,enable:()=>enabled=true,current:()=>current,visible:()=>visible,setCurrent:n=>{current=n;toggleListeners.slice().forEach(fn=>fn({name:n}));},setCanMove:v=>canMove=v,disable:()=>enabled=false,noItems:()=>hasItems=false,setHero:v=>hero=v,setComponent:v=>page.component=v};
}
test('disabling restores the original head and preserves other plugins and focus on re-enable',()=>{
  const f=fixture(),base=f.nativeHead,originalLeft=base.left;
  f.setCurrent('head');assert.strictEqual(f.controllers.head,base);assert.notStrictEqual(base.left,originalLeft);
  const wrapped=base.left,foreign=()=>f.moves.push('foreign');base.back=foreign;
  f.disable();f.api.releaseHead();assert.strictEqual(base.left,originalLeft);assert.strictEqual(base.back,foreign);
  assert.equal(f.toggleListeners.length,0);wrapped();assert.equal(f.moves.at(-1),'native-left');
  f.Lampa.Controller.toggle('head');assert.deepEqual(f.calls.at(-1),['nativeHead']);
  f.enable();f.api.registerTopnavController({});assert.equal(f.toggleListeners.length,1);
  const newer={left:foreign};f.Lampa.Controller.add('head',newer);f.Lampa.Controller.toggle('head');
  f.disable();f.api.releaseHead();assert.strictEqual(f.controllers.head,newer);assert.strictEqual(newer.left,foreign);
});
test('Home edge controller and legacy menu activity open the same dock',()=>{
  for(const open of [f=>f.Lampa.Controller.toggle('menu'),f=>f.Lampa.Activity.push({component:'menu'})]){
    const f=fixture();f.setCurrent('items_line');open(f);
    assert.equal(f.current(),'agnative_leftdock');assert.equal(f.visible(),true);
    f.controllers.agnative_leftdock.right();assert.equal(f.current(),'items_line');assert.equal(f.visible(),false);
  }
});

test('all supported sections restore their exact native controller and focus',()=>{
  for(const [component,controller] of [['category','items_line'],['category_full','content'],['favorite','content'],['full','full_start'],['full','full_descr'],['main','search_sources']]){
    const f=fixture();f.setComponent(component);f.Lampa.Controller.toggle(controller);
    f.Lampa.Controller.toggle('agnative_leftdock');assert.equal(f.current(),controller);
    f.Lampa.Controller.toggle('menu');assert.equal(f.current(),'agnative_leftdock');
    f.controllers.agnative_leftdock.back();assert.equal(f.current(),controller);
    assert.equal(f.calls.filter(x=>x[0]==='collectionFocus').at(-1)[1],f.focus);
  }
});
test('full and search source controller edge opens only at true left boundary and is unpatched on departure',()=>{
  for(const name of ['full_start','full_descr','search_sources']){
    const f=fixture(),original=f.controllers[name].left;f.setComponent('full');
    f.Lampa.Controller.toggle(name);assert.notEqual(f.controllers[name].left,original);
    f.setCanMove(true);f.controllers[name].left();assert.equal(f.current(),name);
    f.setCanMove(false);f.controllers[name].left();assert.equal(f.current(),'agnative_leftdock');
    assert.equal(f.controllers[name].left,original);
    f.controllers.agnative_leftdock.right();assert.equal(f.current(),name);
  }
});
test('closing the native genre selector returns to the exact Catalogue button then its origin',()=>{
  for(const origin of ['items_line','content','head']){
    const f=fixture(),ctrl=f.Lampa.Controller,btn={isConnected:true,offsetParent:{}};
    ctrl.toggle(origin);f.api.triggerLeftdock();f.api.markCatalog('catalog',btn,true);
    f.closed.select=true;ctrl.toggle('select');ctrl.toggle('menu');assert.equal(f.current(),'select');
    f.closed.select=false;ctrl.toggle('menu');assert.equal(f.current(),'agnative_leftdock');
    assert.equal(f.calls.filter(x=>x[0]==='collectionFocus').at(-1)[1],btn);
    f.controllers.agnative_leftdock.back();assert.equal(f.current(),origin);
    assert.equal(f.calls.filter(x=>x[0]==='collectionFocus').at(-1)[1],f.focus);
  }
});
test('if the catalogue launcher was replaced, focus uses the current button instead of a detached selector',()=>{
  for(const dock of [true,false]){
    const f=fixture(),ctrl=f.Lampa.Controller,detached={isConnected:false,offsetParent:null};
    if(dock)f.api.triggerLeftdock();
    f.api.markCatalog('catalog',detached,dock);ctrl.toggle('select');ctrl.toggle('menu');
    assert.equal(f.current(),dock?'agnative_leftdock':'head');
    assert.equal(f.calls.filter(x=>x[0]==='collectionFocus').at(-1)[1],f.menuButton);
  }
});
test('header Catalogue returns to the header; a new screen or an unrelated selector cannot reopen the dock',()=>{
  const header=fixture(),btn={isConnected:true,offsetParent:{}};
  header.api.markCatalog('catalog',btn,false);header.Lampa.Controller.toggle('select');header.Lampa.Controller.toggle('menu');
  assert.equal(header.current(),'head');assert.equal(header.calls.filter(x=>x[0]==='collectionFocus').at(-1)[1],btn);
  for(const cause of ['page','settings','modal','player','input','unrelated','replaced','disabled']){
    const f=fixture(),c=f.Lampa.Controller;f.api.triggerLeftdock();f.api.markCatalog(cause==='unrelated'?'filter':'catalog',btn,true);c.toggle('select');
    if(cause==='page')f.Lampa.Activity.active=()=>({component:'other'});
    if(cause==='settings'){c.toggle('settings');c.toggle('select');}
    if(cause==='modal'||cause==='player')f.closed[cause]=true;
    if(cause==='replaced')c.add('select',{});
    if(cause==='input')f.doc.activeElement={tagName:'INPUT'};
    if(cause==='disabled')f.disable();
    c.toggle('menu');assert.notEqual(f.current(),'agnative_leftdock',cause);
  }
});

test('protected players, settings, input and modal states never open dock',()=>{
 for(const route of ['player','modal','settings','search','keybord','search_history']){
   const f=fixture();f.Lampa.Controller.toggle(route);f.api.triggerLeftdock();f.Lampa.Controller.toggle('menu');assert.equal(f.current(),route);
 }
 for(const blocked of ['player','modal','select','input']){
   const f=fixture();if(blocked==='input')f.doc.activeElement={tagName:'INPUT'};else f.closed[blocked]=true;
   f.api.triggerLeftdock();f.Lampa.Controller.toggle('menu');assert.equal(f.current(),'content');
 }
});
test('left in Home header opens dock only at edge; back returns to content',()=>{
  const f=fixture();f.setCurrent('head');f.setCanMove(true);f.controllers.head.left();assert.deepEqual(f.moves,['left']);
  f.setCanMove(false);f.controllers.head.left();assert.equal(f.current(),'agnative_leftdock');f.controllers.agnative_leftdock.back();assert.equal(f.current(),'head');
  f.controllers.head.back();assert.equal(f.current(),'content');assert.equal(f.visible(),false);
});
test('edge open then right/back returns focus to first visible header item',()=>{
  for(const key of ['right','back']){
    const f=fixture();f.setCurrent('head');f.api.triggerLeftdock();assert.equal(f.visible(),true);assert.equal(f.current(),'agnative_leftdock');
    f.controllers.agnative_leftdock[key]();assert.equal(f.visible(),false);assert.equal(f.current(),'head');
    assert.equal(f.calls.filter(x=>x[0]==='collectionFocus').pop()[1],f.focus);
    f.Lampa.Controller.toggle('agnative_leftdock');assert.equal(f.current(),'head');
  }
});
test('touch open from content, second click closes and other navigation revokes permission',()=>{
  const f=fixture();f.api.triggerLeftdock();assert.equal(f.visible(),true);f.api.triggerLeftdock();assert.equal(f.visible(),false);assert.equal(f.current(),'content');
  f.api.triggerLeftdock();f.Lampa.Controller.toggle('settings',true);assert.equal(f.visible(),false);assert.deepEqual(f.calls.pop(),['toggle','settings',true]);
  f.Lampa.Controller.toggle('agnative_leftdock');assert.equal(f.current(),'settings');
});
test('disabled theme and unrelated native arguments are not swallowed',()=>{
  const f=fixture();f.disable();f.Lampa.Controller.toggle('menu',true);f.Lampa.Activity.push({component:'menu'},123);
  assert.deepEqual(f.calls,[['toggle','menu',true],['push',{component:'menu'},123]]);
  f.api.triggerLeftdock();assert.equal(f.visible(),false);
});
test('no source items prevents opening; native head transition remains',()=>{
  const f=fixture();f.noItems();f.api.triggerLeftdock();assert.equal(f.current(),'content');assert.equal(f.visible(),false);
  f.Lampa.Controller.toggle('head');assert.equal(f.current(),'head');
});
test('central menu icon and narrow fallback for touch and mouse; remote routing unchanged',()=>{
  assert.equal((source.match(/Lampa\.Controller\.toggle\('agnative_leftdock'\)/g)||[]).length,1);
  assert.match(source,/endDefs.push\(\{ role: 'menu'/);
  assert.match(source,/\.head__menu-icon \{',[\s\S]*?'  display: none !important;'/);
  assert.match(source,/@media \(max-width: 767px\)[\s\S]*?\.head__menu-icon \{ display:inline-flex/);
  assert.match(source,/function bindHeadMenuIconClick\(\)[\s\S]*?try \{ triggerLeftdock\(\);/);
  assert.match(source,/\.agnative-leftdock \{[\s\S]*?visibility: hidden/);
  assert.match(source,/\.agnative-leftdock\.is-visible \{[\s\S]*?visibility: visible/);
  assert.doesNotMatch(source,/function neutralizeMenuController\(/);
});

test('leftdock uses exact screenshot order, no other menu or third party items',()=>{
  const select=new Function(section('normalizeTopnavAction','clickNode')+section('leftdockSourceItems','buildLeftdock')+';return leftdockSourceItems;')();
  const item=(action,hidden)=>({classList:{contains:k=>k===hidden},getAttribute:k=>k==='data-action'?action:null});
  const all=['main','feed','movie','cartoon','tv','myperson','catalog','filter','relise','anime','favorite','history','subscribes','timetable','achievements','mytorrents','settings','about','console','edit','plugin',null,'feed'].map(a=>item(a));
  const order=['relise','feed','myperson','catalog','filter','anime','favorite','history','subscribes','mytorrents'];
  assert.deepEqual(select(all,true).map(x=>x.getAttribute('data-action')),order);
  assert.deepEqual(select(all,false).map(x=>x.getAttribute('data-action')),order.concat(['about','console']));
  assert.equal(select(all,true)[1],all[1]);
  assert.deepEqual(select([item('relise','hidden'),item('feed','hide'),item('catalog'),item('about')],false).map(x=>x.getAttribute('data-action')),['catalog','about']);
  assert.deepEqual(select([],true),[]);
});
test('service switch defaults to hidden and is independent of performance profiles',()=>{
  let value;
  const read=new Function('Lampa','LEFTDOCK_HIDE_SERVICE_KEY',section('leftdockHidesService','leftdockSourceItems')+';return leftdockHidesService;')({Storage:{get:(k,d)=>value===undefined?d:value}},'hide');
  for(const v of [undefined,'',true,'true','on']){value=v;assert.equal(read(),true);}
  for(const v of [false,'false','off',0,'0']){value=v;assert.equal(read(),false);}
  assert.match(source,/component:SERVICE_COMPONENT,\s*param:\{name:LEFTDOCK_HIDE_SERVICE_KEY,type:'trigger',default:'true'\}/);
  assert.match(source,/if \(e\.name === LEFTDOCK_HIDE_SERVICE_KEY\) \{\s*if \(pluginEnabled\(\)\) buildLeftdock\(\)/);
  assert.ok(source.includes("Lampa.Storage.set(LEFTDOCK_HIDE_SERVICE_KEY, 'true')"));
});
test('leftdock rebuild reuses native elements and restores focus after permitted rows change',()=>{
  const code=section('normalizeTopnavAction','clickNode')+section('leftdockHidesService','scrollLeftdockItemIntoView');
  function node(cls,action){
    const attrs={};if(action)attrs['data-action']=action;
    const n={className:cls||'',children:[],getAttribute:k=>attrs[k]||null,setAttribute:(k,v)=>attrs[k]=v,
      classList:{contains:()=>false},appendChild(c){this.children.push(c);},_html:action||''};
    Object.defineProperty(n,'innerHTML',{get:()=>n._html,set:v=>{n._html=v;n.children=[];}});
    return n;
  }
  const body=node(),menu=node(),native=['feed','relise','about','console','edit'].map(a=>node('native',a));
  let hide=true,focus=null,open=false,collection=0,closed=0;
  let dock=null;
  const buttons=()=>dock?.children[0]?.children[0]?.children||[];
  const qs=(sel,root)=>{
    if(sel==='.agnative-leftdock')return dock;
    if(sel==='.menu')return menu;
    if(sel.includes('.focus'))return focus;
    if(sel==='.agnative-leftdock__item.selector')return buttons()[0]||null;
    return null;
  };
  const doc={body,createElement:()=>node()};
  body.appendChild=n=>{dock=n;};
  const Lampa={Storage:{get:()=>hide},Controller:{enabled:()=>({name:open?'agnative_leftdock':'content'}),collectionSet:()=>collection++,collectionFocus:n=>focus=n}};
  const calls=[];
  const build=new Function('document','window','Lampa','$','LEFTDOCK_HIDE_SERVICE_KEY','qs','qsa','pickLeftdockIcon','bindAction','triggerSelectorEnter','registerLeftdockController','bindLeftdockAutoScroll','syncLeftdockActive','closeLeftdock','rememberCatalogReturn',code+';return buildLeftdock;')(doc,{$:x=>x},Lampa,x=>x,'hide',qs,()=>native,()=>'',(btn,fn)=>btn.click=fn,item=>calls.push(item),()=>{},()=>{},()=>{},()=>closed++,()=>{});
  build();assert.deepEqual(buttons().map(b=>b.getAttribute('data-action')),['relise','feed']);
  const first=buttons()[0];build();assert.equal(buttons()[0],first);
  buttons()[1].click();assert.equal(calls[0],native[0]);
  open=true;focus=buttons()[1];hide=false;build();assert.equal(collection,1);assert.equal(focus.getAttribute('data-action'),'feed');
  focus=buttons()[3];hide=true;build();assert.equal(collection,2);assert.equal(focus.getAttribute('data-action'),'relise');
  native.length=0;build();assert.equal(closed,1);
});

test('native aliases are ordered once, with canonical local nodes preferred and no fabricated entry',()=>{
  const code=section('normalizeTopnavAction','clickNode')+section('getMenuItem','triggerMenuAction')+section('leftdockSourceItems','buildLeftdock');
  const item=(action,hidden)=>({classList:{contains:k=>k===hidden},getAttribute:k=>k==='data-action'?action:null});
  const canonical=item('relise'),alias=item('releases'),bookmark=item('bookmarks'),collection=item('collections'),hidden=item('favorite','hide');
  const items=[bookmark,hidden,collection,alias,canonical,item('release'),item('third-party')];
  const fn=new Function('qsa',code+';return {getMenuItem,leftdockSourceItems};')(()=>items);
  assert.deepEqual(fn.leftdockSourceItems(items,true),[canonical,collection,bookmark]);
  assert.equal(fn.getMenuItem('release'),canonical);
  assert.equal(fn.getMenuItem('bookmarks'),bookmark);
  assert.equal(fn.getMenuItem('catalog'),collection);
  items.splice(items.indexOf(canonical),1);
  assert.deepEqual(fn.leftdockSourceItems(items,true),[alias,collection,bookmark]);
  assert.equal(fn.getMenuItem('relise'),alias);
  assert.equal(fn.getMenuItem('feed'),null);
});

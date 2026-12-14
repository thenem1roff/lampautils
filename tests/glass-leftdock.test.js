/* Left menu is an explicitly opened overlay, never an edge-navigation target. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass.js'),'utf8');
function section(start,end){return source.slice(source.indexOf('    function '+start+'('),source.indexOf('    function '+end+'('));}
const code=section('patchActivityPushForMenu','showLeftdock')+section('patchControllerToggleForLeftdock','buildLeftdock')+section('registerLeftdockController','ensureRightDock');
function fixture(){
  let current='content',visible=false,enabled=true,canMove=false,hasItems=true,hero=false;
  const calls=[],moves=[],controllers={},head={},menuButton={offsetParent:{}},item={},dock={};
  const Lampa={Activity:{push(...args){calls.push(['push',...args]);},backward(){calls.push(['backward']);}},
    Controller:{add:(name,c)=>controllers[name]=c,enabled:()=>({name:current}),toggle(name,...args){
      calls.push(['toggle',name,...args]);if(controllers[current]&&controllers[current].gone)controllers[current].gone(name);
      current=name;if(controllers[name]&&controllers[name].toggle)controllers[name].toggle();
    },collectionSet(...a){calls.push(['collectionSet',...a]);},collectionFocus(...a){calls.push(['collectionFocus',...a]);}}};
  const Navigator={canmove:()=>canMove,move:d=>moves.push(d)};
  const window={Lampa,Navigator,$:x=>x};
  const qs=(sel,parent)=>sel==='.agnative-leftdock'?dock:sel==='.agnative-leftdock__item.selector'?(hasItems?item:null):sel==='.head__body'?head:sel.includes('data-role="menu"')?menuButton:null;
  const api=new Function('window','Lampa','Navigator','$','qs','qsa','pluginEnabled','heroReadyForRouting','hideLeftdock','showLeftdock','buildLeftdock',
    'var leftdockAuthorized=false,leftdockReturnHead=false,topnavFocusMenu=false,topnavControllerReady=false,leftdockControllerReady=false,activityPushPatched=false,activityPushOriginal=null,controllerTogglePatched=false,controllerToggleOriginal=null;'+code+';return {patchControllerToggleForLeftdock,patchActivityPushForMenu,registerTopnavController,registerLeftdockController,triggerLeftdock};')(
    window,Lampa,Navigator,x=>x,qs,()=>[menuButton],()=>enabled,()=>hero,()=>visible=false,()=>visible=true,()=>dock);
  api.registerTopnavController({});api.registerLeftdockController(dock);api.patchControllerToggleForLeftdock();api.patchActivityPushForMenu();
  return {api,Lampa,controllers,calls,moves,menuButton,current:()=>current,visible:()=>visible,setCurrent:n=>current=n,setCanMove:v=>canMove=v,disable:()=>enabled=false,noItems:()=>hasItems=false,setHero:v=>hero=v};
}
test('content edge transitions and menu activity pushes do not change active controller',()=>{
  const f=fixture();f.setCurrent('items_line');f.Lampa.Controller.toggle('menu');f.Lampa.Controller.toggle('agnative_leftdock');f.Lampa.Activity.push({component:'menu'});
  assert.equal(f.current(),'items_line');assert.equal(f.visible(),false);assert.deepEqual(f.calls,[]);
});
test('left in header stops at edge, otherwise moves normally; back returns to content',()=>{
  const f=fixture();f.setCurrent('head');f.controllers.head.left();assert.deepEqual(f.calls,[]);f.setCanMove(true);f.controllers.head.left();assert.deepEqual(f.moves,['left']);
  f.controllers.head.back();assert.equal(f.current(),'content');assert.equal(f.visible(),false);
});
test('explicit open then right/back returns focus to header menu button',()=>{
  for(const key of ['right','back']){
    const f=fixture();f.setCurrent('head');f.api.triggerLeftdock();assert.equal(f.visible(),true);assert.equal(f.current(),'agnative_leftdock');
    f.controllers.agnative_leftdock[key]();assert.equal(f.visible(),false);assert.equal(f.current(),'head');
    assert.equal(f.calls.filter(x=>x[0]==='collectionFocus').pop()[1],f.menuButton);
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
test('no source items prevents opening; Hero routing remains for other transitions',()=>{
  const f=fixture();f.noItems();f.api.triggerLeftdock();assert.equal(f.current(),'content');assert.equal(f.visible(),false);
  f.setHero(true);f.Lampa.Controller.toggle('head');assert.equal(f.current(),'agnative_hero');
});
test('only explicit handler calls leftdock; old desktop icon hidden and narrow fallback retained',()=>{
  assert.equal((source.match(/Lampa\.Controller\.toggle\('agnative_leftdock'\)/g)||[]).length,1);
  assert.match(source,/@media \(min-width: 768px\)[\s\S]*?\.head__menu-icon \{ display:none/);
  assert.match(source,/function bindHeadMenuIconClick\(\)[\s\S]*?try \{ triggerLeftdock\(\);/);
  assert.match(source,/\.agnative-leftdock \{[\s\S]*?visibility: hidden/);
  assert.match(source,/\.agnative-leftdock\.is-visible \{[\s\S]*?visibility: visible/);
  assert.doesNotMatch(source,/function neutralizeMenuController\(/);
});

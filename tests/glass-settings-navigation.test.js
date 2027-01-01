/* Regression: hidden settings must not be selectable by the native remote controller. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass-duplicate.js'),'utf8');
const helper=source.slice(source.indexOf('    var hiddenSettingsSelectors ='),source.indexOf('    function applyHiddenSettingsSectionsCSS('));
function fixture(){
  let enabled=true, hidden=['account'];
  const listeners={};
  function row(id, classes=['selector']){
    const set=new Set(classes);
    return {getAttribute:()=>id,classList:{add:x=>set.add(x),remove:x=>set.delete(x),contains:x=>set.has(x)}};
  }
  const account=row('account',['selector','focus']), iface=row('interface'), player=row('player'), nativeHidden=row('plugins',[]);
  const rows=[account,iface,player,nativeHidden];
  const root={nodeType:1,querySelectorAll:()=>rows.filter(r=>r.classList.contains('selector'))};
  const listener={follow:(k,fn)=>{(listeners[k]||(listeners[k]=new Set())).add(fn);},remove:(k,fn)=>listeners[k].delete(fn)};
  const emit=(k,event)=>{for(const fn of listeners[k]||[])fn(event);};
  const Lampa={Settings:{listener}};
  const f=new Function('window','Lampa','pluginEnabled','getHiddenSettingsSections','qsa',helper+';return {bindHiddenSettingsNavigation,unbindHiddenSettingsNavigation};')({Lampa},Lampa,()=>enabled,()=>hidden,(s,r)=>r.querySelectorAll(s));
  const open=(name='main',body=[root])=>emit('open',{name,body});
  const collection=()=>root.querySelectorAll();
  return {f,open,emit,collection,rows,account,iface,player,nativeHidden,root,hide:v=>{hidden=v;},enable:v=>{enabled=v;},listeners};
}
test('default hidden CUB cannot receive first focus or OK; visible folders remain navigable',()=>{
  const x=fixture();x.f.bindHiddenSettingsNavigation();x.open();
  assert.deepEqual(x.collection(),[x.iface,x.player]);
  assert.equal(x.account.classList.contains('focus'),false);
  assert.equal(x.collection()[0].getAttribute(),'interface');
  assert.equal(x.collection()[1].getAttribute(),'player');
});
test('reopening and changing the hidden list preserves the intended visible order',()=>{
  const x=fixture();x.f.bindHiddenSettingsNavigation();x.open();x.open();
  assert.deepEqual(x.collection(),[x.iface,x.player]);
  x.hide(['interface']);x.open('main',x.root);
  assert.deepEqual(x.collection(),[x.account,x.player]);
  x.hide([]);x.open();
  assert.deepEqual(x.collection(),[x.account,x.iface,x.player]);
});
test('submenus remain untouched and closed settings restore only owned selectors',()=>{
  const x=fixture();x.f.bindHiddenSettingsNavigation();x.open();
  x.open('account');assert.deepEqual(x.collection(),[x.account,x.iface,x.player]);
  x.open();x.emit('close');
  assert.deepEqual(x.collection(),[x.account,x.iface,x.player]);
  assert.equal(x.nativeHidden.classList.contains('selector'),false);
});
test('disable and re-enable do not leak listeners or modify disabled settings',()=>{
  const x=fixture();x.f.bindHiddenSettingsNavigation();x.f.bindHiddenSettingsNavigation();
  assert.equal(x.listeners.open.size,1);x.open();
  x.f.unbindHiddenSettingsNavigation();assert.equal(x.listeners.open.size,0);
  assert.deepEqual(x.collection(),[x.account,x.iface,x.player]);
  x.enable(false);x.f.bindHiddenSettingsNavigation();x.open();
  assert.deepEqual(x.collection(),[x.account,x.iface,x.player]);
  x.enable(true);x.open();assert.deepEqual(x.collection(),[x.iface,x.player]);
});
test('native lifecycle hooks register and clean up the settings listener',()=>{
  assert.match(source,/function watchSettingsLifecycle\(\) \{\s*bindHiddenSettingsNavigation\(\)/);
  assert.match(source,/function disconnectSettingsLifecycle\(\) \{\s*unbindHiddenSettingsNavigation\(\)/);
});

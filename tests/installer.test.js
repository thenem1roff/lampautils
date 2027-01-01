/* Installer API and native extensions-row regression tests. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const src=fs.readFileSync(require('node:path').join(__dirname,'..','installer.js'),'utf8');
const parser='https://thenem1roff.github.io/lampautils/autoparser.js';
const glass='https://thenem1roff.github.io/lampautils/lampa-tv-os-glass.js';
const duplicate='https://thenem1roff.github.io/lampautils/lampa-tv-os-glass-duplicate.js';
const diagnostics='https://thenem1roff.github.io/lampautils/diagnostics.js';
const ts='https://lampaplugins.github.io/store/pavelpikta/torrserver-settings.js';
function fixture(opts={}){
  const local=(opts.local||[]).slice(), added=[],pushed=[],params=[],components=[],messages=[],hooks={},creates=[];
  let disk=JSON.stringify(local),accountCache=opts.cached||[],calls=0,storageWatch=[],menus=[],menu,controller=opts.native?'extensions_line':'settings_component',reloads=0,ready,registered=opts.ts!==false;
  const Lampa={
    SettingsApi:{addComponent:p=>components.push(p),addParam:p=>params.push(p),getComponent:n=>registered&&n==='dso_torrserver_settings'?{}:null},
    Settings:{create:n=>creates.push(n),listener:{follow:(n,fn)=>hooks.settings=fn}},
    Plugins:{get:()=>local.slice(),add(p){if(opts.failUrl===p.url)throw Error('failed');local.push(p);added.push(p);disk=JSON.stringify(local);},save(){if(!opts.silentFail)disk=JSON.stringify(local);},push:p=>pushed.push(p),awaits:()=>opts.awaits||[],loaded:()=>opts.loaded||[]},
    Select:{show:m=>{menus.push(m);menu=m;}},Controller:{enabled:()=>({name:controller}),toggle:n=>controller=n},
    Noty:{show:m=>messages.push(m)},Storage:{get:()=>accountCache,listener:{follow:(n,fn)=>storageWatch.push(fn),remove:(n,fn)=>{storageWatch=storageWatch.filter(f=>f!==fn);}}},Account:{Permit:{access:!!opts.signed},Api:{plugins:cb=>{calls++;let list=opts.remoteList?opts.remoteList(calls):opts.remote||[];if(opts.fresh&&Array.isArray(list)){accountCache=list;storageWatch.slice().forEach(fn=>fn({name:'account_plugins',value:list}));}cb(list);}}},
    Listener:{follow:(n,fn)=>ready=fn}
  };
  if(opts.native)Lampa.Extensions={listener:{follow:(n,fn)=>hooks.extensions=fn}};
  if(opts.setup)opts.setup(Lampa,hooks);
  const window={...opts.globals,localStorage:{getItem:k=>opts.readDisk?opts.readDisk(disk):disk},Lampa,appready:opts.appready!==false,location:{reload(){reloads++;}}};
  const run=()=>new Function('window','console','setTimeout','clearTimeout',src)(window,{warn(){}},(fn,ms)=>{if(ms===0)fn();return 1;},()=>{});
  run();
  return {menus,local,added,pushed,params,components,messages,hooks,creates,window,run,ready:()=>ready({type:'ready'}),get menu(){return menu;},get reloads(){return reloads;},get controller(){return controller;},get accountCalls(){return calls;},get storageWatches(){return storageWatch.length;},registerTS:()=>registered=true,
    open(id){params.find(p=>p.param.name==='lampautils_installer_'+id).onChange();},
    select(key){menu.onSelect(menu.items.find(x=>x[key]));},confirm(){this.select('ok');}};
}
function nativeView(){
  const nodes=[];
  const parent={insertBefore(node,before){nodes.splice(nodes.indexOf(node),1);const i=before?nodes.indexOf(before):nodes.length;nodes.splice(i,0,node);}};
  const ext={items:[],active:0,appendLine(data,params){
    const node={parentNode:parent,get nextSibling(){return nodes[nodes.indexOf(this)+1];}};
    nodes.push(node);
    const line={params,data,items:[],render:()=>node,append(d){this.items.push({data:d,menu(){throw Error('native direct install should not be used');},render:()=>({querySelector:()=>null})});},
      display(){if(!this.items.length)this.data.forEach(d=>this.append(d));},visible(){this.display();}};
    this.items.push(line);
  }};
  return {ext,nodes,addInstalled(){ext.appendLine([],{title:'Установленные',type:'installs'});},addOther(){ext.appendLine([{name:'Other'}],{title:'Other',type:'extensions'});}};
}
test('fallback has only five individual choices, no bulk action',()=>{
  const f=fixture();assert.deepEqual(f.params.filter(p=>p.component==='lampautils_installer').map(p=>p.field.name),['Автопарсер','Lampa tvOS Glass','ТВ ОС дубль','Диагностика','TorrServer Settings']);
  assert.equal(f.added.length,0);assert.ok(!/Установить базовые|Установить выбранные|checkbox/.test(src));
});
test('all five individual choices require confirmation and install only one plugin',()=>{
  for(const [id,url] of [['parser',parser],['glass_test',glass],['glass_duplicate',duplicate],['diagnostics',diagnostics],['ts',ts]]){
    const f=fixture();f.open(id);assert.equal(f.added.length,0);assert.equal(f.menu.items[0].title,'Подтвердить (1)');f.confirm();
    assert.deepEqual(f.added.map(p=>p.url),[url]);assert.equal(f.menus.length,1);assert.equal(f.pushed.length,id.startsWith('glass_')?0:1);assert.equal(f.reloads,id.startsWith('glass_')?1:0);
  }
});
test('cancel and back do not install',()=>{const f=fixture();f.open('parser');f.menu.onSelect(f.menu.items[1]);assert.equal(f.added.length,0);f.open('parser');f.menu.onBack();assert.equal(f.added.length,0);});
test('local aliases, CUB and runtime are not duplicated',()=>{
  for(const opts of [{local:[{url:'https://raw.githubusercontent.com/thenem1roff/lampautils/main/autoparser.js?x=1',status:1}]},{remote:[{url:parser,status:1}]},{cached:[{url:parser,status:1}]},{loaded:[parser]}]){
    const f=fixture(opts);f.open('parser');assert.equal(f.added.length,0);assert.match(f.messages.at(-1),/Уже|Установлен/);
  }
});
test('disabled local plugin only enabled after confirmation',()=>{const f=fixture({local:[{url:glass,status:0}]});f.open('glass_test');assert.equal(f.local[0].status,0);f.confirm();assert.equal(f.local[0].status,1);assert.equal(f.pushed.length,0);assert.equal(f.added.length,0);assert.equal(f.reloads,1);});
test('failed save restores the disabled entry and allows a second install; push failure keeps a saved entry',()=>{
  for(const entry of [{url:parser,status:0},{url:parser}]){
    const f=fixture({local:[entry]}),before={...entry},p=f.window.Lampa.Plugins;
    p.save=()=>{throw Error('storage')};f.open('parser');f.confirm();
    assert.deepEqual(entry,before);assert.equal(f.pushed.length,0);assert.match(f.messages.at(-1),/не удалось сохранить/i);
    p.save=()=>{};p.push=()=>{throw Error('runtime')};f.open('parser');f.confirm();
    assert.equal(entry.status,1);assert.match(f.messages.at(-1),/включён в списке, но не загружен/i);
  }
});
test('new install does not appear active if Lampa.add inserts before its storage write fails',()=>{
  const f=fixture(),p=f.window.Lampa.Plugins;
  p.add=entry=>{f.local.push(entry);throw Error('storage')};
  f.open('parser');f.confirm();assert.equal(f.local.length,1);assert.equal(f.local[0].status,0);
  assert.match(f.messages.at(-1),/не удалось сохранить/i);assert.equal(f.pushed.length,0);
  f.open('parser');f.confirm();assert.equal(f.local.length,1);assert.equal(f.local[0].status,1);assert.equal(f.pushed.length,1);
});
test('disabled synced plugin remains managed by CUB',()=>{const f=fixture({remote:[{url:parser,status:0}]});f.open('parser');assert.equal(f.added.length,0);assert.match(f.messages.at(-1),/Отключён в CUB/);});
test('automatic restart is single, never before commit or after cancel',()=>{
  const f=fixture();f.open('glass_test');const confirm=f.menu;f.confirm();confirm.onSelect(confirm.items[0]);f.open('glass_test');assert.equal(f.menus.length,1);assert.equal(f.reloads,1);
  const g=fixture({failUrl:glass});g.open('glass_test');g.confirm();assert.equal(g.reloads,0);assert.match(g.messages.at(-1),/не удалось сохранить/i);
  const h=fixture();h.open('glass_test');h.menu.onBack();h.confirm();assert.equal(h.reloads,0);assert.equal(h.local.length,0);
});
test('unverified or unreadable durable state cancels restart despite an active memory entry',()=>{
 for (const opts of [{silentFail:true},{readDisk:()=>{throw Error('denied')}}]){
  const f=fixture(opts);f.open('glass_test');f.confirm();assert.equal(f.reloads,0);assert.equal(f.pushed.length,0);assert.equal(f.local[0].status,0);assert.match(f.messages.at(-1),/Перезапуск отменён/);
 }
});
test('IndexedDB-reserved plugins restart only if localStorage will not shadow the record',async()=>{
 for(const [disk,want] of [[null,1],['[]',0]]){
  const f=fixture({readDisk:()=>disk,setup:L=>{L.Cache={getData:(store,key)=>{assert.deepEqual([store,key],['storage','plugins']);return Promise.resolve({key,value:JSON.stringify([{url:glass,status:1}])});}};}});
  f.open('glass_test');f.confirm();assert.equal(f.reloads,0);await Promise.resolve();assert.equal(f.reloads,want);assert.equal(f.pushed.length,0);
 }
});
test('old parser and old theme warnings preserved; installed plugins untouched',()=>{
  const old=[{url:'https://lampame.github.io/main/pubtorr.js',status:1},{url:'https://thenem1roff.github.io/lampautils/lampa-glass.js',status:1}];
  const f=fixture({local:old});f.open('parser');assert.match(f.menu.items[0].subtitle,/Старый переключатель/);f.confirm();
  f.open('glass_test');assert.match(f.menu.items[0].subtitle,/Старая тема Lampa Glass активна/);f.confirm();assert.equal(old[0].status,1);assert.equal(old[1].status,1);
});
test('native catalog first store row, installed row remains first, late population',()=>{
  const f=fixture({native:true}),v=nativeView();assert.equal(f.components.length,0);
  f.hooks.extensions({extensions:v.ext});v.addInstalled();v.addOther();
  assert.deepEqual(v.ext.items.map(x=>x.params.title),['Установленные','Плагины LampaUtils','Other']);
  const row=v.ext.items[1];row.display();assert.deepEqual(row.data.map(x=>x.link),[parser,glass,duplicate,diagnostics,ts]);assert.ok(row.data.every(x=>x.descr&&!x.image));
  row.items[3].menu();assert.equal(f.added.length,0);f.confirm();assert.deepEqual(f.added.map(x=>x.url),[diagnostics]);
  f.hooks.extensions({extensions:v.ext});assert.equal(v.ext.items.length,3);
});
test('native catalog synchronous load inserts before other stores and preserves active line',()=>{
  const f=fixture({native:true}),v=nativeView();v.addInstalled();v.addOther();v.ext.active=1;
  f.hooks.extensions({extensions:v.ext});assert.deepEqual(v.ext.items.map(x=>x.params.title),['Установленные','Плагины LampaUtils','Other']);
  assert.deepEqual(v.nodes,v.ext.items.map(x=>x.render()));assert.equal(v.ext.active,2);
  v.ext.items[1].items[0].menu();f.confirm();assert.deepEqual(f.added.map(x=>x.url),[parser]);assert.equal(f.controller,'extensions_line');
});
test('native catalog incompatible instance falls back without duplicate registration',()=>{const f=fixture({native:true});f.hooks.extensions({});f.hooks.extensions({});assert.equal(f.components.length,1);});
test('new extension screen gets its own row, initialization stays single',()=>{const f=fixture({native:true,appready:false});assert.equal(f.hooks.extensions,undefined);f.ready();f.run();for(let i=0;i<2;i++){const v=nativeView();v.addInstalled();f.hooks.extensions({extensions:v.ext});assert.equal(v.ext.items.length,2);}assert.equal(f.params.length,1);});
test('TorrServer row appears only when third-party component exists, opens original component',()=>{
  const f=fixture({ts:false}),p=f.params.find(p=>p.component==='server'),classes=[];
  const item={removeClass(c){classes.push('-'+c);return this;},addClass(c){classes.push(c);return this;}};
  p.onRender(item);assert.deepEqual(classes,['-selector','hide']);p.onChange();assert.equal(f.creates.length,0);
  f.registerTS();p.onChange();assert.deepEqual(f.creates,['dso_torrserver_settings']);
  let removed=0,moved=0;const row={length:1,0:{}};const first={length:1,0:{},before(x){if(x===row)moved++;}};
  f.hooks.settings({name:'server',body:{find:q=>q==='.settings-param.selector'?{first:()=>first}:row}});
  f.hooks.settings({name:'main',body:{find:q=>q.includes('dso_torrserver_settings')?{remove(){removed++;}}:{length:1}}});
  assert.equal(moved,1);assert.equal(removed,1);
});

test('TorrServer opens only its own component and returns to server after native exit',()=>{
 const f=fixture(),p=f.params.find(p=>p.component==='server');
 assert.equal(f.params.filter(p=>p.component==='server').length,1);
 p.onChange();assert.deepEqual(f.creates,['dso_torrserver_settings']);
 f.window.Lampa.Controller.toggle('settings');
 f.hooks.settings({name:'main',body:{find:q=>q.includes('dso_torrserver_settings')?{remove(){}}:{length:1}}});
 assert.deepEqual(f.creates,['dso_torrserver_settings','server']);
 f.hooks.settings({name:'main',body:{find:q=>q.includes('dso_torrserver_settings')?{remove(){}}:{length:1}}});
 assert.equal(f.creates.length,2);
});
test('catalog warning and new displayed name',()=>{
 const f=fixture(),d=f.params.find(p=>p.param.name==='lampautils_installer_diagnostics');
 assert.match(d.field.description,/Не устанавливайте без необходимости/);
 assert.equal(f.params.find(p=>p.param.name==='lampautils_installer_glass_test').field.name,'Lampa tvOS Glass');
});
test('theme catalog has no displayed author or fork credit in its description',()=>{
  const f=fixture(),p=f.params.find(p=>p.param.name==='lampautils_installer_glass_test');
  assert.equal(p.field.description,'Тема оформления Lampa в стиле tvOS.');
  assert.match(src,/id:'glass_test', restart:true, name:'Lampa tvOS Glass', author:''/);
});

test('late registration refreshes stock Add only, does not navigate away from unrelated UI',()=>{
 for(const kind of ['add','other','dialog','store','custom_with_installed','pointer_moved','left','already']){
  let closed=0,opened=0,child={},root={parentNode:{},querySelector:q=>kind==='store'||kind==='custom_with_installed'&&q.includes('--store')?null:q.includes('.focus')&&kind==='pointer_moved'?{}:child};
  const line={params:{type:'installs'},last:kind==='other'?{}:child,render:()=>({contains:()=>true})};
  if(kind==='already')root.__lampautilsAttached=true;
  fixture({native:true,setup:L=>{
   L.Controller.enabled=()=>({name:kind==='dialog'?'modal':'extensions_line',controller:{link:line,back(){closed++;root.parentNode=null;}}});
   L.Extensions.render=()=>kind==='left'?null:root;L.Extensions.show=()=>opened++;
  }});
  assert.equal(closed,kind==='add'?1:0,kind);assert.equal(opened,closed,kind);
 }
});

test('two separate theme entries, only explicitly selected enabled, other retained untouched',()=>{
  for(const [id,url,rival] of [['glass_test',glass,duplicate],['glass_duplicate',duplicate,glass]]){
    const target={url,status:0,name:'Saved theme'},other={url:rival,status:0,privateSetting:'retain'},unrelated={url:parser,status:1};
    const f=fixture({local:[other,unrelated,target],cached:[{url:rival,status:1}]});
    f.open(id);assert.equal(f.added.length,0);assert.equal(target.status,0);f.confirm();
    assert.equal(target.status,1);assert.deepEqual(other,{url:rival,status:0,privateSetting:'retain'});
    assert.equal(unrelated.status,1);assert.equal(f.pushed.length,0);assert.equal(f.reloads,1);
  }
});
test('opposite local, CUB or queued theme blocks either installation without changing status',()=>{
  for (const [id,rival,alias,channel] of [
    ['glass_duplicate',glass,'https://raw.githubusercontent.com/thenem1roff/lampautils/refs/heads/main/lampa-tv-os-glass.js?x=1','stable'],
    ['glass_test',duplicate,'https://github.com/thenem1roff/lampautils/blob/b574968e/lampa-tv-os-glass-duplicate.js','duplicate']]){
    for(const opts of [{local:[{url:alias,status:1}]},{local:[{url:rival,status:'0'}]},
        {remote:[{url:alias,status:1}],signed:true,fresh:true},{awaits:[alias]},{loaded:[alias]},
        {globals:{__LAMPAGLASS_TEST_TOPNAV__:true,__LAMPAGLASS_ACTIVE_CHANNEL__:channel==='duplicate'?'duplicate':undefined}}]){
      const f=fixture(opts),before=JSON.stringify(f.local);
      f.open(id);
      assert.equal(f.menus.length,0,JSON.stringify(opts));assert.equal(f.added.length,0);assert.equal(f.reloads,0);
      assert.equal(JSON.stringify(f.local),before);assert.match(f.messages.at(-1),/отключите|ещё загружена/);
    }
  }
});
test('disabled local rival may have stale runtime: restart is required before switching',()=>{
  const rival={url:glass,status:0};
  const f=fixture({local:[rival],loaded:[glass]});f.open('glass_duplicate');
  assert.match(f.messages.at(-1),/Перезапустите/);assert.equal(f.added.length,0);
  const next=fixture({local:[rival]});next.open('glass_duplicate');next.confirm();
  assert.equal(next.reloads,1);assert.equal(rival.status,0);assert.deepEqual(next.added.map(p=>p.url),[duplicate]);
});
test('rival enabled while confirmation is open is detected before save',()=>{
  const rival={url:glass,status:0};const f=fixture({local:[rival]});
  f.open('glass_duplicate');rival.status=1;f.confirm();
  assert.equal(f.added.length,0);assert.equal(f.reloads,0);assert.equal(rival.status,1);
});
test('durable storage including both active themes rejects restart and restores requested entry',async()=>{
  for(const reserved of [false,true]){
    const target={url:duplicate,status:0},rival={url:glass,status:0};
    const both=JSON.stringify([{url:duplicate,status:1},{url:'http://raw.githubusercontent.com/thenem1roff/lampautils/main/lampa-tv-os-glass.js',status:1}]);
    const f=fixture({local:[target,rival],readDisk:()=>reserved?null:both,setup:L=>{
      if(reserved)L.Cache={getData:()=>Promise.resolve({key:'plugins',value:both})};
    }});
    f.open('glass_duplicate');f.confirm();await Promise.resolve();
    assert.equal(f.reloads,0);assert.equal(target.status,0);assert.equal(rival.status,0);assert.equal(f.pushed.length,0);
    assert.match(f.messages.at(-1),/Перезапуск отменён/);
  }
});
test('authenticated CUB cache-only failure cannot enable a theme, but non-theme install still works',()=>{
  const f=fixture({signed:true,remote:[],cached:[]});
  f.open('glass_test');assert.equal(f.added.length,0);assert.equal(f.menus.length,0);
  assert.match(f.messages.at(-1),/актуальный список расширений CUB/);assert.equal(f.storageWatches,0);
  f.open('diagnostics');f.confirm();assert.deepEqual(f.added.map(p=>p.url),[diagnostics]);
});
test('fresh authenticated CUB is rechecked at confirmation and no old observer leaks',()=>{
  const f=fixture({signed:true,fresh:true,remoteList:n=>n===1?[]:[{url:glass,status:1}]});
  f.open('glass_duplicate');assert.equal(f.menus.length,1);assert.equal(f.storageWatches,0);
  f.confirm();assert.equal(f.accountCalls,2);assert.equal(f.storageWatches,0);
  assert.equal(f.added.length,0);assert.match(f.messages.at(-1),/отключите/);
  const ok=fixture({signed:true,fresh:true});ok.open('glass_duplicate');ok.confirm();
  assert.equal(ok.accountCalls,2);assert.equal(ok.reloads,1);assert.equal(ok.pushed.length,0);assert.equal(ok.storageWatches,0);
});
test('already loaded channel guard identifies stable and duplicate separately without registry',()=>{
  for(const [id,channel] of [['glass_test',undefined],['glass_duplicate','duplicate']]){
    const f=fixture({globals:{__LAMPAGLASS_TEST_TOPNAV__:true,__LAMPAGLASS_ACTIVE_CHANNEL__:channel}});
    f.open(id);assert.equal(f.added.length,0);assert.equal(f.menus.length,0);assert.match(f.messages.at(-1),/Уже загружен/);
  }
});
test('legacy theme is an explicit duplicate conflict, no implicit disabling',()=>{
  const old={url:'https://thenem1roff.github.io/lampautils/lampa-glass.js',status:1};const f=fixture({local:[old]});
  f.open('glass_duplicate');assert.equal(f.menus.length,0);assert.equal(f.added.length,0);assert.equal(old.status,1);
});

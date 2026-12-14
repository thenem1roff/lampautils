/* Mock tests for installer API integration (not an Electron/Lampa UI test). */
const {test} = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const src = fs.readFileSync(require('node:path').join(__dirname,'..','installer.js'),'utf8');
const parser = 'https://thenem1roff.github.io/lampautils/autoparser.js';
const oldGlassUrl = 'https://thenem1roff.github.io/lampautils/lampa-glass.js';
const glassUrl = 'https://thenem1roff.github.io/lampautils/lampa-tv-os-glass.js';
const proxy = 'https://thenem1roff.github.io/lampautils/tmdb-auto-proxy.js';
const diagnostics = 'https://thenem1roff.github.io/lampautils/diagnostics.js';
const tmdb = 'https://cub.best/plugin/tmdb-proxy';
function fixture(opts={}) {
  const local=(opts.local||[]).slice(), added=[], pushed=[], params={}, buttons=[], messages=[];
  let menu, controller='settings_component', ready, reloads=0;
  const Lampa={
    SettingsApi:{addComponent(){},addParam(p){buttons.push(p.field.name);params[p.param.name.split('_').pop()]=p.onChange;}},
    Plugins:{get:()=>local.slice(),add(p){if(opts.failUrl===p.url)throw new Error('test failure');local.push(p);added.push(p);},save(){},push(p){pushed.push(p);},awaits:()=>opts.awaits||[],loaded:()=>opts.loaded||[]},
    Select:{show(m){menu=m;}}, Controller:{enabled:()=>({name:controller}),toggle(n){controller=n;}},
    Noty:{show(m){messages.push(m);}}, Storage:{get:()=>opts.cached||[]}, Account:{Api:{plugins(cb){cb(opts.remote||[]);}}},
    Listener:{follow(k,fn){ready=fn;}}
  };
  const window={Lampa,appready:opts.appready!==false,location:{reload(){reloads++;}}};
  const context=vm.createContext({window,console,setTimeout,clearTimeout});
  vm.runInContext(src,context);
  return {buttons,local,added,pushed,params,messages,window,context,ready:()=>ready({type:'ready'}),get reloads(){return reloads;},get controller(){return controller;},get menu(){return menu;},open(mode){params[mode]();},select(key){menu.onSelect(menu.items.find(x=>x[key]));},confirm(){this.select('ok');}};
}
function selectAll(f) {
  f.open('choose');
  for (const item of f.menu.items) if (item.checkbox) item.checked=true;
  f.select('install');
}
test('base installation comes first, followed only by plugin selection',()=>{
  assert.deepEqual(fixture().buttons,['Установить базовые','Выбрать плагины']);
});
test('catalog contains four supported plugins and installs once',()=>{
  const f=fixture();selectAll(f);f.confirm();
  assert.deepEqual(f.added.map(x=>x.url),[parser,glassUrl,diagnostics,'https://lampaplugins.github.io/store/pavelpikta/torrserver-settings.js']);
  selectAll(f);assert.equal(f.added.length,4);assert.match(f.messages.at(-1),/нет подходящих/);
});
test('base installation contains only AutoParser and new theme',()=>{
  const f=fixture();f.open('required');f.confirm();assert.deepEqual(f.added.map(x=>x.url),[parser,glassUrl]);
});
test('selection starts empty and detects installed aliases',()=>{
  const f=fixture({local:[{url:'https://raw.githubusercontent.com/thenem1roff/lampautils/main/autoparser.js?x=1',status:1}],remote:[{url:'https://cub.black/plugin/tmdb-proxy',status:1}]});
  f.open('choose');assert.deepEqual(Array.from(f.menu.items.filter(x=>x.checked),x=>x.id),[]);
  selectAll(f);f.confirm();assert.equal(f.added.length,3);
});
test('disabled local Glass needs explicit selection',()=>{
  const f=fixture({local:[{url:glassUrl,status:0}]});
  f.open('choose');const item=f.menu.items.find(x=>x.id==='glass_test');
  assert.equal(item.checked,false);item.checked=true;f.select('install');f.confirm();
  assert.equal(f.pushed.length,1);assert.equal(f.local[0].status,1);assert.ok(!f.added.some(x=>x.url===glassUrl));
});
test('cancel does not install',()=>{
  const f=fixture();f.open('required');f.menu.onSelect(f.menu.items[1]);assert.equal(f.added.length,0);
});
test('waits for appready and registers once',()=>{
  const f=fixture({appready:false});assert.equal(Object.keys(f.params).length,0);f.ready();assert.equal(f.buttons.length,2);vm.runInContext(src,f.context);assert.equal(f.buttons.length,2);
});
test('upgrade offers only AutoParser with existing base plugins and preserves legacy settings',()=>{
  for(const url of ['https://lampame.github.io/main/pubtorr.js','http://lampame.github.io/main/pubtorr/pubtorr.js?v=1']){
    const legacy={url,status:1};
    const f=fixture({local:[legacy,{url:glassUrl,status:1}]});
    f.open('required');assert.equal(f.menu.items[0].subtitle,'AutoParser');f.confirm();
    assert.deepEqual(f.added.map(p=>p.url),[parser]);assert.equal(legacy.status,1);
    assert.ok(f.menu.items.some(p=>p.subtitle?.includes('отключите')));
  }
});
test('AutoParser starts unchecked and is not duplicated via CUB or runtime',()=>{
  const f=fixture();f.open('choose');
  assert.ok(f.menu.items.some(p=>p.title==='AutoParser' && p.checkbox && !p.checked));
  const synced=fixture({remote:[{url:parser,status:1}]});
  const loaded=fixture();loaded.window.lampautils_autoparser=true;
  for(const g of [synced,loaded]){
    g.open('required');g.confirm();assert.deepEqual(g.added.map(p=>p.url),[glassUrl]);
  }
});

test('new theme starts unchecked and can be installed on its own',()=>{
  const f=fixture();f.open('choose');
  const glass=f.menu.items.find(x=>x.id==='glass_test');
  assert.equal(glass.checked,false);
  for(const item of f.menu.items) if(item.checkbox) item.checked=item===glass;
  f.select('install');f.confirm();
  assert.deepEqual(f.added.map(x=>x.url),[glassUrl]);
  const loaded=fixture();loaded.window.__LAMPAGLASS_TEST_TOPNAV__=true;loaded.open('choose');
  assert.equal(loaded.menu.items.find(x=>x.id==='glass_test').checkbox,false);
});

function installOnly(f,ids){
  f.open('choose');
  for(const item of f.menu.items) if(item.checkbox)item.checked=ids.includes(item.id);
  f.select('install');f.confirm();
}
test('result reloads once only on Done for restart-required installs',()=>{
  for(const ids of [['glass_test'],['parser','glass_test']]){
    const f=fixture();installOnly(f,ids);
    assert.equal(f.reloads,0);
    assert.equal(f.menu.items.find(x=>x.done).subtitle,'Приложение перезагрузится');
    f.menu.onSelect(f.menu.items[0]);assert.equal(f.reloads,0);
    f.select('done');f.select('done');assert.equal(f.reloads,1);
  }
});
test('hot-load plugins return to settings without restarting',()=>{
  for(const ids of [['parser'],['ts'],['diagnostics'],['parser','ts']]){
    const f=fixture();installOnly(f,ids);
    assert.equal(f.menu.items.find(x=>x.done).subtitle,'Вернуться назад');
    f.select('done');assert.equal(f.reloads,0);assert.equal(f.controller,'settings_component');
  }
});
test('enabling disabled Glass requires restart',()=>{
  const f=fixture({local:[{url:glassUrl,status:0}]});installOnly(f,['glass_test']);
  assert.equal(f.pushed.length,1);f.select('done');assert.equal(f.reloads,1);
});
test('already installed or failed restart-required plugin does not trigger restart',()=>{
  const f=fixture({local:[{url:glassUrl,status:1}]});installOnly(f,['parser','glass_test']);
  f.select('done');assert.equal(f.reloads,0);
  const g=fixture({failUrl:glassUrl});installOnly(g,['parser','glass_test']);
  assert.equal(g.menu.items.find(x=>x.done).subtitle,'Вернуться назад');g.select('done');assert.equal(g.reloads,0);
});
test('Back on result does not restart',()=>{
  const f=fixture();installOnly(f,['glass_test']);f.menu.onBack();assert.equal(f.reloads,0);
});

test('old theme is absent from catalog and only canonical theme URL is installed',()=>{
  const retiredUrl=glassUrl.replace('lampa-tv-os-glass.js','glass-'+'test.js');
  const f=fixture({local:[{url:oldGlassUrl,status:1},{url:retiredUrl,status:1}]});
  f.open('choose');assert.equal(f.menu.items.some(x=>x.title==='Lampa Glass'),false);
  assert.equal(f.menu.items.find(x=>x.id==='glass_test').checkbox,true);
  f.open('required');f.confirm();assert.deepEqual(f.added.map(x=>x.url),[parser,glassUrl]);
  assert.equal(f.local[0].status,1);
});
test('diagnostics is optional and old active theme is not removed automatically',()=>{
  const f=fixture({local:[{url:oldGlassUrl,status:1}]});
  f.open('choose');assert.equal(f.menu.items.find(x=>x.id==='diagnostics').checked,false);
  f.open('required');f.confirm();assert.ok(f.menu.items.some(x=>x.title==='Старый Lampa Glass ещё активен'));
  assert.equal(f.local[0].status,1);
});
test('installer uses native settings placement after Plugins',()=>{
  assert.match(src,/component:COMPONENT,name:'LampaUtils',after:'plugins'/);
});

test('removed proxy plugins are absent and existing installations are preserved',()=>{
  const existing=[{url:tmdb,status:1},{url:proxy,status:0}];
  const f=fixture({local:existing});
  f.open('choose');assert.equal(f.menu.items.some(x=>/TMDB/i.test(x.title)),false);
  f.open('required');f.confirm();assert.deepEqual(f.added.map(x=>x.url),[parser,glassUrl]);
  assert.deepEqual(f.local.slice(0,2),existing);assert.equal(f.local[0].status,1);assert.equal(f.local[1].status,0);
});
test('all selectable plugins are unchecked on every open and empty selection changes nothing',()=>{
  const f=fixture();f.open('choose');
  assert.equal(f.menu.items.filter(x=>x.checkbox).length,4);
  assert.ok(f.menu.items.every(x=>!x.checked));
  f.select('install');assert.equal(f.added.length,0);assert.match(f.messages.at(-1),/нет подходящих/);
  f.open('choose');f.menu.items.find(x=>x.id==='parser').checked=true;
  f.menu.onBack();f.open('choose');assert.ok(f.menu.items.every(x=>!x.checked));
  assert.equal(f.added.length,0);assert.equal(f.pushed.length,0);assert.equal(f.reloads,0);
});

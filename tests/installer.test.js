/* Mock tests for installer API integration (not an Electron/Lampa UI test). */
const {test} = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const src = fs.readFileSync(require('node:path').join(__dirname,'..','installer.js'),'utf8');
const parser = 'https://thenem1roff.github.io/lampautils/autoparser.js';
const iface = 'https://bywolf88.github.io/lampa-plugins/interface_mod.js';
const size = 'https://nb557.github.io/plugins/fix_size.js';
const tmdb = 'https://cub.best/plugin/tmdb-proxy';
function fixture(opts={}) {
  const local=(opts.local||[]).slice(), added=[], pushed=[], params={}, buttons=[], messages=[];
  let menu, controller='settings_component', ready;
  const Lampa={
    SettingsApi:{addComponent(){},addParam(p){buttons.push(p.field.name);params[p.param.name.split('_').pop()]=p.onChange;}},
    Plugins:{get:()=>local.slice(),add(p){local.push(p);added.push(p);},save(){},push(p){pushed.push(p);},awaits:()=>opts.awaits||[],loaded:()=>opts.loaded||[]},
    Select:{show(m){menu=m;}}, Controller:{enabled:()=>({name:controller}),toggle(n){controller=n;}},
    Noty:{show(m){messages.push(m);}}, Storage:{get:()=>opts.cached||[]}, Account:{Api:{plugins(cb){cb(opts.remote||[]);}}},
    Listener:{follow(k,fn){ready=fn;}}
  };
  const window={Lampa,appready:opts.appready!==false,fix_size_plugin:opts.fixFlag};
  const context=vm.createContext({window,console,setTimeout,clearTimeout});
  vm.runInContext(src,context);
  return {buttons,local,added,pushed,params,messages,window,context,ready:()=>ready({type:'ready'}),get menu(){return menu;},open(mode){params[mode]();},select(key){menu.onSelect(menu.items.find(x=>x[key]));},confirm(){this.select('ok');}};
}
function selectAll(f) {
  f.open('choose');
  for (const item of f.menu.items) if (item.checkbox) item.checked=true;
  f.select('install');
}
test('base installation comes first, followed only by plugin selection',()=>{
  assert.deepEqual(fixture().buttons,['Установить базовые','Выбрать плагины']);
});
test('clean installation registers eight unique URLs through the native API',()=>{
  const f=fixture();selectAll(f);f.confirm();assert.equal(f.added.length,8);assert.equal(new Set(f.added.map(x=>x.url)).size,8);assert.equal(f.added[0].url,parser);assert.equal(f.added[1].url,iface);assert.ok(f.added.every(x=>x.status===1));
  selectAll(f);assert.equal(f.added.length,8);assert.match(f.messages.at(-1),/нет подходящих/);
});
test('selection defaults include six, leaves TMDB proxy unchecked',()=>{
  const f=fixture();f.open('choose');assert.equal(f.menu.items.filter(x=>x.checked).length,6);assert.equal(f.menu.items.find(x=>x.id==='tmdb').checked,false);f.select('install');f.confirm();assert.equal(f.added.length,6);assert.ok(!f.added.some(x=>x.url===tmdb));
});
test('existing Fix Size, parser alias, CUB mirror and conflicting interface are skipped',()=>{
  const f=fixture({local:[{url:size,status:1},{url:'https://raw.githubusercontent.com/thenem1roff/lampautils/main/autoparser.js?x=1',status:1},{url:'https://lampaplugins.github.io/store/interface_mod.js',status:1}],remote:[{url:'https://cub.black/plugin/tracks',status:1}]});selectAll(f);f.confirm();assert.equal(f.added.length,4);assert.ok(!f.added.some(x=>[parser,iface,size].includes(x.url)));
});
test('base set contains exactly the user specified plugins',()=>{
  const f=fixture();f.open('required');f.confirm();assert.deepEqual(f.added.map(x=>x.url),[parser,iface]);
});
test('disabled local plugin only enabled by explicit choice',()=>{
  const f=fixture({local:[{url:size,status:0}]});f.open('choose');const item=f.menu.items.find(x=>x.id==='size');assert.equal(item.checked,false);item.checked=true;f.select('install');f.confirm();assert.equal(f.pushed.length,1);assert.equal(f.local[0].status,1);assert.ok(!f.added.some(x=>x.url===size));
});
test('cancel does not install',()=>{
  const f=fixture();f.open('required');f.menu.onSelect(f.menu.items[1]);assert.equal(f.added.length,0);
});
test('waits for appready and registers once',()=>{
  const f=fixture({appready:false});assert.equal(Object.keys(f.params).length,0);f.ready();assert.equal(f.buttons.length,2);vm.runInContext(src,f.context);assert.equal(f.buttons.length,2);
});
test('runtime Fix Size flag prevents duplicate registration',()=>{
  const f=fixture({fixFlag:true});selectAll(f);f.confirm();assert.equal(f.added.length,7);assert.ok(!f.added.some(x=>x.url===size));
});
test('raw Github URLs are recognized',()=>{
  const f=fixture({local:[{url:'https://raw.githubusercontent.com/nb557/plugins/refs/heads/main/fix_size.js',status:1}]});selectAll(f);f.confirm();assert.ok(!f.added.some(x=>x.url===size));
});

test('catalog replaces Podborki with Tweaks & Tricks',()=>{
  const f=fixture();selectAll(f);f.confirm();
  assert.ok(f.added.some(x=>x.url==='http://skaztv.online/js/tricks.js'));
  assert.ok(!f.added.some(x=>x.url==='https://lampaplugins.github.io/store/p.js'));
});
test('existing Tweaks & Tricks is not duplicated and Podborki is not silently removed',()=>{
  const f=fixture({local:[{url:'http://skaztv.online/js/tricks.js',status:1},{url:'https://lampaplugins.github.io/store/p.js',status:1}]});
  selectAll(f);f.confirm();
  assert.equal(f.added.length,7);
  assert.ok(!f.added.some(x=>x.url.includes('/tricks.js')));
  assert.ok(f.local.some(x=>x.url==='https://lampaplugins.github.io/store/p.js'));
});

test('HTTPS Skaz URL is recognized as the installed plugin',()=>{
  const f=fixture({local:[{url:'https://skaztv.online/js/tricks.js',status:1}]});
  selectAll(f);f.confirm();assert.equal(f.added.length,7);
  assert.ok(!f.added.some(x=>x.url==='http://skaztv.online/js/tricks.js'));
});
test('old Tricks source is flagged as an alternative and not installed alongside',()=>{
  const f=fixture({local:[{url:'https://andreyurl54.github.io/diesel5/tricks.js',status:1}]});
  f.open('choose');const item=f.menu.items.find(x=>x.id==='tricks');
  assert.match(item.subtitle,/Другая версия/);assert.equal(item.checkbox,false);
  selectAll(f);f.confirm();assert.equal(f.added.length,7);
});

test('upgrade offers only AutoParser with existing base plugins and preserves legacy settings',()=>{
  for(const url of ['https://lampame.github.io/main/pubtorr.js','http://lampame.github.io/main/pubtorr/pubtorr.js?v=1']){
    const legacy={url,status:1};
    const f=fixture({local:[legacy,{url:iface,status:1}]});
    f.open('required');assert.equal(f.menu.items[0].subtitle,'AutoParser');f.confirm();
    assert.deepEqual(f.added.map(p=>p.url),[parser]);assert.equal(legacy.status,1);
    assert.ok(f.menu.items.some(p=>p.subtitle?.includes('отключите')));
  }
});
test('AutoParser is selected in catalog and not duplicated via CUB or runtime',()=>{
  const f=fixture();f.open('choose');
  assert.ok(f.menu.items.some(p=>p.title==='AutoParser' && p.checked));
  const synced=fixture({remote:[{url:parser,status:1}]});
  const loaded=fixture();loaded.window.lampautils_autoparser=true;
  for(const g of [synced,loaded]){
    g.open('required');g.confirm();assert.deepEqual(g.added.map(p=>p.url),[iface]);
  }
});

test('Lampa Glass is opt-in and can be installed on its own',()=>{
  const f=fixture();f.open('choose');
  const glass=f.menu.items.find(x=>x.id==='glass');
  assert.equal(glass.checked,false);
  for(const item of f.menu.items) if(item.checkbox) item.checked=item===glass;
  f.select('install');f.confirm();
  assert.deepEqual(f.added.map(x=>x.url),['https://thenem1roff.github.io/lampautils/lampa-glass.js']);
  const loaded=fixture();loaded.window.lampaGlassLoaded=true;loaded.open('choose');
  assert.equal(loaded.menu.items.find(x=>x.id==='glass').checkbox,false);
});

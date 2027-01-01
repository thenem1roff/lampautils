/* Integration of the optional session journal with Glass, the manual TASK and QR. */
const {withTestTask}=require('./fixtures/with-test-task');
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const theme=read('lampa-tv-os-glass.js');
const diag=read('diagnostics.js');
const codec=new Function(read('diagnostics-qr-codec.js')+';return diagnosticQRCodec();')();
function fixture(){
  const buttons={},player={},notes=[],menus=[],modals=[],areas=[],packets=[],copied=[];
  let controller='settings_component',runs=0;
  const name={};
  const Lampa={
    SettingsApi:{addComponent(){},addParam:item=>{buttons[item.param.name]=item;}},
    Player:{listener:{follow:(key,fn)=>{player[key]=fn;}}},
    Controller:{enabled:()=>({name:controller}),toggle:n=>{controller=n;}},
    Select:{show:m=>{menus.push(m);controller='select';}},
    Modal:{open:m=>{modals.push(m);controller='modal';},close:()=>{controller='settings_component';}},
    Noty:{show:m=>notes.push(m)},Platform:{screen:()=>true},
    Storage:{get:(k,d)=>d},Listener:{follow(){}},Activity:{active:()=>({component:'main'})}
  };
  const doc={querySelector:s=>s.includes('diagnostics_errors')?{querySelector:()=>name}:null,
    createElement(tag){
      const el={style:{},setAttribute(){},addEventListener(){},getContext:()=>({fillRect(){}})};
      if(tag==='textarea')areas.push(el);
      return el;
    }};
  const win={Lampa,innerWidth:1920,innerHeight:1080,navigator:{userAgent:'Tizen PRIVATE',
    clipboard:{writeText:s=>{copied.push(JSON.parse(s));return {then:f=>f()};}}},
    $:()=>({append(){return this;}}),setTimeout:()=>1,clearTimeout(){}};
  function install(){
    const script=withTestTask(diag)
      .replace('codec.draw(canvas,parts[index]);','packets.push(parts[index]);');
    new Function('window','document','testRun','packets',script)(win,doc,()=>({run:++runs}),packets);
  }
  function issue(line=23,read=()=>({})){
    const e=new TypeError('Cannot read properties of null PRIVATE');
    e.stack='TypeError: PRIVATE\n at fn (https://PRIVATE/lampa-tv-os-glass.js?api_key=PRIVATE:'+line+':4)\n@https://PRIVATE/app.js:1:2';
    win.__lampautilsGlassIssue('switchCardToBackdrop',e,'0.8.23 (бета)',read);
  }
  const action=key=>buttons['diagnostics_'+key].onChange();
  function select(index=0){const menu=menus.at(-1);menu.onSelect(menu.items[index]);}
  function decode(){
    const modal=modals.at(-1);
    while(packets.length<codec.parse(packets[0]).total)modal.buttons[1].onSelect();
    return JSON.parse(codec.unpack(packets.splice(0)));
  }
  return {install,issue,action,select,decode,win,doc,menus,modals,areas,notes,player,copied,name,
    runs:()=>runs,controller:()=>controller};
}

test('all named reportGlassIssue call sites are accepted; arbitrary names remain private',()=>{
  const sites=new Set();
  for(const m of theme.matchAll(/reportGlassIssue\(\s*([^,\n]+)/g)){
    for(const literal of m[1].matchAll(/'([^']+)'/g))sites.add(literal[1]);
  }
  assert.ok(sites.size>=42);assert.ok(sites.has("paintStandardPoster"));assert.ok(!sites.has("switchCardToBackdrop"));
  for(const site of sites){
    const f=fixture();f.install();
    f.win.__lampautilsGlassIssue('PRIVATE',new Error('PRIVATE'),'0.8.48');
    f.win.__lampautilsGlassIssue(site,new Error('PRIVATE'),'0.8.48');
    f.action('errors');assert.equal(f.menus.at(-1)?.items.length,1,site);
    f.select();assert.doesNotMatch(f.areas[0].value,/PRIVATE/);
  }
});
test('repeated errors retain only the first safe snapshot, defer the notice and export only the selection',()=>{
  const f=fixture();f.install();f.install();
  const raw={profile:'min',card_id:'42',media_type:'movie',source:'tmdb',section:'PRIVATE',url:'PRIVATE'};
  f.player.start();f.issue(23,()=>raw);raw.card_id='43';
  let reads=0;
  for(let i=0;i<100;i++)f.issue(23,()=>{reads++;return raw;});
  assert.equal(reads,0);assert.deepEqual(f.notes,[]);
  f.player.destroy();assert.equal(f.notes.length,1);
  f.issue(24);assert.equal(f.notes.length,1);
  assert.equal(f.name.textContent,'Журнал ошибок (2)');
  f.action('errors');f.select(1);
  assert.match(f.areas[0].value,/movie \/ 42/);
  assert.equal(f.modals[0].buttons[0].name,'Передать через QR');
  f.modals[0].buttons[0].onSelect();
  const item=f.decode();
  assert.equal(item.context.profile,'min');assert.match(f.areas[0].value,/Минимальный/);
  assert.equal(item.count,101);assert.equal(item.context.card_id,'42');
  assert.equal(item.context.screen,'Tizen');assert.deepEqual(item.frames,['23:4']);
  assert.doesNotMatch(JSON.stringify(item)+f.areas[0].value,/PRIVATE|api_key|https:/);
  assert.equal(f.runs(),0);
  f.modals.at(-1).onBack();f.menus.at(-1).onBack();
  assert.equal(f.controller(),'settings_component');
});

test('journal is capped, clearing requires confirmation and leaves the manual report intact',()=>{
  const f=fixture();f.install();f.action('capture');
  for(let n=1;n<=32;n++)f.issue(n);
  f.action('errors');assert.equal(f.menus.at(-1).items.length,30);
  assert.match(f.menus.at(-1).items[29].title,/№3 /);
  f.menus.at(-1).onBack();
  f.action('clear_errors');f.select(0);
  assert.equal(f.name.textContent,'Журнал ошибок (30)');
  f.action('errors');f.select();f.modals.at(-1).buttons[0].onSelect();
  assert.equal(f.decode().test,'glass-error-1');
  f.modals.at(-1).onBack();f.menus.at(-1).onBack();
  f.action('clear_errors');f.select(1);
  assert.equal(f.name.textContent,'Журнал ошибок (0)');
  f.action('qr');assert.equal(f.decode().result.run,1);
  f.action('copy');assert.equal(f.copied[0].result.run,1);assert.equal(f.runs(),1);
  const next=fixture();next.install();next.action('errors');assert.equal(next.menus.length,0);
});

test('theme handles a broken card in isolation with or without diagnostics, in either load order',()=>{
  for(const first of [true,false]){
    const f=fixture();
    if(first)f.install();
    const script=theme.replace('    var startupRequested = false','    window.processCards = processCards; var startupRequested = false');
    new Function('window','document','Lampa',script)(f.win,f.doc,f.win.Lampa);
    let visited=0;
    const broken={nodeType:1,classList:{contains:()=>false},querySelector(){throw new TypeError('PRIVATE');},
      card_data:{id:123,media_type:'tv',source:'tmdb',title:'PRIVATE'}};
    const normal={classList:{contains:()=>false},card_data:{id:345,media_type:'movie',source:'tmdb'},querySelector(){visited++;return null;}};
    const run=()=>f.win.processCards({querySelectorAll:()=>[broken,normal]});
    if(!first){run();assert.equal(f.notes.length,0);f.install();}
    run();assert.equal(visited,first?1:2);
    assert.equal(f.notes.length,1);
    f.action('errors');f.select();assert.match(f.areas[0].value,/tv \/ 123/);
    assert.doesNotMatch(f.areas[0].value,/PRIVATE/);
  }
});

test('cinematic-only Glass omits retired classic metrics, older snapshots remain readable',()=>{
  const current=fixture();current.install();
  current.win.__lampautilsGlassIssue('mountHome',new Error('test'),'0.9.0',()=>({logo_queue:2,source:'cub',profile:'min'}));
  current.action('errors');current.select();
  assert.doesNotMatch(current.areas[0].value,/Горизонтальные|Режим изображений|очереди постеров/);
  assert.match(current.areas[0].value,/Логотипов — 2/);
  current.modals[0].buttons[0].onSelect();
  const raw=current.decode().context;
  for(const field of ['image_mode','horizontal','poster_queue'])assert.ok(!(field in raw));
  const old=fixture();old.install();
  old.issue(25,()=>({image_mode:'backdrop',horizontal:true,poster_queue:3,logo_queue:1}));
  old.action('errors');old.select();
  assert.match(old.areas[0].value,/backdrop · Горизонтальные — да/);
  assert.match(old.areas[0].value,/В очереди постеров — 3 · Логотипов — 1/);
  old.modals[0].buttons[0].onSelect();const saved=old.decode().context;
  assert.equal(saved.image_mode,'backdrop');assert.equal(saved.horizontal,true);assert.equal(saved.poster_queue,3);
});

/* Diagnostics shell: manual invocation, async completion, timeout and copying. */
const {withTestTask}=require('./fixtures/with-test-task');
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','diagnostics.js'),'utf8');
function fixture(run,withTheme=false){
  let tasks=[], notices=[], copied=[], timers=[], cleanups=[], component, settingsOpen;
  const calls=[], themeParams=withTheme?[{param:{name:'agnative_open_service'}}]:[];
  const Lampa={Settings:{create:(name,params)=>calls.push({name,params}),listener:{follow:(name,fn)=>{if(name==='open')settingsOpen=fn;}}},SettingsApi:{addComponent:c=>component=c,addParam:p=>{tasks.push(p);if(p.component==='agnative')themeParams.push(p);},getParam:name=>name==='agnative'?themeParams:undefined},Noty:{show:m=>notices.push(m)}};
  const window={Lampa,navigator:{clipboard:{writeText:t=>{copied.push(JSON.parse(t));return {then:ok=>ok()};}}},
    setTimeout:fn=>{timers.push(fn);return timers.length;},clearTimeout:()=>{}};
  const document={querySelectorAll:()=>['about','enable','agnative_open_service','agnative_open_diagnostics'].map(name=>({getAttribute:()=>name}))};
  let code=source;
  if(run) code=withTestTask(code);
  new Function('window','document','testRun',code)(window,document,run);
  return {tasks,notices,copied,timers,component,settingsOpen,calls,themeParams,window,document,collect:()=>tasks.find(p=>p.param.name==='diagnostics_capture').onChange(),copy:()=>tasks.find(p=>p.param.name==='diagnostics_copy').onChange(),view:()=>tasks.find(p=>p.param.name==='diagnostics_view').onChange()};
}
test('two journal and four manual buttons with no task or timer at startup',()=>{
  let count=0;const f=fixture(()=>++count);
  assert.equal(f.component.name,'Диагностика');assert.deepEqual(f.tasks.map(t=>t.param.name),
    ['diagnostics_errors','diagnostics_clear_errors','diagnostics_capture','diagnostics_copy','diagnostics_view','diagnostics_qr']);
  assert.equal(count,0);assert.equal(f.timers.length,0);
  f.copy();f.view();f.tasks.find(p=>p.param.name==='diagnostics_qr').onChange();assert.equal(f.copied.length,0);
  f.collect();f.copy();f.copy();assert.equal(count,1);
  assert.equal(f.copied.length,2);assert.equal(f.copied[0].result,1);
});
test('async task prevents duplicates and runs cleanup',()=>{
  let resolve,count=0,cleaned=0;
  const f=fixture(ctx=>{count++;ctx.log('started');ctx.onCleanup(()=>cleaned++);return {then:ok=>{resolve=ok;}};});
  f.collect();f.collect();f.copy();assert.equal(count,1);assert.equal(f.copied.length,0);
  resolve({fps:60});f.copy();assert.equal(cleaned,1);
  assert.equal(f.copied[0].status,'ok');assert.equal(f.copied[0].result.fps,60);assert.deepEqual(f.copied[0].log,['started']);
});
test('timeout preserves partial log and ignores late result',()=>{
  let resolve,cleaned=0;
  const f=fixture(ctx=>{ctx.log('partial');ctx.onCleanup(()=>cleaned++);return {then:ok=>{resolve=ok;}};});
  f.collect();f.timers[0]();resolve({late:true});f.copy();
  assert.equal(cleaned,1);assert.equal(f.copied[0].status,'timeout');assert.deepEqual(f.copied[0].log,['partial']);
});
test('exception becomes copyable error report',()=>{
  const f=fixture(()=>{throw new TypeError('secret URL');});f.collect();f.copy();
  assert.equal(f.copied[0].status,'error');assert.deepEqual(f.copied[0].result,{error:'TypeError'});
});
test('current task is identified without depending on its implementation',()=>{
  const f=fixture(()=>({ok:true}));f.collect();f.copy();
  assert.equal(f.copied[0].status,'ok');
  assert.equal(f.copied[0].test,source.match(/var TASK = \{\s*id: '([^']+)'/)[1]);
});

function copyFixture(opts={}){
  const actions=[],notices=[],writes=[],modals=[],areas=[];
  let runCount=0, controller='settings_component',reject, inGesture=false, execCalls=0;
  function element(tag){
    const e={tag,style:{},value:'',scrollTop:0,clientHeight:400,events:{},parentNode:null,setAttribute(){},addEventListener(n,f){this.events[n]=f;},
      focus(){this.focused=true;},select(){this.selected=true;},setSelectionRange(a,b){this.range=[a,b];}};
    if(tag==='textarea')areas.push(e);
    return e;
  }
  const doc={createElement:element,body:{appendChild(e){e.parentNode=this;},removeChild(e){e.parentNode=null;}},
    execCommand(cmd){assert.equal(cmd,'copy');execCalls++;assert.equal(inGesture,true);return !!opts.execOK;}};
  const Lampa={SettingsApi:{addComponent(){},addParam:p=>actions.push(p)},Noty:{show:m=>notices.push(m)},
    Platform:{screen:kind=>kind==='tv'&&!!opts.tv},Controller:{enabled:()=>({name:controller}),toggle:n=>controller=n},
    Modal:{open:p=>{modals.push(p);controller='modal';},close:()=>{controller='settings_component';}}};
  const nav={userAgent:opts.ua||'Mozilla/5.0 (Macintosh; Intel Mac OS X)',platform:'MacIntel',maxTouchPoints:opts.touch===undefined?5:opts.touch};
  if(!opts.noClipboard)nav.clipboard={writeText(text){assert.equal(inGesture,true);writes.push(text);return {then(ok,fail){if(opts.reject)reject=fail;else ok();}};}};
  const win={Lampa,navigator:nav,$:()=>({append(){return this;}}),setTimeout:()=>1,clearTimeout(){}};
  const code=withTestTask(source);
  new Function('window','document','testRun',code)(win,doc,()=>({run:++runCount}));
  function gesture(fn){inGesture=true;try{fn();}finally{inGesture=false;}}
  return {actions,notices,writes,modals,areas,collect:()=>actions.find(p=>p.param.name==='diagnostics_capture').onChange(),copy:()=>gesture(actions.find(p=>p.param.name==='diagnostics_copy').onChange),view:()=>gesture(actions.find(p=>p.param.name==='diagnostics_view').onChange),
    retry:()=>gesture(modals[0].buttons[0].onSelect),select:()=>gesture(modals[0].buttons[1].onSelect),
    reject:()=>reject(),execCount:()=>execCalls,runCount:()=>runCount};
}
test('iPad desktop user agent always shows complete selectable report even if API succeeds',()=>{
  const f=copyFixture();f.collect();f.copy();
  assert.equal(f.modals.length,1);assert.equal(f.areas[0].value,f.writes[0]);assert.equal(f.areas[0].readOnly,true);
  f.select();assert.deepEqual(f.areas[0].range,[0,f.writes[0].length]);
  assert.equal(f.runCount(),1);
});
test('iPad rejection never executes delayed fallback; retry uses fresh gesture and visible area',()=>{
  const f=copyFixture({reject:true,execOK:true});f.collect();f.copy();f.reject();
  assert.equal(f.execCount(),0);assert.equal(f.modals.length,1);
  f.retry();assert.equal(f.execCount(),1);assert.equal(f.areas.length,1);assert.equal(f.areas[0].selected,true);
  assert.equal(f.runCount(),1);
});
test('iPad without clipboard uses visible textarea in original gesture',()=>{
  const f=copyFixture({noClipboard:true,execOK:true});f.collect();f.copy();
  assert.equal(f.execCount(),1);assert.equal(f.modals.length,1);assert.equal(f.areas.length,1);
});
test('desktop success does not open modal and rejection offers manual copy',()=>{
  const f=copyFixture({touch:0});f.collect();f.copy();assert.equal(f.modals.length,0);
  const g=copyFixture({touch:0,reject:true,execOK:true});g.collect();g.copy();g.reject();
  assert.equal(g.execCount(),0);assert.equal(g.modals.length,1);g.retry();assert.equal(g.execCount(),1);
});
test('desktop stale rejection does not display previous report',()=>{
  const f=copyFixture({touch:0,reject:true});f.collect();f.copy();f.collect();f.reject();assert.equal(f.modals.length,0);
});

test('view opens last report without clipboard writes or running diagnostics again',()=>{
  const f=copyFixture();f.view();assert.equal(f.modals.length,0);
  f.collect();f.view();assert.equal(f.modals.length,1);assert.equal(f.writes.length,0);
  assert.equal(f.execCount(),0);assert.equal(f.runCount(),1);
  assert.equal(JSON.parse(f.areas[0].value).result.run,1);
  assert.equal(f.areas[0].style.cssText.includes('overflow:auto'),true);
  assert.equal(f.areas[0].style.cssText.includes('-webkit-overflow-scrolling:touch'),true);
  let stopped=false;f.areas[0].events.touchmove({stopPropagation(){stopped=true;}});
  assert.equal(stopped,true);
  f.view();assert.equal(f.areas[1].value,f.areas[0].value);assert.equal(f.runCount(),1);
});
test('TV has remote-focusable scroll buttons that move by nearly one page',()=>{
  const f=copyFixture({tv:true,touch:0});f.collect();f.view();
  const buttons=f.modals[0].buttons,area=f.areas[0];
  buttons.find(b=>b.name==='Ниже').onSelect();assert.equal(area.scrollTop,340);
  buttons.find(b=>b.name==='Ниже').onSelect();assert.equal(area.scrollTop,680);
  buttons.find(b=>b.name==='Выше').onSelect();assert.equal(area.scrollTop,340);
  buttons.find(b=>b.name==='Выше').onSelect();buttons.find(b=>b.name==='Выше').onSelect();assert.equal(area.scrollTop,0);
});

test('diagnostics is first in main settings with or without account and preserves existing folders',()=>{
  const f=fixture(()=>({ok:true}));
  assert.equal(f.component.before,'interface');
  for(const withAccount of [true,false]){
    const names=withAccount?['account','interface','lampautils_diagnostics','parser']:['interface','parser','lampautils_diagnostics'];
    let nodes=names.map(name=>({name}));
    let moves=0;
    const parent={insertBefore(item,first){moves++;nodes.splice(nodes.indexOf(item),1);nodes.splice(nodes.indexOf(first),0,item);}};
    nodes.forEach(n=>n.parentNode=parent);
    const root={nodeType:1,querySelector(sel){return sel==='.settings-folder'?nodes[0]:nodes.find(n=>n.name==='lampautils_diagnostics');}};
    const item=nodes.find(n=>n.name==='lampautils_diagnostics');
    f.settingsOpen({name:'other',body:[root]});assert.equal(moves,0);
    f.settingsOpen({name:'main',body:[root]});assert.equal(nodes[0],item);
    f.settingsOpen({name:'main',body:root});assert.equal(moves,1);
    assert.deepEqual(nodes.slice(1).map(n=>n.name),names.filter(n=>n!=='lampautils_diagnostics'));
  }
  f.settingsOpen({name:'main',body:[]});
  assert.equal(f.timers.length,0);
});

test('theme installed first: nested diagnostics is last, no duplicate, back restores focus',()=>{
  const f=fixture(()=>({ok:true}),true);
  assert.deepEqual(f.themeParams.map(p=>p.param.name),['agnative_open_service','agnative_open_diagnostics']);
  let removed=0;
  const item={parentNode:{removeChild(n){assert.equal(n,item);removed++;}}};
  const root={nodeType:1,querySelector:()=>item};
  f.settingsOpen({name:'main',body:root});
  assert.equal(removed,1);
  f.window.__lampautilsLinkGlassDiagnostics();
  assert.equal(f.themeParams.length,2);
  assert.equal(f.timers.length,0);
  f.themeParams[1].onChange();
  f.timers.shift()();
  assert.equal(f.calls[0].name,'lampautils_diagnostics');
  f.calls[0].params.onBack();
  assert.deepEqual(f.calls[1],{name:'agnative',params:{last_index:3}});
});
test('diagnostics installed first links after the theme finishes settings, exactly once',()=>{
  const f=fixture(()=>({ok:true}));
  assert.equal(f.window.__lampautilsLinkGlassDiagnostics(),false);
  f.themeParams.push({param:{name:'agnative_open_service'}});
  assert.equal(f.window.__lampautilsLinkGlassDiagnostics(),true);
  assert.equal(f.window.__lampautilsLinkGlassDiagnostics(),true);
  assert.deepEqual(f.themeParams.map(p=>p.param.name),['agnative_open_service','agnative_open_diagnostics']);
  assert.equal(f.timers.length,0);
});

test('theme runtime identity is frozen when collecting an asynchronous report',()=>{
 let resolve;const f=fixture(()=>({then:ok=>{resolve=ok;}}));
 f.document.body={classList:{contains:()=>true}};f.window.__LAMPAGLASS_TEST_TOPNAV__=true;
 f.themeParams.push({param:{name:'agnative_about_info',type:'static'},field:{name:'Lampa tvOS Glass',description:'Версия 0.8.68 (бета)'}});
 f.collect();f.window.__LAMPAGLASS_ACTIVE_CHANNEL__='duplicate';f.window.__LAMPAGLASS_ACTIVE_VERSION__='0.9.2 (бета)';
 resolve({ok:true});f.copy();
 assert.deepEqual(f.copied[0].glass,{active:true,channel:'stable',name:'Lampa tvOS Glass',version:'0.8.68 (бета)'});
});

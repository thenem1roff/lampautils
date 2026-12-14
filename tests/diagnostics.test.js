/* Diagnostics shell: manual invocation, async completion, timeout and copying. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','diagnostics.js'),'utf8');
function fixture(run){
  let tasks=[], notices=[], copied=[], timers=[], cleanups=[], component;
  const Lampa={SettingsApi:{addComponent:c=>component=c,addParam:p=>tasks.push(p)},Noty:{show:m=>notices.push(m)}};
  const window={Lampa,navigator:{clipboard:{writeText:t=>{copied.push(JSON.parse(t));return {then:ok=>ok()};}}},
    setTimeout:fn=>{timers.push(fn);return timers.length;},clearTimeout:()=>{}};
  const document={};
  let code=source;
  if(run) code=code.replace(/    run: function \(ctx\) \{[\s\S]*?\n    \}\n  \};/, '    run: testRun\n  };');
  new Function('window','document','testRun',code)(window,document,run);
  return {tasks,notices,copied,timers,component,collect:()=>tasks[0].onChange(),copy:()=>tasks[1].onChange()};
}
test('exactly two buttons and no task or timer at startup',()=>{
  let count=0;const f=fixture(()=>++count);
  assert.equal(f.component.name,'Диагностика');assert.equal(f.tasks.length,2);
  assert.equal(count,0);assert.equal(f.timers.length,0);
  f.copy();assert.equal(f.copied.length,0);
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

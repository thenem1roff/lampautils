/* Glass (test): manual benchmark flow, using the actual plugin functions. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass.js'),'utf8');
const code=source.slice(source.indexOf('    function refreshPerfLabel()'),source.indexOf('    function detectPerfLevel()'));
function fixture(opts={}){
  const events=[], notices=[], values={auto:'old'}, row={textContent:'old'};
  let complete, mode=opts.mode||'low', running=!!opts.running;
  const Lampa={Noty:{show:m=>notices.push(m)},Storage:{set:(k,v)=>{if(k==='perf'){mode=v;events.push('storage:'+v);}else events.push('reset-quality-marker');}},Controller:{toggle(){}}};
  const api=new Function('Lampa','PERF_MODE_KEY','perfModeValues','qsa','autoPerfLabel','getPerfMode','pluginEnabled','resolvePerfLevel','runPerfBenchmark','syncGlareClass','syncPerfMode','refreshGraphicsLabels','invalidateGraphicsSnapshot','graphicsLevel','FOCUS_BG_PROFILE_KEY','removeHeroBanner','schedulePatch','showReloadConfirm','t','perfBenchmarkRunning','perfModeDirty',code+';return {repeat:repeatPerfBenchmark};')(
    Lampa,'perf',values,()=>[row],()=> 'Automatic (measured)',()=>mode,()=>opts.enabled!==false,()=>opts.level||'low',
    (cb,manual)=>{assert.equal(manual,true);events.push('test');complete=cb;},
    ()=>events.push('glare'),()=>events.push('css'),()=>events.push('labels'),()=>events.push('invalidate'),()=> 'ultra','profile',()=>events.push('hero-removed'),
    ()=>events.push('patch'),()=>events.push('reload-offer'),x=>x,running,false);
  return {events,notices,values,row,repeat:api.repeat,finish:r=>complete(r),mode:()=>mode};
}
test('manual test runs immediately, including from a manual profile',()=>{
  const f=fixture({mode:'high',level:'high'});f.repeat();
  assert.deepEqual(f.events,['test']);assert.equal(f.mode(),'high');
  f.finish({level:'high'});assert.equal(f.mode(),'auto');
  assert.deepEqual(f.events,['test','reset-quality-marker','storage:auto','invalidate','glare','css','labels']);
  assert.equal(f.values.auto,'Automatic (measured)');assert.equal(f.row.textContent,f.values.auto);
});
test('changed profile applies immediately and only then offers reload',()=>{
  const f=fixture();f.repeat();assert.deepEqual(f.events,['test']);
  f.finish({level:'ultra'});
  assert.deepEqual(f.events,['test','reset-quality-marker','storage:auto','invalidate','glare','css','labels','hero-removed','patch','reload-offer']);
});
test('failed measurement retains previous mode and result',()=>{
  const f=fixture({mode:'high'});f.repeat();f.finish(null);
  assert.equal(f.mode(),'high');assert.deepEqual(f.events,['test']);
  assert.equal(f.values.auto,'old');assert.equal(f.notices[0],'perf_test_failed');
});
test('running or disabled test is not duplicated',()=>{
  for(const opts of [{running:true},{enabled:false}]){
    const f=fixture(opts);f.repeat();assert.deepEqual(f.events,[]);assert.equal(f.notices.length,1);
  }
});

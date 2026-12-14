/* Glass (test): benchmark startup ordering. */
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const source = fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass.js'),'utf8');
const code = source.slice(source.indexOf('    var startupRequested = false'),source.lastIndexOf('  })();'));
function fixture(opts={}){
  let ready, done, domReady;
  const timers=[], events=[];
  const state={enabled:opts.enabled!==false,mode:opts.mode||'auto',cache:!!opts.cache};
  const window={appready:!!opts.hot};
  const Lampa={Listener:{follow(name,fn){if(opts.noListener)throw Error('missing');assert.equal(name,'app');ready=fn;}}};
  const document={readyState:'loading',addEventListener(name,fn){domReady=fn;}};
  new Function('window','Lampa','document','setTimeout','pluginEnabled','getPerfMode','readPerfBenchmark','runPerfBenchmark','registerSettings','startPlugin','syncDiscussionPolicy','ENABLE_KEY',code)(
    window,Lampa,document,(fn,ms)=>timers.push({fn,ms}),()=>state.enabled,()=>state.mode,()=>state.cache,
    fn=>{events.push('benchmark');done=fn;},()=>events.push('settings'),()=>events.push('theme'),()=>{},'enabled');
  return {state,timers,events,ready(){ready({type:'ready'});},finish(){done(null);},domReady(){domReady();}};
}
test('cold start waits for app ready, then 2.5 seconds, then benchmark before theme',()=>{
  const f=fixture();assert.deepEqual(f.events,[]);assert.equal(f.timers.length,0);
  f.ready();f.ready();assert.deepEqual(f.events,[]);assert.equal(f.timers.length,1);assert.equal(f.timers[0].ms,2500);
  f.timers[0].fn();assert.deepEqual(f.events,['benchmark']);f.finish();
  assert.deepEqual(f.events,['benchmark','settings','theme']);
});
test('hot install starts theme without benchmark',()=>{
  const f=fixture({hot:true});assert.deepEqual(f.events,['settings','theme']);assert.equal(f.timers.length,0);
});
test('cached, disabled and manual profiles skip benchmark',()=>{
  for(const opts of [{cache:true},{enabled:false},{mode:'low'}]){
    const f=fixture(opts);f.ready();assert.deepEqual(f.events,['settings','theme']);assert.equal(f.timers.length,0);
  }
});
test('mode changes during settling skip benchmark',()=>{
  const f=fixture();f.ready();f.state.mode='high';f.timers[0].fn();assert.deepEqual(f.events,['settings','theme']);
});
test('missing ready listener falls back without measuring partial startup',()=>{
  const f=fixture({noListener:true});f.domReady();assert.deepEqual(f.events,['settings','theme']);assert.equal(f.timers.length,0);
});

const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass.js'),'utf8');
test('startup migrates legacy profile and starts once without measurement',()=>{
 const code=source.slice(source.indexOf('    var startupRequested = false'),source.lastIndexOf('  })();'));
 let ready,calls=[],mode='auto';
 const Lampa={Storage:{get:(k,d)=>k==='perf'?mode:d,set:(k,v)=>{mode=v;calls.push('migrate');}},Listener:{follow:(n,fn)=>ready=fn}};
 new Function('window','Lampa','document','registerSettings','startPlugin','syncDiscussionPolicy','ENABLE_KEY','PERF_MODE_KEY','pluginEnabled','installMainRowsHook',code)({appready:false},Lampa,{},()=>calls.push('settings'),()=>calls.push('start'),()=>{},'enabled','perf',()=>true,()=>calls.push('mainRowsHook'));
 assert.deepEqual(calls,['mainRowsHook']);ready({type:'ready'});ready({type:'ready'});assert.equal(mode,'common');assert.deepEqual(calls,['mainRowsHook','migrate','settings','start']);
});

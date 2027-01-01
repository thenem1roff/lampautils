/* Native discussion flag: no network monkey patch and restore host state. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass-duplicate.js'),'utf8');
const code=source.slice(source.indexOf('    var discussionPolicy = null;'),source.indexOf('    function detectLampaLang('));
function fixture(features){
  const window={lampa_settings:{disable_features:features}};
  const sync=new Function('window',code+';return syncDiscussionPolicy;')(window);
  return {window,sync};
}
test('native flag suppresses comments without changing reactions or other options',()=>{
  const flags={discuss:false,reactions:false,persons:true};
  const f=fixture(flags);f.sync(true);f.sync(true);
  assert.deepEqual(flags,{discuss:true,reactions:false,persons:true});
  // Native CUB discussGet immediately calls onerror when flag is set.
  let calls=0,done=0;
  function discussGet(ok,error){if(flags.discuss)return error();calls++;ok();}
  discussGet(()=>done++,()=>done++);
  assert.equal(calls,0);assert.equal(done,1);
  f.sync(false);assert.deepEqual(flags,{discuss:false,reactions:false,persons:true});
});
test('pre-disabled, absent and replaced host flags restore correctly',()=>{
  const a={discuss:true},b={},f=fixture(a);f.sync(true);f.sync(false);assert.equal(a.discuss,true);
  f.window.lampa_settings.disable_features=b;f.sync(true);assert.equal(b.discuss,true);
  const c={discuss:false};f.window.lampa_settings.disable_features=c;f.sync(true);
  assert.equal(Object.prototype.hasOwnProperty.call(b,'discuss'),false);assert.equal(c.discuss,true);
  f.sync(false);assert.equal(c.discuss,false);
});
test('missing settings object is a safe no-op; flag applies when available',()=>{
  const f=fixture(undefined);f.sync(true);f.sync(false);
  f.window.lampa_settings.disable_features={};f.sync(true);assert.equal(f.window.lampa_settings.disable_features.discuss,true);
});
test('theme lifecycle sets flag on startup, restores on disable and drops already returned data',()=>{
  assert.match(source,/function removePluginUi\(\) \{\s*try \{\s*syncDiscussionPolicy\(false\)/);
  assert.match(source,/startupRequested=true;\s*bootPlugin\(\)/);
  assert.match(source,/function startPlugin\(\)[\s\S]*?syncDiscussionPolicy\(true\)/);
  assert.match(source,/if \(Lampa.Storage.get\(ENABLE_KEY, 'on'\) === 'on'\) syncDiscussionPolicy\(true\)/);
  assert.match(source,/if \(e.name === ENABLE_KEY\) \{\s*syncDiscussionPolicy\(pluginEnabled\(\)\)/);
  assert.match(source,/if \(e.type === 'start'\) \{\s*if \(e.data && e.data.discuss\) delete e.data.discuss/);
});

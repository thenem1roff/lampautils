const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const base=path.join(__dirname,'..');
const stable=fs.readFileSync(path.join(base,'lampa-tv-os-glass.js'),'utf8');
const duplicate=fs.readFileSync(path.join(base,'lampa-tv-os-glass-duplicate.js'),'utf8');
const stableUrl='https://thenem1roff.github.io/lampautils/lampa-tv-os-glass.js';
const testUrl='https://thenem1roff.github.io/lampautils/lampa-tv-os-glass-duplicate.js';
function boot(source,w){
  const code=source.slice(source.indexOf('  const PLUGIN_GUARD_KEY ='),source.indexOf('  const AGNATIVE_KEYS ='));
  return new Function('window','PLUGIN_VERSION',code+';return canBootPlugin();')(w,'0.9.4 (бета)');
}
function windowFor({local=[],queued=[],loaded=[],cached=[],auth=false,fail=false,legacy=false}={}){
  return {lampaGlassLoaded:legacy,Lampa:{Plugins:{get:()=>local,awaits:()=>{if(fail)throw Error('unavailable');return queued},loaded:()=>loaded},Storage:{get:(k,d)=>k==='plugins'?local:k==='account_plugins'?cached:d},Account:{Permit:{access:auth}}}};
}
function active(url){return {url,status:1};}
test('production rollback is the exact backed-up 0.8.68 source (LF and simulated CRLF)',()=>{
  assert.equal(crypto.createHash('sha256').update(stable.replace(/\r\n/g,'\n'),'utf8').digest('hex'),'2abadec00f0e289038ebb183e14c72603982c268acea511bcec4446123c77eb5');
  assert.match(stable,/const PLUGIN_VERSION = '0\.8\.68 \(бета\)'/);
  assert.match(duplicate,/const PLUGIN_VERSION = '0\.9\.4 \(бета\)'/);
  assert.match(duplicate,/name: 'ТВ ОС дубль'/);
});
test('both active URLs: duplicate loaded first must do nothing; stable wins both script orders',()=>{
  for(const order of [[duplicate,stable],[stable,duplicate]]){
    const w=windowFor({queued:[testUrl,stableUrl],local:[active(stableUrl),active(testUrl)]});
    const results=order.map(source=>boot(source,w));
    assert.deepEqual(results,order.map(source=>source===stable));
    assert.equal(w.__LAMPAGLASS_TEST_TOPNAV__,true);
    assert.equal(w.__LAMPAGLASS_ACTIVE_CHANNEL__,undefined);
    assert.equal(w.__LAMPAGLASS_ACTIVE_VERSION__,undefined);
  }
});
test('manual duplicate-only selection takes shared guard; hot stable enable cannot double-patch before restart',()=>{
  const w=windowFor({local:[{url:stableUrl,status:0},active(testUrl)],queued:[testUrl],cached:[active(stableUrl)],auth:false});
  const guest=windowFor({local:[active(testUrl)],queued:[testUrl],cached:[active(stableUrl)],auth:false});guest.Lampa.Account.Permit.access=undefined;assert.equal(boot(duplicate,guest),true);
  assert.equal(boot(duplicate,w),true);
  assert.equal(w.__LAMPAGLASS_TEST_TOPNAV__,true);
  assert.equal(w.__LAMPAGLASS_ACTIVE_CHANNEL__,'duplicate');
  assert.equal(w.__LAMPAGLASS_ACTIVE_VERSION__,'0.9.4 (бета)');
  assert.equal(boot(stable,w),false);assert.equal(boot(duplicate,w),false);
  const afterReload=windowFor({local:[active(stableUrl),{url:testUrl,status:0}],queued:[stableUrl]});
  assert.equal(boot(stable,afterReload),true);assert.equal(boot(duplicate,afterReload),false);
});
test('canonical known stable, queued/loaded, authenticated CUB and legacy entries fail closed without acquiring guard',()=>{
  const urls=[stableUrl+'?reset=1#x','https://raw.githubusercontent.com/thenem1roff/lampautils/main/lampa-tv-os-glass.js','https://raw.githubusercontent.com/thenem1roff/lampautils/refs/heads/main/lampa-tv-os-glass.js','https://github.com/thenem1roff/lampautils/blob/main/lampa-tv-os-glass.js','https://raw.githubusercontent.com/thenem1roff/lampautils/69834ec2/lampa-tv-os-glass.js','https://raw.githubusercontent.com/thenem1roff/lampautils/refs/tags/v0.8.68/lampa-tv-os-glass.js','thenem1roff.github.io/lampautils/lampa-tv-os-glass.js','https://thenem1roff.github.io/lampautils/lampa-glass.js'];
  for(const url of urls)for(const opts of [{local:[active(url)]},{queued:[url]},{loaded:[url]},{cached:[active(url)],auth:true}]){
    const w=windowFor(opts);assert.equal(boot(duplicate,w),false,url);assert.equal(w.__LAMPAGLASS_TEST_TOPNAV__,undefined);assert.equal(w.__LAMPAGLASS_ACTIVE_CHANNEL__,undefined);
  }
  for(const opts of [{fail:true},{legacy:true}]){const w=windowFor(opts);assert.equal(boot(duplicate,w),false);assert.equal(w.__LAMPAGLASS_TEST_TOPNAV__,undefined);}
  // The other theme is never inferred from an unrelated repository or merely a disabled entry.
  for(const url of ['https://unrelated.github.io/lampautils/lampa-tv-os-glass.js',testUrl]){
    const w=windowFor({local:[active(url),{url:stableUrl,status:0}]});assert.equal(boot(duplicate,w),true,url);
  }
});
test('duplicate isolates every own preference namespace, cache, source initialization and record URL',()=>{
  const runtime=duplicate.slice(0,duplicate.indexOf('  function seedDuplicatePreferences('))+duplicate.slice(duplicate.indexOf('  const ru = {'));
  assert.doesNotMatch(runtime,/appletv_agnative_(?!duplicate_)|agnative_settings_hide_|agnative_topnav_item_|['"]glass_mkv_subtitles['"]|DB_NAME = 'agnative-cache'/);
  assert.match(duplicate,/appletv_agnative_duplicate_perf_mode/);assert.match(duplicate,/appletv_agnative_duplicate_player_audio_prefs_v1/);
  assert.match(duplicate,/agnative_duplicate_settings_hide_/);assert.match(duplicate,/agnative_duplicate_topnav_item_/);
  assert.match(duplicate,/glass_duplicate_mkv_subtitles/);assert.match(duplicate,/DB_NAME = 'agnative-cache-duplicate'/);
  assert.doesNotMatch(duplicate,/clearNativeImageCache|Lampa\.Storage\.set\('source',\s*'cub'\)/);
  const code=duplicate.slice(duplicate.indexOf('    function glassPluginUrl('),duplicate.indexOf('    function localGlassEntry('));
  const own=new Function(code+';return glassPluginUrl;')();
  assert.equal(own({url:stableUrl}),false);assert.equal(own({url:testUrl+'?reset=1'}),true);
  assert.equal(own({url:'https://raw.githubusercontent.com/thenem1roff/lampautils/refs/heads/main/lampa-tv-os-glass-duplicate.js'}),true);
});

function migrate(db){
  const code=duplicate.slice(duplicate.indexOf('  function seedDuplicatePreferences('),duplicate.indexOf('  const ru = {'));
  const writes=[];
  new Function('storage',code+';seedDuplicatePreferences(storage);')({keys:()=>Object.keys(db),get:k=>db[k],set(k,v,silent){assert.equal(silent,true);assert.match(k,/^appletv_agnative_duplicate_/);assert.equal(Object.hasOwn(db,k),false);writes.push(k);db[k]=v}});
  return writes;
}
const oldKey=s=>'appletv_agnative_'+s,newKey=s=>'appletv_agnative_duplicate_'+s;
function seeded(source,existing={}){return Object.assign(Object.fromEntries(Object.entries(source).map(([k,v])=>[oldKey(k),v])),Object.fromEntries(Object.entries(existing).map(([k,v])=>[newKey(k),v])));}
test('first duplicate boot copies each device profile and valid preferences, never source or native records',()=>{
  for(const mode of ['min','common','max']){
    const db=seeded({perf_mode:mode,topnav_size:'lg',scale_player:120,clock_seconds:'off',home_poster_progress:'false',card_size:'auto3',backdrop:'on',cache_size:200,topnav_items:['main','tv'],settings_hide:[],player_audio_remember:false,home_mode:'classic',graphics_layers:'high',player_audio_prefs_v1:{id:123},perf_mode_setup:'local',focus_bg_profile:'min:low',catalog_source_initialized:true});
    Object.assign(db,{source:'tmdb',history:[{id:5}],account_plugins:[{status:1}],account_token:'synthetic-secret'});
    const original=JSON.stringify(db);
    migrate(db);
    const initial=JSON.parse(original);for(const key of Object.keys(initial))assert.deepEqual(db[key],initial[key],key);
    assert.equal(db[newKey('perf_mode')],mode);assert.equal(db[newKey('topnav_size')],'lg');assert.equal(db[newKey('scale_player')],'120');
    assert.equal(db[newKey('home_poster_progress')],false);assert.equal(db[newKey('player_audio_remember')],false);assert.equal(db[newKey('cache_size')],'200');
    assert.deepEqual(db[newKey('topnav_items')],['main','tv']);assert.notEqual(db[newKey('topnav_items')],db[oldKey('topnav_items')]);assert.deepEqual(db[newKey('settings_hide')],[]);
    assert.equal(db[newKey('cinema_caption_reference')],'landscape');assert.equal(db[newKey('cinema_caption_size')],'auto3');
    for(const key of ['home_mode','graphics_layers','player_audio_prefs_v1','perf_mode_setup','focus_bg_profile','catalog_source_initialized','source','history','account_token'])assert.equal(db[newKey(key)],undefined,key);
    assert.equal(db[newKey('perf_mode_seeded')],'seeded');
    db[newKey('perf_mode')]='custom';db[newKey('scale_player')]='130';db[oldKey('scale_player')]='140';
    assert.deepEqual(migrate(db),[]);assert.equal(db[newKey('scale_player')],'130');assert.equal(db[newKey('perf_mode')],'custom');
  }
});
test('manual profile preserves valid overrides and caption choice; invalid/redundant old values ignored',()=>{
  const db=seeded({perf_mode:'custom',graphics_base:'max',graphics_panel_blur:'ultra',graphics_shadows:'off',graphics_filters:'unsafe',graphics_logo_quality:'high',graphics_art_queue:'high',focus_bg_quality:'medium',cinema_caption_size:'xl',cinema_caption_reference:'portrait',card_size:'auto4',backdrop:'on',topnav_items:['main','https://invalid.example'],scale_player:240,topnav_size:'sm',scale_episodes:130}, {topnav_size:'lg',scale_episodes:'90'});
  migrate(db);
  assert.equal(db[newKey('perf_mode')],'custom');assert.equal(db[newKey('graphics_base')],'max');assert.equal(db[newKey('graphics_panel_blur')],'ultra');assert.equal(db[newKey('graphics_shadows')],'off');assert.equal(db[newKey('graphics_logo_quality')],'high');assert.equal(db[newKey('focus_bg_quality')],'medium');
  assert.equal(db[newKey('graphics_filters')],undefined);assert.equal(db[newKey('graphics_art_queue')],undefined);assert.equal(db[newKey('topnav_items')],undefined);assert.equal(db[newKey('scale_player')],undefined);
  assert.equal(db[newKey('cinema_caption_reference')],'portrait');assert.equal(db[newKey('cinema_caption_size')],'xl');assert.equal(db[newKey('topnav_size')],'lg');assert.equal(db[newKey('scale_episodes')],'90');
  const legacy=seeded({perf_mode:'custom',graphics_base:'bogus',card_size:'auto',card_size_rows:4,backdrop:'off'});migrate(legacy);assert.equal(legacy[newKey('graphics_base')],'common');assert.equal(legacy[newKey('cinema_caption_size')],'auto4');
});
test('already configured duplicate wins; missing/invalid stable profile marks attempt without copying anything',()=>{
  for(const mode of [undefined,'unknown']){
    const db=seeded({topnav_size:'xl',perf_mode:mode});
    assert.deepEqual(migrate(db),[newKey('perf_mode_seeded')]);assert.equal(db[newKey('perf_mode')],undefined);assert.equal(db[newKey('topnav_size')],undefined);
  }
  const existing=seeded({perf_mode:'max',topnav_size:'xl'},{perf_mode:'min',topnav_size:'xs'});
  assert.deepEqual(migrate(existing),[newKey('perf_mode_seeded')]);assert.equal(existing[newKey('perf_mode')],'min');assert.equal(existing[newKey('topnav_size')],'xs');
});

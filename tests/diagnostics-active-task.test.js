const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const src=fs.readFileSync(require('node:path').join(__dirname,'..','diagnostics.js'),'utf8');
function gather(opts={}){
  const actions=[],calls=[],notices=[],out=[],markerReads=[];
  const L={SettingsApi:{addComponent(){},addParam:p=>actions.push(p),getParam:name=>{assert.equal(name,'agnative');return opts.about||[];}},Plugins:{get(){throw new Error('installed list must not be read');}},Noty:{show:m=>notices.push(m)},Storage:{get:k=>{calls.push(k);return opts.language||'ru';}},
    Platform:{get:()=>opts.platform||'electron',version:()=>opts.version||'3.5.3'},Activity:{active:()=>({component:'main'})},
    Menu:{render(){calls.push('menu render');}},Favorite:{get(){calls.push('history read');}}};
  const win={Lampa:L,navigator:{clipboard:{writeText:s=>{out.push(JSON.parse(s));return {then:ok=>ok()};}}},setTimeout:()=>1,clearTimeout(){}};
  if(opts.claim)win.__LAMPAGLASS_TEST_TOPNAV__=true;
  if(opts.channel!==undefined)win.__LAMPAGLASS_ACTIVE_CHANNEL__=opts.channel;
  if(opts.activeVersion!==undefined)win.__LAMPAGLASS_ACTIVE_VERSION__=opts.activeVersion;
  const doc={documentElement:{getAttribute:k=>{markerReads.push(k);return k==='data-glass-rail-failure'?opts.marker:null;}},body:{classList:{contains:()=>opts.bodyActive!==false}},querySelectorAll:s=>{calls.push(s);return []}};
  if(opts.missing){delete L.Platform;delete L.Storage}
  new Function('window','document',src)(win,doc);
  let collect=actions.find(a=>a.param.name==='diagnostics_capture');collect.onChange();actions.find(a=>a.param.name==='diagnostics_copy').onChange();
  return {r:out[0],notices,calls,collect,markerReads};
}
test('visible Collect hint, running notification and exported title all describe the current investigation',()=>{
 const f=gather();assert.match(f.collect.field.description,/Продолжить просмотр/);assert.doesNotMatch(f.collect.field.description,/Apple TV|glass-left-menu-status|· v/);
 assert.equal(f.r.test,'continue-watch-2');assert.equal(f.r.title,'Продолжить просмотр');assert.ok(f.notices.includes('Выполняется: Продолжить просмотр'));
});
test('generic report retains general facts but never scans the old menu or chooses a history card',()=>{
 const f=gather();assert.deepEqual(f.calls,['language']);assert.equal(f.r.context.continue_watch.status,'no_open_card');assert.deepEqual(f.r.result,{protocol:1,platform:'electron',app_version:'3.5.3',language:'ru',theme:true});assert.ok(!('items' in f.r.result));
});
test('unavailable and unrecognized common facts remain unknown and do not leak input',()=>{
 const f=gather({platform:'private-device',language:'private-language',version:'private-version'});assert.equal(f.r.result.platform,null);assert.equal(f.r.result.app_version,null);assert.equal(f.r.result.language,null);assert.doesNotMatch(JSON.stringify(f.r),/private-/);assert.equal(gather({missing:true}).r.status,'ok');
});

test('Collect ignores stale markers from retired carousel prefetching',()=>{
 const f=gather({marker:'cub:2:http500:2?token=private'});
 assert.ok(!('last_rail_failure' in f.r.context));assert.doesNotMatch(JSON.stringify(f.r),/private/);
});

function about(name='Lampa tvOS Glass',description='Версия 0.8.68 (бета)') {
 return {param:{name:'agnative_about_info',type:'static'},field:{name,description}};
}
test('active stable identifies actual runtime About version and restores only sanitized stable carousel failure',()=>{
 const f=gather({claim:true,about:[about()],marker:'cub:2:http500:2'});
 assert.deepEqual(f.r.glass,{active:true,channel:'stable',name:'Lampa tvOS Glass',version:'0.8.68 (бета)'});
 assert.deepEqual(f.r.context.last_rail_failure,{source:'cub',page:2,kind:'http',http:500,attempt:2});
 assert.deepEqual(f.markerReads,['data-glass-rail-failure']);assert.deepEqual(f.calls,['language']);
 const cached=gather({claim:true,about:[about('Lampa tvOS Glass','Version 0.8.67 (бета)')],marker:'tmdb:19:timeout:3'});
 assert.equal(cached.r.glass.version,'0.8.67 (бета)');assert.equal(cached.r.context.last_rail_failure.kind,'timeout');
 const malformed=gather({claim:true,about:[about()],marker:'cub:2:http500:2?token=PRIVATE'});
 assert.ok(!('last_rail_failure' in malformed.r.context));assert.doesNotMatch(JSON.stringify(malformed.r),/PRIVATE/);
});
test('active duplicate uses its runtime marker and reports no stable-only rail failure',()=>{
 const f=gather({claim:true,channel:'duplicate',activeVersion:'0.9.2 (бета)',about:[about()],marker:'cub:2:http500:1'});
 assert.deepEqual(f.r.glass,{active:true,channel:'duplicate',name:'ТВ ОС дубль',version:'0.9.2 (бета)'});
 assert.ok(!('last_rail_failure' in f.r.context));assert.deepEqual(f.markerReads,[]);
 const fallback=gather({claim:true,channel:'duplicate',activeVersion:'PRIVATE',about:[about('ТВ ОС дубль','Версія 0.9.1 (бета)')]});
 assert.equal(fallback.r.glass.version,'0.9.1 (бета)');assert.doesNotMatch(JSON.stringify(fallback.r),/PRIVATE/);
});
test('disabled, unverified and unknown channels/versions never use installer metadata or leak text',()=>{
 const disabled=gather({claim:true,channel:'duplicate',activeVersion:'0.9.2 (бета)',bodyActive:false,marker:'cub:3:invalid:1'});
 assert.deepEqual(disabled.r.glass,{active:false,channel:null,name:null,version:null});assert.equal(disabled.r.result.theme,false);assert.deepEqual(disabled.markerReads,[]);
 const noClaim=gather({about:[about()],marker:'cub:3:invalid:1'});
 assert.deepEqual(noClaim.r.glass,{active:null,channel:null,name:null,version:null});assert.deepEqual(noClaim.markerReads,[]);
 const unknown=gather({claim:true,channel:'PRIVATE',activeVersion:'0.9.2 (бета)',about:[about()]});
 assert.deepEqual(unknown.r.glass,{active:null,channel:null,name:null,version:null});assert.doesNotMatch(JSON.stringify(unknown.r),/PRIVATE/);
 for(const a of [[about('Lampa tvOS Glass','Version 0.8.68 token=PRIVATE')],[about(),about()],[]]){
  const f=gather({claim:true,about:a});assert.equal(f.r.glass.channel,'stable');assert.equal(f.r.glass.version,null);assert.doesNotMatch(JSON.stringify(f.r),/PRIVATE/);
 }
 const unknownDup=gather({claim:true,channel:'duplicate',activeVersion:'PRIVATE',about:[about()]});
 assert.equal(unknownDup.r.glass.version,null);assert.doesNotMatch(JSON.stringify(unknownDup.r),/PRIVATE/);
});

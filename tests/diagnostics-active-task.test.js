const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const src=fs.readFileSync(require('node:path').join(__dirname,'..','diagnostics.js'),'utf8');
function gather(opts={}){
  const actions=[],calls=[],notices=[],out=[];
  const L={SettingsApi:{addComponent(){},addParam:p=>actions.push(p)},Noty:{show:m=>notices.push(m)},Storage:{get:k=>{calls.push(k);return opts.language||'ru';}},
    Platform:{get:()=>opts.platform||'electron',version:()=>opts.version||'3.5.3'},Activity:{active:()=>({component:'main'})},
    Menu:{render(){calls.push('menu render');}},Favorite:{get(){calls.push('history read');}}};
  const win={Lampa:L,navigator:{clipboard:{writeText:s=>{out.push(JSON.parse(s));return {then:ok=>ok()};}}},setTimeout:()=>1,clearTimeout(){}};
  const doc={documentElement:{getAttribute:k=>k==='data-glass-rail-failure'?opts.marker:null},body:{classList:{contains:()=>true}},querySelectorAll:s=>{calls.push(s);return []}};
  if(opts.missing){delete L.Platform;delete L.Storage}
  new Function('window','document',src)(win,doc);
  let collect=actions.find(a=>a.param.name==='diagnostics_capture');collect.onChange();actions.find(a=>a.param.name==='diagnostics_copy').onChange();
  return {r:out[0],notices,calls,collect};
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

test('Collect copies only a typed last rail failure; no user URL, arbitrary source, selected title or raw response',()=>{
 for(const [marker,kind,code] of [['cub:2:http500:2','http',500],['cub:2:timeout:2','timeout',null],['tmdb:2:invalid:2','invalid',null]]){
   const f=gather({marker});assert.deepEqual(f.r.context.last_rail_failure,{source:marker.split(':')[0],page:2,kind,http:code,attempt:2});
 }
 for(const marker of [null,'','cub:2:http200:1','cub:2:http500:1?token=private','private:1:unknown:1','cub:1:unknown:99999']){
   const f=gather({marker});assert.ok(!('last_rail_failure' in f.r.context));assert.doesNotMatch(JSON.stringify(f.r),/private/);
 }
});

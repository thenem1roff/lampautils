const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const dir=__dirname;
const create=vm.runInNewContext(fs.readFileSync(dir+'/performance-profile.js','utf8')+'\n'+fs.readFileSync(dir+'/visual-effects.js','utf8')+'\ncreateTVOSVisualEffects');
function fixture(support=true,initial='standard',device={}){
 let profile=initial,attrs={},classes=new Set(['native-class']),data={},rows=[],calls=0;
 let ctx={Lampa:{Platform:{tv:()=>!!device.nativeTV,screen:()=>true},Storage:{get:(k,d)=>Object.hasOwn(data,k)?data[k]:device.cachedMaterial&&k.endsWith('material')?'glass':d,value:(k,d)=>Object.hasOwn(data,k)?data[k]:d}},performance:{name:()=>profile},doc:{body:{classList:{contains:c=>classes.has(c),add:c=>classes.add(c),remove:c=>classes.delete(c)}}},win:{navigator:{userAgent:device.ua||''},CSS:{supports:()=>support}}};
 let mod=create(ctx);const set=(key,prof,value)=>data[mod.key(key,prof)]=value;
 return {mod,data,classes,rows,set,profile:p=>profile=p,settings:fallback=>mod.settings({addParam:r=>rows.push(r)},()=>calls++,fallback),calls:()=>calls,render:(r)=>{attrs={};const row={attr:(k,v)=>(attrs[k]=v,row),toggleClass:(k,v)=>(attrs[k]=v,row)};r.onRender(row);return attrs;}};
}
const f=fixture();f.data.tvos_clean_material='glass';f.settings('flat');assert.equal(f.rows.length,8);assert.equal(f.mod.material('flat'),'glass');
for(const r of f.rows){assert.equal(r.component,'agnative');assert.equal(f.render(r)['data-parent'],'tvd_weak_profile');assert.equal(f.render(r).hide,r.param.name.includes('_weak_'));assert.equal(r.param.default,r.param.name.endsWith('material')?'glass':'on');}
f.mod.apply(true);assert.deepEqual([...f.classes],['native-class']);
f.profile('weak');f.mod.apply(true);assert.deepEqual([...f.classes],['native-class']);assert.equal(f.mod.material('flat'),'glass');f.set('card_motion','weak','off');f.set('focus_zoom','weak','off');f.set('ui_motion','weak','off');f.set('material','weak','flat');f.mod.apply(true);
assert.deepEqual([...f.classes].sort(),['native-class','tvd-card-motion-off','tvd-focus-zoom-off','tvd-ui-motion-off'].sort());assert.equal(f.mod.material('flat'),'flat');
for(const r of f.rows){assert.equal(f.render(r).hide,r.param.name.includes('_standard_'));r.onChange()};assert.equal(f.calls(),4);
f.profile('standard');f.mod.apply(true);assert.deepEqual([...f.classes],['native-class']);assert.equal(f.mod.material('flat'),'glass');
f.set('material','standard','unexpected');assert.equal(f.mod.material('flat'),'glass');f.set('card_motion','standard','unexpected');assert.equal(f.mod.value('card_motion'),'on');assert.equal(f.mod.value('card_motion','weak'),'off');
f.profile('weak');f.mod.apply(true);f.mod.destroy();assert.deepEqual([...f.classes],['native-class']);
const legacy=fixture(false,'weak');legacy.data.tvos_clean_material='glass';legacy.set('material','weak','glass');legacy.settings('glass');assert.equal(legacy.mod.material('glass'),'flat');assert.equal(legacy.rows.length,6);assert.ok(legacy.rows.every(r=>!r.param.name.endsWith('material')));
console.log('PASS profile-independent values/rendering/migration, disabled visual classes and cleanup, unsupported blur fallback');

const {test}=require('node:test');
test('material defaults matte on all devices, both profiles',()=>{
 const devices=[{ua:'SMART-TV Tizen 5.0 Chrome/63.0'}, {ua:'SMART-TV Tizen 8.0 Chrome/130.0'}, {ua:'Android TV Xiaomi MiTV'}, {ua:'webOS SMART-TV'}, {nativeTV:true}, {ua:'Apple TV'}];
 for(const d of devices){
  const n=fixture(true,'standard',d);
  n.settings('glass');assert.equal(n.rows.filter(r=>r.param.name.endsWith('material')).length,2);
  assert.ok(n.rows.filter(r=>r.param.name.endsWith('material')).every(r=>r.param.default==='flat'));
  assert.equal(n.mod.material('glass'),'flat');n.profile('weak');assert.equal(n.mod.material('glass'),'flat');assert.deepEqual(n.data,{});
 }
 for(const d of [{ua:'Windows NT Chrome/141'}, {ua:'iPad OS Mobile Safari'}, {ua:'Android Mobile Chrome/141'}]){
  const n=fixture(true,'standard',d);n.settings('glass');assert.ok(n.rows.filter(r=>r.param.name.endsWith('material')).every(r=>r.param.default==='flat'));
  assert.equal(n.mod.material('glass'),'flat');n.profile('weak');assert.equal(n.mod.material('flat'),'flat');
 }
});
test('TV defaults never override explicit per-profile choices or legacy migration, unsupported blur fallback',()=>{
 const n=fixture(true,'standard',{nativeTV:true,cachedMaterial:true});
 // Even a cached-but-not-persisted default must not opt a TV into blur.
 assert.equal(n.mod.material('glass'),'flat');n.profile('weak');assert.equal(n.mod.material('glass'),'flat');
 n.data.tvos_clean_material='glass';assert.equal(n.mod.material('flat'),'glass');
 n.set('material','weak','flat');assert.equal(n.mod.material('glass'),'flat');
 n.profile('standard');assert.equal(n.mod.material('flat'),'glass');
 n.set('material','standard','glass');n.data.tvos_clean_material='flat';n.profile('weak');assert.equal(n.mod.material('glass'),'flat');
 n.profile('standard');assert.equal(n.mod.material('glass'),'glass');
 n.settings('glass');assert.deepEqual(n.rows.filter(r=>r.param.name.endsWith('material')).map(r=>r.param.default),['glass','flat']);
 const u=fixture(false,'standard',{nativeTV:true});u.set('material','standard','glass');u.settings('glass');assert.equal(u.mod.material('glass'),'flat');assert.ok(!u.rows.some(r=>r.param.name.endsWith('material')));
 assert.equal(u.data[u.mod.key('material','standard')],'glass');
});

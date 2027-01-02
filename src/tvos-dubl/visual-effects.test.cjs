const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const dir=__dirname;
const create=vm.runInNewContext(fs.readFileSync(dir+'/visual-effects.js','utf8')+'\ncreateTVOSVisualEffects');
function fixture(support=true,initial='standard'){
 let profile=initial,attrs={},classes=new Set(['native-class']),data={},rows=[],calls=0;
 let ctx={Lampa:{Storage:{get:(k,d)=>Object.hasOwn(data,k)?data[k]:d}},performance:{name:()=>profile},doc:{body:{classList:{contains:c=>classes.has(c),add:c=>classes.add(c),remove:c=>classes.delete(c)}}},win:{CSS:{supports:()=>support}}};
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

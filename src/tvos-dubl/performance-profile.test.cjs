const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const script=fs.readFileSync(__dirname+'/performance-profile.js','utf8');
const pk='appletv_agnative_duplicate_performance_profile',ck='appletv_agnative_duplicate_home_card_limit';
function stand({ua='',tv=false,cores,mem,chrome,storage={}}={}){
 const box=vm.createContext({});vm.runInContext(script,box);
 const writes=[];const ctx={Lampa:{Platform:{tv:()=>tv,chromeVersion:()=>chrome||0},Storage:{get:(k,d)=>Object.hasOwn(storage,k)?storage[k]:d,value:(k,d)=>Object.hasOwn(storage,k)?storage[k]:d,set:(k,v,q)=>{storage[k]=v;writes.push([k,v,q]);}}},
  win:{navigator:{userAgent:ua,hardwareConcurrency:cores,deviceMemory:mem}}};
 const profile=box.createTVOSPerformance(ctx);return {box,ctx,profile,storage,writes};
}
test('2017 and 2019 Samsung missing hardware APIs default Weak; desktop never inferred from screen shape',()=>{
 for(const ua of ['SMART-TV Tizen 3.0 Chrome/47.0.0','SMART-TV Tizen 5.0 Chrome/63.0.0','Tizen 5.5 SMART-TV','Tizen/3.0']){
  const s=stand({ua});assert.equal(s.profile.name(),'weak',ua);assert.equal(s.profile.rowLimit(),32);
 }
 assert.equal(stand({ua:'Windows NT Chrome/141.0',cores:2,mem:1}).profile.name(),'weak');
 assert.equal(stand({ua:'Windows NT Chrome/47.0'}).profile.name(),'standard');
 assert.equal(stand({ua:'Windows NT Chrome/141.0',cores:8,mem:8}).profile.name(),'standard');
 assert.equal(stand({tv:true,chrome:120,cores:8,mem:8}).profile.name(),'standard');
 assert.equal(stand({tv:true,chrome:120,cores:4,mem:2}).profile.name(),'weak');
});
test('per-device manual choices override detector and only permit exact four stored weak limits',()=>{
 const s=stand({ua:'Tizen 3.0 SMART-TV',storage:{[pk]:'standard',[ck]:'64'}});
 assert.equal(s.profile.weak(),false);assert.equal(s.profile.rowLimit(),0);
 s.storage[pk]='weak';assert.equal(s.profile.weak(),true);
 for(const n of [16,32,48,64]){s.storage[ck]=String(n);assert.equal(s.profile.rowLimit(),n);}
 for(const raw of [null,'','15','33','320','foo',true,{},'016']){s.storage[ck]=raw;assert.equal(s.profile.rowLimit(),32);}
 s.storage[pk]='unknown';assert.equal(s.profile.name(),'weak');
 const d=stand({storage:{[pk]:'weak',[ck]:'48'}});assert.equal(d.profile.weak(),true);assert.equal(d.profile.rowLimit(),48);
});
test('native settings exposes exactly two profiles and four weak limits with conditional visibility',()=>{
 const s=stand(),rows=[];let changes=0;s.profile.settings({addParam:r=>rows.push(r)},()=>changes++);
 assert.deepEqual(Object.keys(rows[0].param.values),['standard','weak']);assert.equal(rows[0].param.default,'standard');
 assert.deepEqual(Object.keys(rows[1].param.values),['16','32','48','64']);assert.equal(rows[1].param.default,'32');
 const attrs={},classes={};const item={attr:o=>Object.assign(attrs,o),toggleClass:(k,v)=>classes[k]=v};
 rows[0].onRender(item);assert.equal(attrs['data-children'],'tvd_weak_profile');
 rows[1].onRender(item);assert.equal(attrs['data-parent'],'tvd_weak_profile');assert.equal(attrs['data-visible-value'],'weak');assert.equal(classes.hide,true);
 s.storage[pk]='weak';rows[0].onChange();assert.equal(changes,1);rows[1].onRender(item);assert.equal(classes.hide,false);
});

test('first enabled install writes detected own profile only, never overrides manual or existing invalid values',()=>{
 const a=stand({ua:'Tizen 3.0 SMART-TV'});assert.deepEqual(a.writes,[]);
 assert.equal(a.profile.name(),'weak');a.profile.ensureDefault();a.profile.ensureDefault();
 assert.deepEqual(a.writes,[[pk,'weak',true]]);assert.equal(a.storage[pk],'weak');
 a.storage[pk]='standard';a.profile.ensureDefault();assert.equal(a.profile.name(),'standard');assert.equal(a.writes.length,1);
 const b=stand({storage:{[pk]:'unknown',[ck]:'48'}});b.profile.ensureDefault();assert.deepEqual(b.writes,[]);assert.equal(b.storage[pk],'unknown');
 const c=stand({storage:a.storage,ua:'Tizen 3.0 SMART-TV'});c.profile.ensureDefault();assert.equal(c.profile.name(),'standard');assert.deepEqual(c.writes,[]);
});

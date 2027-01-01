const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass-duplicate.js'),'utf8');
const range=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)));
const pref='appletv_agnative_duplicate_panel_saturation',attr='data-glass-panel-saturation';
const core=range('    var panelSaturationKey=', '    var contentScaleIds=');
function fixture(seed,enabled=true){
 const saved={[pref]:seed,mode:'max',history:[{id:7}]},attrs={},writes=[],mutations=[];
 const Lampa={Storage:{get:(k,d)=>Object.hasOwn(saved,k)&&saved[k]!==undefined?saved[k]:d,set:(...a)=>writes.push(a)}};
 const document={body:{getAttribute:k=>attrs[k]??null,setAttribute:(k,v)=>{attrs[k]=v;mutations.push([k,v]);},removeAttribute:k=>{delete attrs[k];mutations.push([k,null]);}}};
 const api=new Function('Lampa','document','pluginEnabled',core+';return {sync:syncPanelSaturation,get:getPanelSaturation,options:panelSaturationOptions};')(Lampa,document,()=>enabled);
 return {saved,attrs,writes,mutations,...api,setEnabled:v=>enabled=v};
}
test('exact five local options, invalid or missing preferences read as 140 without writing on startup',()=>{
 const expected={'100':'100%','110':'110%','120':'120%','130':'130%','140':'140%'};
 for(const value of [...Object.keys(expected),100,110,120,130,140,undefined,false,null,'110.0','bad','__proto__',90,150]){
   const f=fixture(value); f.sync();
   assert.deepEqual(f.options(),expected);
   assert.equal(f.attrs[attr],Object.hasOwn(expected,String(value))?String(value):'140');
   assert.deepEqual(f.writes,[]);assert.equal(f.saved.mode,'max');assert.deepEqual(f.saved.history,[{id:7}]);
   assert.equal(f.mutations.length,1);f.sync();assert.equal(f.mutations.length,1);
 }
});
test('native updates, disable/re-enable, and profile choices preserve one independent value',()=>{
 const f=fixture('140');f.sync();
 for(const level of ['100','110','120','130','140']){
  f.saved[pref]=level;
  f.saved.mode='min';f.sync();assert.equal(f.attrs[attr],level);
  f.saved.mode='custom';f.sync();assert.equal(f.attrs[attr],level);
 }
 f.setEnabled(false);f.sync();assert.equal(f.attrs[attr],undefined);
 f.saved[pref]='120';f.setEnabled(true);f.sync();assert.equal(f.attrs[attr],'120');
 assert.deepEqual(f.writes,[]);
 assert.doesNotMatch(range('    var GRAPHICS =','    function detectFlexGapSupport('),/panelSaturation|panel_saturation|data-glass-panel-saturation/);
 assert.doesNotMatch(range('  function seedDuplicatePreferences(', '  const ru ='),/panel_saturation/);
});
test('single native Appearance select, default/reset 140, no timers or dedicated handlers',()=>{
 const reg=range('    function registerSettings(', '    function restoreHiddenSettingsSelectors(');
 const heading=reg.indexOf("name:'Панели и меню'");
 const key=reg.indexOf('name:panelSaturationKey');
 assert.ok(heading>=0&&key>heading&&key<reg.indexOf("name:'Верхняя панель'"));
 assert.equal((reg.match(/Насыщенность стекла/g)||[]).length,1);
 assert.match(reg,/component:ADVANCED_COMPONENT,\s*param:\{name:panelSaturationKey,type:'select',values:panelSaturationOptions\(\),default:'140'\}/);
 assert.match(reg,/name:'Насыщенность стекла',[\s\S]{0,150}?onChange:function\(\)\{syncPanelSaturation\(\);\}/);
 assert.match(source,/e\.name === panelSaturationKey\) \{syncPanelSaturation\(\);return;\}/);
 assert.match(range('    function startPlugin(', '    function glassPluginUrl('),/syncPerfMode\(\);\s*syncMenuDim\(\);\s*syncPanelSaturation\(\)/);
 assert.match(range('    function removePluginUi(', '    function openSettingsSection('),/document\.body\.removeAttribute\('data-glass-panel-saturation'\)/);
 assert.match(range('    function resetSettings(', '    function setTopnavActionState('),/Lampa\.Storage\.set\(panelSaturationKey,'140'\);\s*syncPanelSaturation\(\)/);
 assert.doesNotMatch(core,/setTimeout|setInterval|requestAnimationFrame|MutationObserver|addEventListener|Storage\.set/);
});

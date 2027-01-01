const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass-duplicate.js'),'utf8');
test('three ready-made profiles offered; custom is shown only while editing',()=>{
 const block=source.slice(source.indexOf('    var profileDescriptions='),source.indexOf('    function graphicsButton('))+source.slice(source.indexOf('    function registerGraphicsSettings()'),source.indexOf('    function getPerfMode()'));
 let mode='common',rows=[];
 const Lampa={SettingsApi:{addParam(){}}};
 const run=new Function('Lampa','EXPERIMENTAL_COMPONENT','graphicsButton','getPerfMode','getFocusBackgroundQuality','backgroundQualityLabels','GRAPHICS','registerGraphicsSettingsUnused',block+';registerGraphicsSettings();')(Lampa,'perf',(...a)=>rows.push(a),()=>mode,()=> 'medium',()=>({medium:'w1280'}),[],null);
 assert.deepEqual(Object.keys(rows[0][4]()),['min','common','max']);
 mode='custom';assert.deepEqual(Object.keys(rows[0][4]()),['min','common','max','custom']);
});

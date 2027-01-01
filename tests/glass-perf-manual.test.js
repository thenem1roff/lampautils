const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass-duplicate.js'),'utf8');
test('common and maximum background quality are fixed; custom may override',()=>{
 const block=source.slice(source.indexOf('    function focusBackgroundProfileQuality('),source.indexOf('    function syncFocusBackgroundProfile('));
 let mode='common',stored='low';
 const quality=new Function('Lampa','FOCUS_BG_QUALITY_KEY','resolvePerfLevel','getPerfMode',block+';return getFocusBackgroundQuality;')({Storage:{get:()=>stored}},'quality',()=>mode==='common'?'low':'high',()=>mode);
 assert.equal(quality(),'medium');mode='max';assert.equal(quality(),'original');mode='custom';assert.equal(quality(),'low');
});

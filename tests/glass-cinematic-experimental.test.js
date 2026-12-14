const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass.js'),'utf8');
test('manual profile uses high base without rewriting image quality',()=>{
  let mode='manual';
  const f=new Function('getPerfMode','detectPerfLevel',source.slice(source.indexOf('    function resolvePerfLevel()'),source.indexOf('    function detectFlexGapSupport()'))+';return resolvePerfLevel;')(()=>mode,()=> 'low');
  assert.equal(f(),'high');mode='auto';assert.equal(f(),'low');mode='ultra';assert.equal(f(),'ultra');
  assert.ok(source.includes("if (!pluginEnabled() || getPerfMode() === 'manual') return;"));
});
test('all seven experimental flags apply only in manual and clean up on preset change',()=>{
  let mode='manual',active=true,attrs={},values={appletv_agnative_exp_badge_blur:'off'};
  const doc={body:{setAttribute:(k,v)=>attrs[k]=v,removeAttribute:k=>delete attrs[k]}};
  const Lampa={Storage:{get:(k,d)=>values[k]===undefined?d:values[k]}};
  const block=source.slice(source.indexOf("    var EXPERIMENTAL_COMPONENT ="),source.indexOf("    function getPerfMode()"));
  const f=new Function('document','Lampa','pluginEnabled','getPerfMode',block+';return syncExperimentalEffects;')(doc,Lampa,()=>active,()=>mode);
  f();assert.equal(Object.keys(attrs).length,7);assert.equal(attrs['data-glass-exp-badge-blur'],'off');assert.equal(attrs['data-glass-exp-panel-blur'],'on');
  mode='low';f();assert.equal(Object.keys(attrs).length,0);mode='manual';active=false;f();assert.equal(Object.keys(attrs).length,0);
});
test('cinematic style requires successful backdrop and preserves native handlers',()=>{
  assert.ok(source.includes("bg.onload=function(){"));
  assert.ok(source.includes("root.classList.add('glass-cinematic')"));
  assert.ok(source.includes("movie.adult||"));
  assert.ok(source.includes("try { decorateCinematicFull(e); }"));
  assert.ok(source.includes("renderLogo(logo,logos,current"));
  assert.ok(source.includes("@media (min-width: 791px) and (orientation: landscape)"));
  assert.ok(!source.includes('tvigl.github.io/plugins/appleTV.js'));
});
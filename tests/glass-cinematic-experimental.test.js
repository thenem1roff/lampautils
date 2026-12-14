const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass.js'),'utf8');
test('profile mapping preserves separate effects and fallback selectors',()=>{
  const block=source.slice(source.indexOf("    var EXPERIMENTAL_COMPONENT ="),source.indexOf("    function getPerfMode()"));
  let mode='low',stored={},attrs={};
  const Lampa={Storage:{get:(k,d)=>Object.hasOwn(stored,k)?stored[k]:d,set:(k,v)=>stored[k]=v}};
  const doc={body:{getAttribute:k=>attrs[k],setAttribute:(k,v)=>attrs[k]=v,removeAttribute:k=>delete attrs[k]}};
  const api=new Function('Lampa','document','getPerfMode','resolvePerfLevel','pluginEnabled','PERF_MODE_KEY','applyGraphicsChanges',block+';return {level:graphicsLevel,sync:syncGraphicsEffects,split:splitPerformanceCSS,enter:enterManualGraphics,defs:GRAPHICS,invalidate:invalidateGraphicsSnapshot,runtime:graphicsRuntimeLevel};')(Lampa,doc,()=>stored.mode||mode,()=>mode,()=>true,'mode',()=>{});
  assert.equal(api.level('panel_blur'),'low');assert.equal(api.level('filters'),'ultra');assert.equal(api.level('hero'),'high');
  api.enter();assert.equal(stored.mode,'manual');assert.equal(api.level('panel_blur'),'low');
  stored.appletv_agnative_graphics_panel_blur='high';api.invalidate();api.sync();assert.equal(attrs['data-glass-opt-panel-blur'],'high');assert.equal(attrs['data-glass-opt-filters'],'ultra');
  const css=api.split('body.glass[data-agnative-perf="ultra"] .card.focus .card__view { filter:none; box-shadow:none; transform:none; transition:none; }');
  for(const id of ['filters','shadows','focus','card-motion'])assert.ok(css.includes('data-glass-opt-'+id+'="ultra"'));
  assert.ok(css.includes(':not([data-glass-opt-filters])'));
  assert.equal(api.defs.length,18);
  assert.equal(api.runtime('panel_blur'),'high');
});
test('mouse parallax and orbit runtime removed, legacy settings no longer applied',()=>{
  assert.ok(!/function (initGlareRuntime|bindInputModeDetector|stepOrbit|flushGlare)/.test(source));
  assert.ok(!/var\(--atv-|var\(--rx,|var\(--gx,/.test(source));
  assert.ok(source.includes("document.body.setAttribute(CARD_ANIM_ATTR, 'off')"));
  assert.ok(source.includes("function registerGraphicsSettings()"));
  assert.ok(source.includes("Lampa.Storage.set(def.id,v)"));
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
test('cinema height uses visible scroll bounds',()=>{
  const block=source.slice(source.indexOf('    function cinemaAvailableHeight('),source.indexOf('    function syncCinemaLayer('));
  const height=new Function(block+';return cinemaAvailableHeight;')();
  assert.equal(height(938,80,938,20,0),838);
  assert.equal(height(1080,110,1040,24,60),846);
  assert.equal(height(720,100,900,20,0),600);
  assert.equal(height(100,80,90,30,0),0);
});
test('cinema art mounts once in viewport background and is removed on activity changes',()=>{
  let active=true, root=null, removed=0, attrs={}, mounted=[];
  const body={classList:{add:k=>attrs[k]=true,remove:k=>delete attrs[k]}};
  const layer={appendChild(n){mounted.push(n);n.parentNode=this;},removeChild(n){mounted=mounted.filter(x=>x!==n);n.parentNode=null;removed++;}};
  const doc={body}, win={innerWidth:1920,innerHeight:1080};
  const Lampa={Storage:{field:k=>k==='background'}};
  const makeRoot=()=>({__glassCinemaArt:{},__glassCinemaShade:{},style:{setProperty(k,v){this[k]=v;}},closest:()=>({getBoundingClientRect:()=>({top:80,bottom:1080})}),getBoundingClientRect:()=>({top:120})});
  const qs=q=>q==='.background'?layer:q==='.navigation-bar'?null:root;
  const block=source.slice(source.indexOf('    var cinemaLayerRoot = null;'),source.indexOf('    // Cinematic full card, inspired by Tvigl'));
  const api=new Function('document','window','Lampa','qs','pluginEnabled',block+';return {sync:syncCinemaLayer,clear:clearCinemaLayer};')(doc,win,Lampa,qs,()=>active);
  root=makeRoot();api.sync(false);assert.equal(mounted.length,2);assert.equal(root.style['--glass-cinema-height'],'960px');
  api.sync(false);assert.equal(mounted.length,2);
  root=makeRoot();api.sync(false);assert.equal(removed,2);assert.equal(mounted.length,2);
  root=null;api.sync(false);assert.equal(mounted.length,0);assert.equal(attrs['glass-cinema-active'],undefined);
  root=makeRoot();api.sync(false);active=false;api.sync(false);assert.equal(mounted.length,0);
});
test('cinema content has one height budget and bottom breathing room',()=>{
  assert.ok(source.includes(".background > .glass-cinema-art"));
  assert.ok(source.includes("padding:0 2.8vw 6vh !important"));
  assert.ok(source.includes("min-height:0 !important; flex:1 0 auto !important; align-items:flex-end"));
  assert.ok(!source.includes("min-height:calc(96vh - var(--glass-header-reserve"));
});

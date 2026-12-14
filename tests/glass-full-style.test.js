/* Full card glass — inspect CSS emitted by the actual injectStyle function. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass.js'),'utf8');
const body=source.slice(source.indexOf('// BEGIN FULL CARD GLASS'),source.indexOf('// END FULL CARD GLASS'));
const declarations=[...body.matchAll(/\b([A-Z][A-Z_]+)\b/g)].map(m=>m[1]).filter(x=>!['BEGIN','FULL','CARD','GLASS','END'].includes(x));
const names=[...new Set(declarations)];
// Evaluate the actual JS array fragment with synthetic theme attributes.
const css=new Function(...names,'return ['+body+'].join("\\n");')(...names.map(n=>n==='BODY_CLASS'?'glass':n==='PERF_ATTR'?'data-perf':n.toLowerCase()));
function rules(selector){
  return [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(m=>m[1].split(',').some(x=>x.trim()===selector)).map(m=>m[2]);
}
test('full card keeps native poster geometry and uses same main-card radius',()=>{
  const poster=rules('body.glass .full-start-new__poster').join(';');
  assert.match(poster,/border-radius:1\.55em/);
  assert.doesNotMatch(poster,/padding-bottom|object-fit|opacity:|display:/);
  assert.match(source,/\.card \.card__view \{[^\n]*border-radius:1\.55em/);
});
test('header reserves space in flow without translating adjacent rows',()=>{
  assert.match(source,/\.full-start, body\.' \+ BODY_CLASS \+ ' \.full-start-new \{ padding-top:3em/);
  assert.doesNotMatch(source,/\.full-start-new ~ \.items-line[^\n]*translateY/);
});
test('action buttons retain native visibility, stable labels and wrap',()=>{
  const b=rules('body.glass .full-start-new__buttons > .full-start__button').join(';');
  assert.match(b,/border-radius:999px/);
  assert.match(b,/background:rgba\(22,24,30,.28\)/);
  assert.doesNotMatch(b,/\bdisplay:/);
  assert.match(rules('body.glass .full-start-new__buttons').join(';'),/flex-wrap:wrap/);
  assert.match(rules('body.glass .full-start-new__buttons > .full-start__button > span:not(.hide)').join(';'),/display:block/);
  assert.doesNotMatch(css,/\.buttons--container/);
});
test('focus and loading stay distinct without moving controls',()=>{
  const b=rules('body.glass .full-start-new__buttons > .full-start__button.focus').join(';');
  assert.match(b,/rgba\(86,141,255,.92\)/);assert.match(b,/transform:none/);
  assert.match(rules('body.glass .full-start-new__buttons > .full-start__button.loading:before').join(';'),/filter:none/);
  assert.match(css,/\.true--mobile .full-start-new__buttons > \.full-start__button[^{]*\{ min-height:44px !important; min-width:44px/);
});
test('rating and metadata use existing nodes without forcing visibility',()=>{
  const rate=rules('body.glass .full-start-new .full-start__rate').join(';');
  assert.match(rate,/border-radius:999px/);assert.doesNotMatch(rate,/\bdisplay:/);
  assert.match(css,/\.full-descr__left \{[^}]*border-radius:1\.35em/);
  assert.match(css,/\.full-descr__tags \.tag-count\.focus/);
});
test('responsive typography and low/ultra effects are scoped to active theme',()=>{
  assert.match(css,/@media \(max-width:900px\)/);assert.match(css,/@media \(max-width:480px\)/);
  assert.match(css,/body\.glass\[data-perf="ultra"\][^{]*\.full-start__button[^{]*\{ transition:none/);
  assert.match(css,/body\.glass\[data-perf="low"\][^{]*\.full-start__button[^{]*\{ transition-duration:\.12s/);
  assert.doesNotMatch(css,/backdrop-filter:/);
  assert.doesNotMatch(css,/url\(/);
});

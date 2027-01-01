const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass-duplicate.js'),'utf8');
const take=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)));
const cssCode=take('    function unifiedPanelAppearanceCSS(', '    function injectStyle(');
function render(){return new Function('BODY_CLASS',cssCode+';return unifiedPanelAppearanceCSS();')('appletv-agnative-topnav');}
const root='body.appletv-agnative-topnav:not(.player--viewing)[data-glass-opt-panel-blur]';
function rules(css,selector){return [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(m=>m[1].trim().split(',').includes(selector)).map(m=>m[2]);}
const outer=['.agnative-topnav-shell__inner','.agnative-topnav-rightdock','.agnative-leftdock','.navigation-bar__body','.settings__content','.settings__content.layer--height','.selectbox__content','.selectbox__content.layer--height','.modal:not(.modal--full) .modal__content'];
const dense=['.head__navigator','.head__menu-icon','.head .open--profile:not(.focus):not(.hover)','.head__actions .watch-history__filter','.agnative-topnav-clock','.settings-input__content','.settings-input__content.layer--height','.settings-input--free','.modal.modal--full .modal__content'];
test('shade is no longer an option, data attribute, storage read or reset write',()=>{
  assert.doesNotMatch(source,/appletv_agnative_duplicate_panel_shade|data-glass-panel-shade|panelShade|syncPanelShade|Цвет стекла/);
  assert.doesNotMatch(cssCode,/Lampa\.Storage|localStorage|document\.|setTimeout|requestAnimationFrame/);
});
test('approved lighter shade matches the former dim + tinted Settings composite',()=>{
  const glass=rules(render(),root+'[data-glass-opt-panel-blur][data-glass-opt-panel-blur="high"] .settings__content')[1];
  const components=v=>v.match(/[\d.]+/g).map(Number);
  const luminance=rgb=>rgb.map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
  const [r,g,b,a]=components(glass.match(/background:(rgba\([^)]+\))/)[1]);const bg=[r,g,b].map(v=>v*a+255*(1-a));const secondary=bg.map(v=>v*.1+255*.9);
  assert.equal(a,.5824);
  // One-layer equivalent of former black dim .28 + RGB(22,24,30) .42.
  assert.ok(Math.abs(a-(1-(1-.28)*(1-.42)))<1e-10);
  for(const [newChannel,oldChannel] of [[r,22],[g,24],[b,30]])assert.ok(Math.abs(newChannel*a-oldChannel*.42)<.3);
  assert.ok((luminance([255,255,255])+.05)/(luminance(bg)+.05)>=4.5);
  // The chosen lighter panel retains the existing locally shadowed labels;
  // no claim of 4.5:1 for translucent secondary text on a pure-white scene.
  assert.ok((luminance(secondary)+.05)/(luminance(bg)+.05)>=4.1);
});
test('fixed material keeps the approved equivalent Settings tint across blur and matte, with dense unsupported fallback',()=>{
  const css=render();
  assert.match(source,/singleWindowBlurCSS\(\) \+ '\\n' \+ unifiedPanelAppearanceCSS\(\)/);
  assert.match(css,/@supports \(\(backdrop-filter:blur\(1px\)\) or \(-webkit-backdrop-filter:blur\(1px\)\)\)/);
  assert.doesNotMatch(css,/saturate\(|url\(|var\(--|\.card(?:[-_.:#\s]|$)|\.player(?!--viewing)(?:[-_.:#\s]|$)/);
  {
    const c={glass:'rgba(16,17,22,0.5824)',dense:'rgba(16,17,22,0.90)'},shadeRoot=root+'[data-glass-opt-panel-blur]';
    const mode=m=>shadeRoot+'[data-glass-opt-panel-blur="'+m+'"] ';
    for(const s of [...outer,...dense]){
      const high=rules(css,mode('high')+s);
      assert.equal(high.length,outer.includes(s)?2:1,s);
      assert.match(high[0],new RegExp('^background:'+c.dense.replace(/[()]/g,'\\$&')));assert.match(high[0],/backdrop-filter:none/);
      if(outer.includes(s)){assert.ok(high[1].startsWith('background:'+c.glass));assert.match(high[1],/backdrop-filter:blur\(1\.6em\)/);}
      const matte=rules(css,mode('low')+s)[0];assert.ok(matte.startsWith('background:'+(outer.includes(s)?c.glass:c.dense)));assert.match(matte,/backdrop-filter:none/);assert.doesNotMatch(matte,/gradient|blur\(/);
      assert.deepEqual(rules(css,mode('ultra')+s),[]);
    }
  }
});
test('only a genuine outer surface receives the true blur, hidden/covered/nested controls do not',()=>{
  const css=render(),strong=root+'[data-glass-opt-panel-blur][data-glass-opt-panel-blur]';
  for(const s of ['.agnative-topnav-rightdock .agnative-topnav-clock','.settings-input--free .settings-input__content','.settings-input--free .settings-input__content.layer--height']){
    const d=rules(css,strong+' '+s)[0];assert.match(d,/background:transparent/);assert.match(d,/backdrop-filter:none/);
  }
  assert.match(rules(css,strong+' .agnative-leftdock:not(.is-visible)')[0],/backdrop-filter:none/);
  for(const s of ['.settings__layer','.selectbox__layer','.settings-input','.modal','.agnative-leftdock__item','.settings-folder','.settings-param','.selectbox-item','.head .open--profile'])assert.match(rules(css,root+' '+s)[0],/backdrop-filter:none/);
  const covered=strong+'.settings--open.selectbox--open';
  const d=rules(css,covered+' .settings__content')[0];assert.match(d,/visibility:hidden/);assert.match(d,/backdrop-filter:none/);
  assert.match(css,/@supports \(width:min\(32em, 42vw\)\)\{@media \(min-width:768px\)\{/);
  assert.match(rules(css,covered+'[data-glass-opt-ui-motion="high"] .settings__content')[0],/visibility 0s \.30s, backdrop-filter 0s \.30s/);
  assert.doesNotMatch(css,/[;{]\s*(?:pointer-events|display|position|width|height|top|left|right|bottom|z-index|padding|margin|clip-path|filter)\s*:/);
  assert.doesNotMatch(css,/\.card(?:[-_.:#\s]|$)|setTimeout|requestAnimationFrame/);
});

test('smooth nested panels share one stationary material without replacing native slide, geometry or input',()=>{
  const css=render(),start=css.indexOf('@supports (width:min(32em, 42vw)){@media (min-width:768px){');
  assert.ok(start>0);
  const scope=css.slice(start),guard='@supports ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){';
  const shared=scope.slice(scope.indexOf(guard));
  assert.ok(shared.startsWith(guard));assert.ok(shared.replace(/\s/g,'').endsWith('}}}'));
  const base=root+'[data-glass-opt-panel-blur][data-glass-opt-panel-blur].settings--open.selectbox--open';
  const smooth=base+'[data-glass-opt-panel-blur="high"][data-glass-opt-ui-motion="high"]:not(:has(> .modal)):not(:has(> .settings-input)) ';
  for(const s of ['.settings__content','.settings__content.layer--height']) {
    assert.match(rules(scope,base+' '+s)[0],/visibility:hidden/);
    const d=rules(shared,smooth+s)[0];assert.match(d,/visibility:visible/);assert.match(d,/backdrop-filter:blur\(1\.6em\)/);
    assert.match(d,/border-color:transparent/);assert.match(d,/box-shadow:none/);assert.doesNotMatch(d,/visibility [0-9]|backdrop-filter [0-9]/);
  }
  assert.deepEqual(rules(shared,smooth+'.settings__content > *'),['visibility:hidden !important;']);
  for(const s of ['.selectbox__content','.selectbox__content.layer--height']) {
    const d=rules(shared,smooth+s)[0];assert.match(d,/background:transparent/);assert.match(d,/backdrop-filter:none/);
    assert.doesNotMatch(d,/animation:|transition:|opacity:|transform:|border:|box-shadow:/);
  }
  // The equivalent matte transition keeps the same material plane, shape
  // and duration without accumulating two translucent tints or enabling blur.
  const matte=smooth.replace('[data-glass-opt-panel-blur="high"]','[data-glass-opt-panel-blur="low"]');
  for(const name of ['.settings__content','.settings__content.layer--height','.settings__content > *','.selectbox__content','.selectbox__content.layer--height']){
    const high=rules(shared,smooth+name)[0],low=rules(shared,matte+name)[0];
    assert.equal(low,high.replaceAll('blur(1.6em)','none'),name);
  }
  assert.match(source,/animation: agnativeSelectboxIn \.28s cubic-bezier\(\.22,\.61,\.36,1\) both/);
  assert.doesNotMatch(shared,/pointer-events|\.selectbox__layer|\.settings__layer|animation:none/);
});

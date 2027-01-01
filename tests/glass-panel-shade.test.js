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
const header=['.agnative-topnav-shell__inner','.agnative-topnav-rightdock'];
const compact=header.concat('.navigation-bar__body');
const action='.activity--active:not(.activity--load) .full-start-new.glass-cinematic .full-start-new__buttons:not(.hide)';
const popup='.modal:not(.modal--full) .modal__content';
const expectedFilter=s=>s===popup?'blur(1.6em)':compact.includes(s)?'blur(18px) saturate(140%)':'blur(22px) saturate(140%)';
const dense=['.head__navigator','.head__menu-icon','.head .open--profile:not(.focus):not(.hover)','.head__actions .watch-history__filter','.agnative-topnav-clock','.settings-input__content','.settings-input__content.layer--height','.settings-input--free','.modal.modal--full .modal__content'];
test('shade is no longer an option, data attribute, storage read or reset write',()=>{
  assert.doesNotMatch(source,/appletv_agnative_duplicate_panel_shade|data-glass-panel-shade|panelShade|syncPanelShade|Цвет стекла/);
  assert.doesNotMatch(cssCode,/Lampa\.Storage|localStorage|document\.|setTimeout|requestAnimationFrame/);
});
test('raw original Settings tint is exact and optional .28 dim recreates the former composite',()=>{
  const glass=rules(render(),root+'[data-glass-opt-panel-blur][data-glass-opt-panel-blur="high"] .settings__content')[1];
  const components=v=>v.match(/[\d.]+/g).map(Number);
  const lum=rgb=>rgb.map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
  const [r,g,b,a]=components(glass.match(/background:(rgba\([^)]+\))/)[1]);
  assert.deepEqual([r,g,b,a],[22,24,30,.42]);
  const raw=[r,g,b].map(v=>v*a+255*(1-a));
  const dimmed=[r,g,b].map(v=>v*a+255*(1-.28)*(1-a));
  assert.ok(Math.abs(1-(1-.28)*(1-a)-.5824)<1e-10);
  // Raw is purposely brighter; fully white artwork is the theoretical worst
  // case. Optional dim restores the old contrast without changing text.
  assert.ok((lum([255,255,255])+.05)/(lum(raw)+.05)>2.6);
  assert.ok((lum([255,255,255])+.05)/(lum(dimmed)+.05)>4.6);
  assert.ok(lum(dimmed)<lum(raw));
});
test('fixed material keeps the original raw Settings tint across blur and matte, with dense unsupported fallback',()=>{
  const css=render();
  assert.match(source,/singleWindowBlurCSS\(\) \+ '\\n' \+ unifiedPanelAppearanceCSS\(\)/);
  assert.match(css,/@supports \(\(backdrop-filter:blur\(1px\)\) or \(-webkit-backdrop-filter:blur\(1px\)\)\)/);
  assert.doesNotMatch(css,/url\(|var\(--|\.card(?:[-_.:#\s]|$)|\.player(?!--viewing)(?:[-_.:#\s]|$)/);
  {
    const c={glass:'rgba(22,24,30,0.42)',header:'rgba(22,24,30,0.28)',dense:'rgba(16,17,22,0.90)'},shadeRoot=root+'[data-glass-opt-panel-blur]';
    const mode=m=>shadeRoot+'[data-glass-opt-panel-blur="'+m+'"] ';
    for(const s of [...outer,...dense]){
      const high=rules(css,mode('high')+s);
      assert.equal(high.length,outer.includes(s)?2:1,s);
      assert.match(high[0],new RegExp('^background:'+c.dense.replace(/[()]/g,'\\$&')));assert.match(high[0],/backdrop-filter:none/);
      const fill=header.includes(s)?c.header:c.glass;
      if(outer.includes(s)){assert.ok(high[1].startsWith('background:'+fill));assert.equal(high[1],'background:'+fill+' !important; backdrop-filter:'+expectedFilter(s)+' !important; -webkit-backdrop-filter:'+expectedFilter(s)+' !important;');}
      const matte=rules(css,mode('low')+s)[0];assert.ok(matte.startsWith('background:'+(outer.includes(s)?fill:c.dense)));assert.match(matte,/backdrop-filter:none/);assert.doesNotMatch(matte,/gradient|blur\(/);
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
    const d=rules(shared,smooth+s)[0];assert.match(d,/visibility:visible/);assert.ok(d.includes('backdrop-filter:blur(22px) saturate(140%) !important;'));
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
    assert.equal(low,high.replaceAll('blur(22px) saturate(140%)','none'),name);
  }
  assert.match(source,/animation: agnativeSelectboxIn \.28s cubic-bezier\(\.22,\.61,\.36,1\) both/);
  assert.doesNotMatch(shared,/pointer-events|\.selectbox__layer|\.settings__layer|animation:none/);
});

test('saturation belongs only to named local surfaces and the existing action wrapper, never a regular filter',()=>{
  const css=render(), high=root+'[data-glass-opt-panel-blur][data-glass-opt-panel-blur="high"] ';
  const shared=root+'[data-glass-opt-panel-blur][data-glass-opt-panel-blur].settings--open.selectbox--open[data-glass-opt-panel-blur="high"][data-glass-opt-ui-motion="high"]:not(:has(> .modal)):not(:has(> .settings-input)) ';
  const allowed=new Map();
  for(const value of ['100','110','120','130','140']){
    const scope=value==='140'?'':'[data-glass-panel-saturation="'+value+'"]';
    for(const sel of outer.filter(s=>s!==popup).concat(action)){
      allowed.set(high.trim()+scope+' '+sel,(compact.includes(sel)||sel===action)?18:22);
    }
    for(const sel of ['.settings__content','.settings__content.layer--height'])allowed.set(shared.trim()+scope+' '+sel,22);
  }
  const found=new Set();
  for(const [,selectors,body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)){
    if(!/backdrop-filter:blur\((18|22)px\)/.test(body))continue;
    for(const sel of selectors.trim().split(',')){
      assert.ok(allowed.has(sel),sel);found.add(sel);
      const value=sel.match(/data-glass-panel-saturation="(\d+)"/)?.[1]||'140';
      const expected='blur('+allowed.get(sel)+'px)'+(value==='100'?'':' saturate('+value+'%)');
      assert.ok(body.includes('backdrop-filter:'+expected+' !important;'),sel);
      assert.ok(body.includes('-webkit-backdrop-filter:'+expected+' !important;'),sel);
      assert.doesNotMatch(body,/(?:^|;)\s*(?:-webkit-)?filter:/);
    }
  }
  assert.deepEqual(found,new Set(allowed.keys()));
  // No other saturate declaration, including popups, hidden controls or player.
  for(const [,selectors,body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g))if(body.includes('saturate('))for(const sel of selectors.trim().split(','))assert.ok(allowed.has(sel),sel);
});

test('only the foreground loaded film action capsule gains the small header filter; controls and player keep the base CSS',()=>{
  const css=render(), prefix=root+'[data-glass-opt-panel-blur]';
  const low=prefix+'[data-glass-opt-panel-blur="low"] ',high=prefix+'[data-glass-opt-panel-blur="high"] ';
  const tint='background:rgba(22,24,30,0.28) !important; ';
  const noBlur='backdrop-filter:none !important; -webkit-backdrop-filter:none !important;';
  const blur='backdrop-filter:blur(18px) saturate(140%) !important; -webkit-backdrop-filter:blur(18px) saturate(140%) !important;';
  assert.deepEqual(rules(css,low+action),[tint+noBlur]);
  assert.deepEqual(rules(css,high+action),[tint+blur]);
  const start=css.indexOf('@supports ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){');
  assert.equal(css.slice(0,start).includes(high+action),false,'legacy browser must not acquire filter');
  assert.ok(css.slice(start,css.indexOf('}',css.indexOf(high+action))+1).includes(high+action));
  assert.doesNotMatch(css,/\.full-start__buttons|\.full-start__button(?!s)/);
  // Existing shared controls supply the original material even when the
  // activity is inactive, the theme filter unsupported or the player open.
  const legacyCode=take('    function unifiedControlsCSS(', '    // END UNIFIED CONTROLS');
  const legacyCSS=new Function('BODY_CLASS',legacyCode+';return unifiedControlsCSS();')('appletv-agnative-topnav');
  const full='body.appletv-agnative-topnav .full-start-new.glass-cinematic .full-start-new__buttons';
  const base=rules(legacyCSS,full)[0];assert.match(base,/background:rgba\(22,24,30,\.28\) !important/);assert.match(base,/backdrop-filter:none !important/);
  const control=rules(legacyCSS,full+' > .full-start__button')[0];assert.match(control,/backdrop-filter:none !important/);assert.match(control,/background:transparent !important/);
  assert.match(rules(legacyCSS,full+' > .full-start__button.focus')[0],/background:rgba\(255,255,255,\.14\)/);
});

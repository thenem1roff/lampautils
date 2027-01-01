const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass-duplicate.js'),'utf8');
const block=source.slice(source.indexOf('    function singleWindowBlurCSS('),source.indexOf('    // Single material for visible menu surfaces.'));
const css=new Function('BODY_CLASS',block+';return singleWindowBlurCSS();')('appletv-agnative-topnav');
const base='body.appletv-agnative-topnav[data-glass-opt-panel-blur="high"]';
const root=base+'[data-glass-opt-panel-blur="high"]';
function rule(selector){
  for(const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g))if(m[1].trim().split(',').includes(selector))return m[2];
}
test('high has one true 12px filter on each visible Settings/Select panel, neutral alpha and no saturation',()=>{
  assert.match(source,/homeCSS\(\) \+ '\\n' \+ singleWindowBlurCSS\(\)/);
  for(const sel of ['.settings__content','.settings__content.layer--height','.selectbox__content','.selectbox__content.layer--height']){
    const d=rule(root+' '+sel);
    assert.equal(d,'background:rgba(70,70,70,.36) !important; backdrop-filter:blur(12px) !important; -webkit-backdrop-filter:blur(12px) !important;');
  }
  assert.doesNotMatch(css,/saturate\(|blur\((?!12px\))|url\(|var\(--|\.player|\.card(?:[-_.:#\s]|$)|\.agnative-(?:topnav|leftdock)|\.settings-input|\.modal/);
});
test('high overlay is invisible without live blur but keeps stock hit area and panel transitions',()=>{
  for(const sel of ['.settings__layer','.selectbox__layer']){
    assert.equal(rule(root+' '+sel),'background:transparent !important; backdrop-filter:none !important; -webkit-backdrop-filter:none !important; animation:none !important;');
  }
  assert.doesNotMatch(css,/[;{]\s*(?:pointer-events|display|position|width|height|top|left|right|bottom|z-index|transform|border|padding|margin|box-shadow)\s*:/);
  assert.match(source,/\.settings__layer \{[\s\S]{0,800}?pointer-events: auto !important/);
  assert.match(source,/\.selectbox__layer \{[\s\S]{0,800}?pointer-events: auto !important/);
  // Every emitted selector begins with the explicit high mode on the theme body:
  // never alter native settings, matte/opaque mode or the unrelated surfaces.
  for(const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g))for(const sel of m[1].trim().split(','))assert.ok(sel.startsWith(base)||sel.startsWith('body.appletv-agnative-topnav[data-glass-opt-panel-blur="low"]'));
});
test('approved subtle text shadow is shared by high and matte; selected item geometry unchanged',()=>{
  const shadow='text-shadow:0 1px 2px rgba(0,0,0,.95), 0 0 2px rgba(0,0,0,.7) !important;';
  for(const sel of ['.settings__title','.selectbox__title','.settings-folder:not(.focus):not(.hover) .settings-folder__name','.settings-param:not(.focus):not(.hover) .settings-param__name','.selectbox-item:not(.focus):not(.hover) .selectbox-item__title','.settings-folder.focus .settings-folder__name','.settings-param.focus .settings-param__name'])assert.equal(rule(base+' '+sel),shadow);
  for(const sel of ['.settings-folder:not(.focus):not(.hover) .settings-folder__descr','.settings-param:not(.focus):not(.hover) .settings-param__descr','.settings-param:not(.focus):not(.hover) .settings-param__value'])assert.equal(rule(base+' '+sel),'color:rgba(255,255,255,.85) !important; '+shadow);
  assert.equal(rule(base+' .selectbox-item.selected .selectbox-item__title'),undefined);
  const low='body.appletv-agnative-topnav[data-glass-opt-panel-blur="low"]';
  for(const name of ['.settings__title','.selectbox__title','.settings-folder:not(.focus):not(.hover) .settings-folder__name','.settings-param:not(.focus):not(.hover) .settings-param__descr','.settings-param:not(.focus):not(.hover) .settings-param__value'])
    assert.equal(rule(low+' '+name),rule(base+' '+name));
  assert.equal(rule(low+low.slice(low.indexOf('['))+' .settings__content'),undefined);
});
test('only fully overlapping wide settings/select sheet drops the lower visual filter while both are open',()=>{
  const nested=root+'.settings--open.selectbox--open';
  assert.match(css,/@supports \(width:min\(32em, 42vw\)\)\{\s*@media \(min-width:768px\)\{/);
  for(const sel of ['.settings__content','.settings__content.layer--height']){
    assert.equal(rule(nested+' '+sel),'visibility:hidden !important; backdrop-filter:none !important; -webkit-backdrop-filter:none !important;');
  }
  assert.equal(rule(nested+' .selectbox__content'),undefined);
  for(const sel of ['.settings__content','.settings__content.layer--height']){
    assert.equal(rule(nested+'[data-glass-opt-ui-motion="high"] '+sel),'transition:transform .28s cubic-bezier(.22,.61,.36,1), opacity .2s ease, visibility 0s .30s, backdrop-filter 0s .30s, -webkit-backdrop-filter 0s .30s !important;');
  }
  assert.doesNotMatch(css,/@media \(max-width:480px\)|display:none|opacity:0 !important|pointer-events:none/);
});

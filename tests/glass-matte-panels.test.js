const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass-duplicate.js'),'utf8');
const graphicsCode=source.slice(source.indexOf('    var EXPERIMENTAL_COMPONENT ='),source.indexOf('    function detectFlexGapSupport()'));
const cssCode=source.slice(source.indexOf('    function mattePanelCSS('),source.indexOf('    function injectStyle('));
function fixture(stored={}, enabled=true){
  const attrs={},writes=[],options={}; let patches=0;
  const Lampa={Storage:{get:(k,d)=>Object.hasOwn(stored,k)?stored[k]:d,set:(k,v)=>{writes.push(k);stored[k]=v;}},
    SettingsApi:{addParam:p=>options[p.param.name]=p},Select:{show:p=>options.select=p},Controller:{enabled:()=>({name:'settings'}),toggle:()=>{}}};
  const doc={body:{getAttribute:k=>attrs[k],setAttribute:(k,v)=>attrs[k]=v,removeAttribute:k=>delete attrs[k]}};
  const api=new Function('Lampa','document','pluginEnabled','PERF_MODE_KEY','FOCUS_BG_QUALITY_KEY','getFocusBackgroundQuality','qsa','schedulePatch',graphicsCode+';function syncPerfMode(){syncGraphicsEffects();}return {sync:syncGraphicsEffects,register:registerGraphicsSettings,level:graphicsLevel,defs:GRAPHICS};')(Lampa,doc,()=>enabled,'mode','quality',()=> 'medium',()=>[],()=>patches++);
  return {api,attrs,writes,options,stored,patches:()=>patches};
}
const key='appletv_agnative_duplicate_graphics_panel_blur';
const attr='data-glass-opt-panel-blur';
test('matte is the existing low choice, not a fourth value or changed preset',()=>{
  const expected={high:'Размытие',low:'Матовое',ultra:'Непрозрачные'};
  for(const [mode,level] of [['min','low'],['common','high'],['max','high']]){
    const f=fixture({mode}); f.api.sync();
    assert.deepEqual(f.api.defs.find(d=>d.id==='panel_blur').values,expected);
    assert.equal(f.attrs[attr],level);
    assert.deepEqual(f.writes,[]);
  }
  for(const level of Object.keys(expected)){
    const stored={mode:'custom',appletv_agnative_duplicate_graphics_base:'max',[key]:level,appletv_agnative_duplicate_graphics_badge_blur:'ultra'};
    const f=fixture(stored); f.api.sync();
    assert.equal(f.attrs[attr],level);
    assert.equal(f.attrs['data-glass-opt-badge-blur'],'ultra');
    assert.deepEqual(f.writes,[]);
  }
  const invalid=fixture({mode:'custom',appletv_agnative_duplicate_graphics_base:'min',[key]:'obsolete'});invalid.api.sync();
  assert.equal(invalid.attrs[attr],'low');assert.equal(invalid.stored[key],'obsolete');assert.deepEqual(invalid.writes,[]);
});
test('real settings registration selects high/low/ultra, keeps other custom options and restores on restart',()=>{
  const f=fixture({mode:'custom',appletv_agnative_duplicate_graphics_base:'common',[key]:'high',appletv_agnative_duplicate_graphics_badge_blur:'ultra'});
  f.api.register(); f.api.sync();
  assert.equal(Object.keys(f.options).filter(k=>k===key).length,1);
  for(const level of ['low','ultra','high','low']){
    f.options[key].onChange();
    const items=f.options.select.items;
    assert.deepEqual(items.map(i=>[i.value,i.title]),[['high','Размытие'],['low','Матовое'],['ultra','Непрозрачные']]);
    assert.equal(items.find(i=>i.selected).value,f.stored[key]);
    f.options.select.onSelect(items.find(i=>i.value===level));
    assert.equal(f.stored[key],level);assert.equal(f.attrs[attr],level);
    assert.equal(f.attrs['data-glass-opt-badge-blur'],'ultra');
  }
  assert.deepEqual(f.writes,[key,key,key,key]);assert.equal(f.patches(),4);
  const restarted=fixture({...f.stored});restarted.api.sync();
  assert.equal(restarted.attrs[attr],'low');assert.deepEqual(restarted.writes,[]);
  const disabled=fixture({...f.stored},false);disabled.api.sync();assert.equal(disabled.attrs[attr],undefined);assert.deepEqual(disabled.writes,[]);
});
function matteRules(){
  const css=new Function('BODY_CLASS',cssCode+';return mattePanelCSS();')('appletv-agnative-topnav');
  const root='body.appletv-agnative-topnav[data-glass-opt-panel-blur="low"][data-glass-opt-panel-blur="low"] ';
  const rules={}; for(const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)){
    for(const selector of m[1].trim().split(',')){assert.ok(selector.startsWith(root));rules[selector.slice(root.length)]=m[2];}
  }
  return {css,rules};
}
test('matte is scoped static translucent color, with no live blur on native window overlays',()=>{
  const {css,rules}=matteRules();
  assert.match(source,/homeCSS\(\) \+ '\\n' \+ mattePanelCSS\(\)/);
  const nav=['.head__navigator','.head__menu-icon','.agnative-topnav-shell__inner','.agnative-topnav-rightdock','.agnative-topnav-clock','.navigation-bar__body','.head__actions .watch-history__filter'];
  const panels=['.agnative-leftdock','.settings__content','.settings__content.layer--height','.selectbox__content','.selectbox__content.layer--height','.modal__content','.modal__content.layer--height'];
  const keyboard=['.settings-input__content','.settings-input__content.layer--height','.settings-input--free'];
  for(const [selectors,alpha] of [[nav,'.80'],[panels,'.84'],[keyboard,'.88']])for(const selector of selectors){
    const d=rules[selector]; assert.ok(d,selector);
    assert.ok(d.includes(`background-color:rgba(23,26,34,${alpha}) !important`));
    assert.match(d,/background-image:linear-gradient\(/);assert.match(d,/border-color:rgba\(255,255,255,\.17\)/);
    assert.match(d,/backdrop-filter:none !important; -webkit-backdrop-filter:none !important; filter:none !important;/);
  }
  for(const selector of ['.settings__layer','.selectbox__layer','.modal']){
    assert.equal(rules[selector],'backdrop-filter:none !important; -webkit-backdrop-filter:none !important; filter:none !important;');
  }
  for(const selector of ['.agnative-topnav-rightdock .agnative-topnav-clock','.settings-input--free .settings-input__content','.settings-input--free .settings-input__content.layer--height']){
    assert.match(rules[selector],/^background:transparent !important/);
  }
  for(const name of ['.settings-param__descr','.settings-folder__descr','.settings-param-text','.settings-param-title > span'])
    assert.equal(rules['.settings__content '+name],'color:rgba(255,255,255,.70) !important;');
  assert.equal(rules['.settings__content .settings-param__value'],'color:rgba(255,255,255,.80) !important;');
  assert.doesNotMatch(css,/blur\(|url\(|var\(--|\.player|\.card(?:[-_.:#\s]|$)|(?:transition|animation|width|height|padding|margin|box-shadow)\s*:/);
});
test('static matte tint preserves backdrop transmission and contrast on black or white backgrounds',()=>{
  const {rules}=matteRules();
  const over=(top,bottom)=>bottom.map((v,i)=>top[i]*top[3]+v*(1-top[3]));
  const luminosity=rgb=>rgb.map(v=>v/255).map(v=>v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
  const contrast=(a,b)=>(Math.max(luminosity(a),luminosity(b))+.05)/(Math.min(luminosity(a),luminosity(b))+.05);
  // Use the real alpha values and both endpoints of the actual CSS gradient.
  for(const [selector,whiteText,highlight] of [['.agnative-topnav-shell__inner',.92,.14],['.settings__content',.82,.16],['.settings-input__content',.95,.16]]){
    const colors=[...rules[selector].matchAll(/rgba\((\d+),(\d+),(\d+),([.\d]+)\)/g)].slice(0,3).map(m=>m.slice(1).map(Number));
    const [base,a,b]=colors;assert.equal(colors.length,3);
    for(const tint of [a,b]){
      const transmission=(1-base[3])*(1-tint[3]);assert.ok(transmission>.08&&transmission<.20,selector+' '+transmission);
      for(const bg of [[0,0,0],[255,255,255]]){
        const panel=over(tint,over(base,bg));
        const focus=over([255,255,255,highlight],panel);
        assert.ok(contrast(over([255,255,255,whiteText],panel),panel)>=4.5,selector);
        assert.ok(contrast(over([255,255,255,whiteText],focus),focus)>=4.5,selector+' focus');
      }
    }
  }
  // The actual native settings layer remains rgba(0,0,0,.28). Its dimming
  // means even a white scene under a focused row retains legible small labels.
  const panel=over([108,122,145,.12],over([23,26,34,.84],over([0,0,0,.28],[255,255,255])));
  const focused=over([255,255,255,.12],panel);
  assert.ok(contrast(over([255,255,255,.70],focused),focused)>=4.5);
});

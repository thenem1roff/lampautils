const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass-duplicate.js'),'utf8');
const take=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)));
const shade=take('    var panelShadeKey=', '    var GRAPHICS = [');
const cssCode=take('    function unifiedPanelAppearanceCSS(', '    function injectStyle(');
const key='appletv_agnative_duplicate_panel_shade', attr='data-glass-panel-shade';
function fixture(stored={}, enabled=true){
  const writes=[],attrs={},changes=[]; const Lampa={Storage:{get:(k,d)=>Object.hasOwn(stored,k)?stored[k]:d,set:(k,v)=>{writes.push(k);stored[k]=v}}};
  const document={body:{getAttribute:k=>attrs[k],setAttribute:(k,v)=>{attrs[k]=v;changes.push([k,v]);},removeAttribute:k=>delete attrs[k]}};
  const a=new Function('Lampa','document','pluginEnabled','BODY_CLASS',shade+cssCode+';return {values:panelShadeValues,get:getPanelShade,color:panelShadeColor,sync:syncPanelShade,css:unifiedPanelAppearanceCSS};')(Lampa,document,()=>enabled,'appletv-agnative-topnav');
  return {a,attrs,writes,changes,stored,enable:v=>enabled=v};
}
const root='body.appletv-agnative-topnav:not(.player--viewing)[data-glass-panel-shade]';
function rules(css,selector){return [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(m=>m[1].trim().split(',').includes(selector)).map(m=>m[2]);}
const outer=['.agnative-topnav-shell__inner','.agnative-topnav-rightdock','.agnative-leftdock','.navigation-bar__body','.settings__content','.settings__content.layer--height','.selectbox__content','.selectbox__content.layer--height','.modal:not(.modal--full) .modal__content'];
const dense=['.head__navigator','.head__menu-icon','.head .open--profile:not(.focus):not(.hover)','.head__actions .watch-history__filter','.agnative-topnav-clock','.settings-input__content','.settings-input__content.layer--height','.settings-input--free','.modal.modal--full .modal__content'];
test('ten ordered shade choices, dark default, no profile write and idempotent application',()=>{
  const f=fixture({appletv_agnative_duplicate_perf_mode:'custom',appletv_agnative_duplicate_graphics_panel_blur:'low'});
  assert.deepEqual(Object.keys(f.a.values()),Array.from({length:10},(_,i)=>String(i+1)));
  assert.equal(f.a.values()['1'],'1 — Светлый');assert.equal(f.a.values()['10'],'10 — Тёмный');
  assert.equal(f.a.get(),'10');f.a.sync();f.a.sync();assert.deepEqual(f.changes,[[attr,'10']]);
  for(let i=1;i<=10;i++){f.stored[key]=i;f.a.sync();assert.equal(f.attrs[attr],String(i));}
  for(const invalid of ['0','11','NaN','10.5','',false]){f.stored[key]=invalid;assert.equal(f.a.get(),'10');f.a.sync();assert.equal(f.attrs[attr],'10');}
  assert.deepEqual(f.writes,[]);assert.equal(f.stored.appletv_agnative_duplicate_perf_mode,'custom');assert.equal(f.stored.appletv_agnative_duplicate_graphics_panel_blur,'low');
  f.enable(false);f.a.sync();assert.equal(f.attrs[attr],undefined);f.enable(true);f.stored[key]='3';f.a.sync();assert.equal(f.attrs[attr],'3');
  const restarted=fixture({...f.stored});restarted.a.sync();assert.equal(restarted.attrs[attr],'3');
  assert.match(source,/component:ADVANCED_COMPONENT,\s*param:\{name:panelShadeKey,type:'select',values:panelShadeValues\(\),default:'10'\},\s*field:\{name:'Цвет стекла'/);
  assert.match(source,/if \(e\.name===panelShadeKey\)\{syncPanelShade\(\);return;\}/);
  assert.match(source,/document\.body\.removeAttribute\('data-glass-panel-shade'\)/);
});
test('literal palette transitions from old light to near-stable dense dark, each step gets darker',()=>{
  const f=fixture();assert.equal(f.a.color(1).glass,'rgba(70,70,70,0.36)');assert.equal(f.a.color(10).glass,'rgba(16,17,22,0.62)');
  const components=v=>v.match(/[\d.]+/g).map(Number);
  for(let i=2;i<=10;i++){
    const a=components(f.a.color(i-1).glass),b=components(f.a.color(i).glass);
    assert.ok(b.slice(0,3).every((n,j)=>n<a[j]));assert.ok(b[3]>a[3]);
  }
  const luminance=rgb=>rgb.map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
  const [r,g,b,a]=components(f.a.color(10).glass);const bg=[r,g,b].map(v=>v*a+255*(1-a));const secondary=bg.map(v=>v*.1+255*.9);
  assert.ok((luminance(secondary)+.05)/(luminance(bg)+.05)>=4.5);
});
test('all shade/mode combinations share a bounded surface whitelist with literal no-blur fallback',()=>{
  const f=fixture(),css=f.a.css();
  assert.match(source,/singleWindowBlurCSS\(\) \+ '\\n' \+ unifiedPanelAppearanceCSS\(\)/);
  assert.match(css,/@supports \(\(backdrop-filter:blur\(1px\)\) or \(-webkit-backdrop-filter:blur\(1px\)\)\)/);
  assert.doesNotMatch(css,/saturate\(|url\(|var\(--|\.card(?:[-_.:#\s]|$)|\.player(?!--viewing)(?:[-_.:#\s]|$)/);
  for(let n=1;n<=10;n++){
    const c=f.a.color(n),shadeRoot=root+'[data-glass-panel-shade="'+n+'"]';
    const mode=m=>shadeRoot+'[data-glass-opt-panel-blur="'+m+'"] ';
    for(const s of [...outer,...dense]){
      const high=rules(css,mode('high')+s);
      assert.equal(high.length,outer.includes(s)?2:1,`${n} ${s}`);
      assert.match(high[0],new RegExp('^background:'+c.dense.replace(/[()]/g,'\\$&')));assert.match(high[0],/backdrop-filter:none/);
      if(outer.includes(s)){assert.ok(high[1].startsWith('background:'+c.glass));assert.match(high[1],/backdrop-filter:blur\(1\.6em\)/);}
      const matte=rules(css,mode('low')+s)[0];assert.ok(matte.includes(c.matte));assert.match(matte,/background-image:linear-gradient/);assert.doesNotMatch(matte,/blur\(/);
      const opaque=rules(css,mode('ultra')+s)[0];assert.ok(opaque.includes(c.solid));assert.match(opaque,/backdrop-filter:none/);assert.doesNotMatch(opaque,/gradient|blur\(/);
    }
  }
});
test('only a genuine outer surface receives the true blur, hidden/covered/nested controls do not',()=>{
  const css=fixture().a.css(),strong=root+'[data-glass-opt-panel-blur][data-glass-opt-panel-blur]';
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

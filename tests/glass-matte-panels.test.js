const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass-duplicate.js'),'utf8');
const graphicsCode=source.slice(source.indexOf('    var EXPERIMENTAL_COMPONENT ='),source.indexOf('    function detectFlexGapSupport()'));
const cssCode=source.slice(source.indexOf('    function unifiedPanelAppearanceCSS('),source.indexOf('    function injectStyle('));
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
test('only high and matte choices; former ultra is read as matte without changing profile or storage',()=>{
  const expected={high:'Размытие',low:'Матовое'};
  for(const [mode,level] of [['min','low'],['common','high'],['max','high']]){
    const f=fixture({mode}); f.api.sync();
    assert.deepEqual(f.api.defs.find(d=>d.id==='panel_blur').values,expected);
    assert.equal(f.attrs[attr],level);
    assert.deepEqual(f.writes,[]);
  }
  for(const level of ['high','low','ultra']){
    const stored={mode:'custom',appletv_agnative_duplicate_graphics_base:'max',[key]:level,appletv_agnative_duplicate_graphics_badge_blur:'ultra'};
    const f=fixture(stored); f.api.sync();
    assert.equal(f.attrs[attr],level==='ultra'?'low':level);
    assert.equal(f.attrs['data-glass-opt-badge-blur'],'ultra');
    assert.equal(f.stored[key],level);assert.deepEqual(f.writes,[]);
  }
  const invalid=fixture({mode:'custom',appletv_agnative_duplicate_graphics_base:'min',[key]:'obsolete'});invalid.api.sync();
  assert.equal(invalid.attrs[attr],'low');assert.equal(invalid.stored[key],'obsolete');assert.deepEqual(invalid.writes,[]);
});
test('real settings registration selects high/low, marks legacy opaque as matte and restores on restart',()=>{
  const f=fixture({mode:'custom',appletv_agnative_duplicate_graphics_base:'common',[key]:'ultra',appletv_agnative_duplicate_graphics_badge_blur:'ultra'});
  f.api.register(); f.api.sync();
  assert.equal(Object.keys(f.options).filter(k=>k===key).length,1);
  for(const level of ['low','high','low','high','low']){
    f.options[key].onChange();
    const items=f.options.select.items;
    assert.deepEqual(items.map(i=>[i.value,i.title]),[['high','Размытие'],['low','Матовое']]);
    assert.equal(items.find(i=>i.selected).value,f.stored[key]==='ultra'?'low':f.stored[key]);
    f.options.select.onSelect(items.find(i=>i.value===level));
    assert.equal(f.stored[key],level);assert.equal(f.attrs[attr],level);
    assert.equal(f.attrs['data-glass-opt-badge-blur'],'ultra');
  }
  assert.deepEqual(f.writes,[key,key,key,key,key]);assert.equal(f.patches(),5);
  const restarted=fixture({...f.stored});restarted.api.sync();
  assert.equal(restarted.attrs[attr],'low');assert.deepEqual(restarted.writes,[]);
  const disabled=fixture({...f.stored},false);disabled.api.sync();assert.equal(disabled.attrs[attr],undefined);assert.deepEqual(disabled.writes,[]);
});
function rules(css,selector){return [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(m=>m[1].trim().split(',').includes(selector)).map(m=>m[2]);}
const css=new Function('BODY_CLASS',cssCode+';return unifiedPanelAppearanceCSS();')('appletv-agnative-topnav');
const root='body.appletv-agnative-topnav:not(.player--viewing)[data-glass-opt-panel-blur]';
const base=(mode)=>root+'[data-glass-opt-panel-blur="'+mode+'"]';
const nav=['.agnative-topnav-shell__inner','.agnative-topnav-rightdock','.agnative-leftdock','.navigation-bar__body','.settings__content','.settings__content.layer--height','.selectbox__content','.selectbox__content.layer--height','.modal:not(.modal--full) .modal__content'];
const dense=['.head__navigator','.head__menu-icon','.head .open--profile:not(.focus):not(.hover)','.head__actions .watch-history__filter','.agnative-topnav-clock','.settings-input__content','.settings-input__content.layer--height','.settings-input--free','.modal.modal--full .modal__content'];
test('matte matches the high hue, opacity, text and overlays; only local blur toggles',()=>{
  for(const selector of [...nav,...dense]){
    const get=mode=>rules(css,root+'[data-glass-opt-panel-blur][data-glass-opt-panel-blur="'+mode+'"] '+selector);
    const high=get('high'),low=get('low');
    assert.equal(low.length,1,selector);
    assert.equal(high.length,nav.includes(selector)?2:1,selector);
    assert.equal(low[0],high.at(-1).replaceAll('blur(1.6em)','none'),selector);
  }
  for(const selector of ['.settings__layer','.selectbox__layer','.modal']){
    assert.deepEqual(rules(css,base('low')+' '+selector),rules(css,base('high')+' '+selector));
    assert.match(rules(css,base('low')+' '+selector)[0],/background:transparent/);
    assert.match(rules(css,base('low')+' '+selector)[0],/backdrop-filter:none/);
  }
  const popup='body.appletv-agnative-topnav.player--viewing[data-glass-opt-panel-blur="low"][data-glass-opt-panel-blur="low"]';
  for(const selector of [...nav,...dense,'.settings__layer','.selectbox__layer','.settings-input','.modal']){
    assert.match(rules(css,popup+' '+selector)[0],/backdrop-filter:none/);
  }
  assert.doesNotMatch(css,/linear-gradient|rgb\(16,17,22\)|data-glass-opt-panel-blur="ultra"|url\(|var\(--|setTimeout/);
});
test('matte keeps original high text contrast and shadow on white and black',()=>{
  const lum=rgb=>rgb.map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
  const blend=(color,alpha,background)=>background.map((v,i)=>color[i]*alpha+v*(1-alpha));
  for(const bg of [[0,0,0],[255,255,255]]){
    const matte=blend([16,17,22],.5824,bg);
    const text=blend([255,255,255],.85,matte);
    // Existing high secondary labels are 85% white + a dark text shadow.
    // Alpha-only worst-case contrast on a plain white scene is about 3.87
    // for 85% labels / 4.12 for 90%, without accounting for dark text shadow.
    // High and matte must match; retain full-white title contrast >=4.5.
    const high=blend([16,17,22],.5824,bg);
    assert.equal((lum(text)+.05)/(lum(matte)+.05),(lum(blend([255,255,255],.85,high))+.05)/(lum(high)+.05));
    assert.ok((lum(text)+.05)/(lum(matte)+.05)>=3.8);
    assert.ok((lum(blend([255,255,255],.90,matte))+.05)/(lum(matte)+.05)>=4.1);
    assert.ok((lum([255,255,255])+.05)/(lum(matte)+.05)>=4.5);
  }
});

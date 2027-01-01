/* Auto density, independent of resolution and native width-based font scaling. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','..','lampa-tv-os-glass.js'),'utf8');
const code="function glassModernLayout(){return !window.__legacyLayout;}"+source.slice(source.indexOf('    function adaptiveCardLayout('),source.indexOf('    function patchTopnav('));
function fixture(opts={}){
  const values={}, attrs={}, events=[], calls=[], map={size:'auto',rows:'3'};
  let enabled=true;
  const style={getPropertyValue:k=>values[k]||'',setProperty:(k,v)=>values[k]=v};
  const document={body:{style,setAttribute:(k,v)=>attrs[k]=v}};
  const window={innerWidth:opts.width||3440,innerHeight:opts.height||1440,getComputedStyle:()=>({fontSize:(window.innerWidth/84.17)+'px',getPropertyValue:()=>''}),addEventListener:(n,fn)=>events.push({n,fn})};
  const Lampa={Storage:{get:(k,d)=>Object.hasOwn(map,k)?map[k]:d},Platform:{desktop:()=>opts.desktop!==false},Layer:{update:()=>calls.push('update')},Utils:{createInstance:(cls,data)=>data.item}};
  const unit=()=>parseFloat(values['--glass-nav-unit'])||20;
  const head={getBoundingClientRect:()=>({top:0})};
  function rect(factor,mobile=false){
    return {get offsetWidth(){return Math.round(unit()*factor);},get offsetHeight(){return mobile&&window.innerWidth>=768?0:Math.round(unit()*2.6);},getBoundingClientRect(){return {bottom:unit()*3.06}}};
  }
  const shell=rect(opts.shellFactor||29),dock=rect(6),menu=rect(2.6,true);
  const api=new Function('window','document','Lampa','qs','pluginEnabled','TOPNAV_SIZE_KEY','TOPNAV_SIZE_ATTR','CARD_SIZE_KEY','getCardSize','backdropEnabled','setTimeout','clearTimeout','syncCinemaLayer','syncCompactHeadMenu',code+';return {adaptiveCardLayout,topnavUnit,syncTopnavSize,installAdaptiveRowHook,getCardRows};')(
    window,document,Lampa,sel=>({'.head__body':head,'.agnative-topnav-shell':shell,'.agnative-topnav-rightdock':dock,'.head__menu-icon':menu})[sel],()=>enabled,'size','data-size','card',()=>map.card||'auto',()=>!!opts.backdrop,fn=>{fn();return 1;},()=>{},()=>{},()=>{});
  return {api,Lampa,map,values,attrs,events,calls,window,shell,dock,unit,disable:()=>enabled=false};
}
test('more target rows yield smaller cards; landscape and portrait artwork have equal intended height',()=>{
  const {adaptiveCardLayout:l}=fixture().api;
  for(const [w,h] of [[1920,1080],[3840,2160],[3440,1440],[1366,1024]]){
    const sizes=[2,3,4].map(n=>l(w,h,w/84.17,h*.07,0,1,n));
    assert.ok(sizes.every((x,i)=>!i||x.portrait.width<sizes[i-1].portrait.width));
    assert.ok(sizes.every((x,i)=>!i||x.landscape.width<sizes[i-1].landscape.width));
    const a=sizes[1];
    assert.ok(Math.abs(a.portrait.width*1.4-a.landscape.width*.5625)<2);
    assert.ok(Math.abs((a.portrait.width*1.4+a.unit*3.25)*3-(h-h*.07-a.unit*3))<5);
  }
});
test('ultrawide gains columns rather than inflating height; resolution scaling remains proportional',()=>{
  const {adaptiveCardLayout:l}=fixture().api;
  const a=l(2560,1440,2560/84.17,100,0,1,3),b=l(3440,1440,3440/84.17,100,0,1,3);
  assert.ok(Math.abs(a.portrait.width-b.portrait.width)<=1);
  assert.ok(b.portrait.cols>a.portrait.cols);assert.ok(b.landscape.cols>a.landscape.cols);
  const c=l(1920,1080,1920/84.17,70,0,1,3),d=l(3840,2160,3840/84.17,140,0,1,3);
  assert.ok(Math.abs(d.portrait.width-c.portrait.width*2)<=1);
  assert.equal(d.portrait.cols,c.portrait.cols);
});
test('portrait devices and extreme row values remain bounded and finite',()=>{
  const {adaptiveCardLayout:l}=fixture().api;
  for(const [w,h] of [[1024,1366],[390,844],[844,390]]){
    const a=l(w,h,w/84.17,50,45,1,'bad');
    assert.equal(a.rows,3);assert.ok(a.portrait.width>0&&a.portrait.width<w);assert.ok(a.landscape.width>0&&a.landscape.width<w);
    assert.equal(l(w,h,16,50,45,1,99).rows,4);
    assert.equal(l(w,h,16,50,45,1,-1).rows,2);
  }
});
test('header sizing is bounded; resize and row changes update geometry without polling',()=>{
  const f=fixture({width:3440,height:1440}),u=f.api.topnavUnit;
  assert.equal(u('auto',3440,1440,40.87,true),u('md',3440,1440,40.87,true));
  assert.ok(u('xl',3440,1440,40.87,true)<=42);
  f.api.syncTopnavSize();const initial=f.values['--glass-portrait-width'];
  assert.equal(f.calls.length,1);f.api.syncTopnavSize();assert.equal(f.calls.length,1);assert.equal(f.events.length,1);
  f.map.card_rows='4';f.api.syncTopnavSize();assert.ok(parseInt(f.values['--glass-portrait-width'])<parseInt(initial));
  const before=f.values['--glass-header-reserve'];f.map.size='xl';f.api.syncTopnavSize();
  assert.ok(parseInt(f.values['--glass-header-reserve'])>parseInt(before));
  f.window.innerHeight=800;f.events[0].fn();assert.ok(parseInt(f.values['--glass-header-reserve'])<parseInt(before));
  const calls=f.calls.length;f.disable();f.events[0].fn();assert.equal(f.calls.length,calls);
});
test('initial native row batch grows only for normal auto rows; special and manual rows unchanged',()=>{
  const f=fixture();f.api.syncTopnavSize();f.api.installAdaptiveRowHook();const hook=f.Lampa.Utils.createInstance;f.api.installAdaptiveRowHook();assert.equal(f.Lampa.Utils.createInstance,hook);
  function row(type='default',length=100){const data={results:Array(length).fill({})};data.item={data,params:{type,items:{mapping:'line'}},html:{classList:{contains:c=>c==='items-line'}},view:7};return data;}
  let x=row();const expected=Math.max(7,Math.min(26,parseInt(f.values['--glass-portrait-cols'])+2));
  assert.equal(f.Lampa.Utils.createInstance(null,x).view,expected);
  assert.equal(f.Lampa.Utils.createInstance(null,row('collection')).view,7);
  assert.equal(f.Lampa.Utils.createInstance(null,row('default',8)).view,8);
  f.map.card='xl';assert.equal(f.Lampa.Utils.createInstance(null,row()).view,7);
});
test('normal-flow more button and common header reserve; auto widths scoped and manual sizes retained',()=>{
  assert.match(source,/\.items-line__more\.selector \{ position:static !important; align-self:flex-end/);
  assert.match(source,/height: var\(--glass-header-reserve, 3.8em\)/);
  assert.match(source,/\.wrap__content\.layer--height\.layer--width \{ padding-top:var\(--glass-header-reserve/);
  assert.match(source,/width:var\(--glass-portrait-width, 13em\)/);
  assert.match(source,/width:var\(--glass-landscape-width, 17.6em\)/);
  assert.match(source,/\.items-line \.card \{ width:21.2em/);
  assert.match(source,/auto2: t\('val_density_2'\),\s*auto3: t\('val_density_3'\),\s*auto4: t\('val_density_4'\)/);
  assert.doesNotMatch(source,/name: CARD_SIZE_KEY \+ '_rows', type: 'select'/);
  assert.ok(source.includes("[CARD_SIZE_KEY+'_rows','2']"));
});
test('fresh install defaults and explicitly saved settings',()=>{
  const section=(a,b)=>source.slice(source.indexOf('    function '+a+'('),source.indexOf('    function '+b+'('));
  const map={},Lampa={Storage:{get:(k,d)=>Object.hasOwn(map,k)?map[k]:d}};
  const api=new Function('window','Lampa','CARD_SIZE_KEY','SETTINGS_HIDE_KEY','BACKDROP_KEY','BADGE_KEY','RATING_KEY','RATING_STYLE_KEY','CLOCK_SECONDS_KEY','CONTROL_PANEL_KEY','CARD_IMAGE_MODE_KEY',
    section('getCardSize','getLogoSize')+section('getHiddenSettingsSections','setHiddenSettingsSections')+section('getRatingStyle','getPerfMode')+section('getCardImageMode','getBackdropQuality')+';return {getCardSize,getHiddenSettingsSections,backdropEnabled,ratingEnabled,getRatingStyle,getCardImageMode};')(
    {Lampa},Lampa,'card','hide','backdrop','badge','rating','ratingStyle','clock','control','image');
  assert.equal(api.getCardSize(),'auto');assert.deepEqual(api.getHiddenSettingsSections(),['account']);
  assert.equal(api.backdropEnabled(),false);assert.equal(api.ratingEnabled(),true);assert.equal(api.getRatingStyle(),'color');assert.equal(api.getCardImageMode(),'backdrop');
  Object.assign(map,{card:'xl',hide:[],backdrop:'on',rating:'off',ratingStyle:'mono',image:'poster'});
  assert.equal(api.getCardSize(),'xl');assert.deepEqual(api.getHiddenSettingsSections(),[]);
  assert.equal(api.backdropEnabled(),true);assert.equal(api.ratingEnabled(),false);assert.equal(api.getRatingStyle(),'mono');assert.equal(api.getCardImageMode(),'poster');
  map.hide='';assert.deepEqual(api.getHiddenSettingsSections(),['account']);map.hide='[]';assert.deepEqual(api.getHiddenSettingsSections(),[]);
});

test('row and artwork typography follow density and preserve resolution proportions',()=>{
  const {adaptiveCardLayout:l}=fixture().api;
  for(const [w,h] of [[1280,720],[1920,1080],[3440,1440],[3840,2160]]){
    const a=l(w,h,w/84.17,h*.07,0,1,2),b=l(w,h,w/84.17,h*.07,0,1,3),c=l(w,h,w/84.17,h*.07,0,1,4);
    assert.ok(a.unit>b.unit&&b.unit>c.unit);
    assert.ok(a.portrait.unit>b.portrait.unit&&b.portrait.unit>c.portrait.unit);
    assert.ok(a.landscape.unit>b.landscape.unit&&b.landscape.unit>c.landscape.unit);
    for(const z of [a,b,c]) {
      assert.ok(z.portrait.unit<=z.portrait.width/9.5);
      assert.ok(z.landscape.unit<=z.landscape.width/23.65);
    }
  }
});
test('unified density values override legacy row values without overwriting manual sizes',()=>{
  const f=fixture();
  assert.equal(f.api.getCardRows(),2);assert.equal(fixture({backdrop:true}).api.getCardRows(),3);
  f.map.card_rows='5';assert.equal(f.api.getCardRows(),4);
  f.map.card='auto2';assert.equal(f.api.getCardRows(),2);
  f.map.card='auto3';assert.equal(f.api.getCardRows(),3);
  f.map.card='auto4';assert.equal(f.api.getCardRows(),4);
  f.api.syncTopnavSize();
  assert.ok(parseFloat(f.values['--glass-portrait-unit'])>0);
  assert.ok(parseFloat(f.values['--glass-landscape-unit'])>0);
  assert.match(source,/if \(!savedCardSize \|\| savedCardSize === 'auto'\) Lampa.Storage.set\(CARD_SIZE_KEY, 'auto' \+ getCardRows\(\)\)/);
  assert.doesNotMatch(source,/name: FONT_SIZE_KEY,\s*type: 'select'/);
  assert.doesNotMatch(source,/name: CATEGORY_SIZE_KEY,\s*type: 'select'/);
});
test('card artwork uses shared computed em; badges use bounded disjoint widths',()=>{
  assert.match(source,/font-size:var\(--glass-portrait-unit, 1em\) !important/);
  assert.match(source,/font-size:var\(--glass-landscape-unit, 1em\) !important/);
  assert.match(source,/\.items-line__head \{ --agnative-scale:1; --agnative-category-scale:1;/);
  assert.match(source,/\.nfx-card-logo \{ top:\.6em; left:\.65em; padding:\.28em \.55em; max-width:56%/);
  assert.match(source,/\.nfx-card-rating \{ top:\.6em; right:\.65em; padding:\.28em \.5em; max-width:32%/);
});

test('orientation selection sets density only one way and manual density survives a restart',()=>{
 const code=source.slice(source.indexOf('    function getCardRows()'),source.indexOf('    var adaptiveRowHook'));
 const db={backdrop:'off'},writes=[],label={};
 const Lampa={Storage:{get:(k,d)=>Object.hasOwn(db,k)?db[k]:d,set:(k,v)=>{db[k]=v;writes.push([k,v]);}}};
 const api=new Function('Lampa','CARD_SIZE_KEY','backdropEnabled','qsa','t','syncCardSize','syncTopnavSize',code+';return {getCardRows,applyOrientationDensity};')(Lampa,'density',()=>db.backdrop==='on',()=>[label],k=>k,()=>{},()=>{});
 assert.equal(api.getCardRows(),2);
 db.backdrop='on';api.applyOrientationDensity('on');assert.equal(db.density,'auto3');
 db.density='auto4';assert.equal(api.getCardRows(),4);assert.equal(db.backdrop,'on');
 db.backdrop='off';api.applyOrientationDensity('off');assert.equal(db.density,'auto2');
 db.density='auto3';assert.equal(api.getCardRows(),3);assert.equal(db.backdrop,'off');
 assert.deepEqual(writes,[['density','auto3'],['density','auto2']]);
 assert.equal(label.textContent,'val_density_2');
});

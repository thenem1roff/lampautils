/* Auto density, independent of resolution and native width-based font scaling. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass-duplicate.js'),'utf8');
const code="function glassModernLayout(){return !window.__legacyLayout;}"+source.slice(source.indexOf('    function adaptiveCardLayout('),source.indexOf('    function patchTopnav('));
function fixture(opts={}){
  const values={}, attrs={}, events=[], calls=[], map={size:'auto',rows:'3'};
  let enabled=true;
  const style={getPropertyValue:k=>values[k]||'',setProperty:(k,v)=>values[k]=v};
  const document={body:{style,getAttribute:k=>attrs[k]||null,setAttribute:(k,v)=>attrs[k]=v}};
  const window={innerWidth:opts.width||3440,innerHeight:opts.height||1440,getComputedStyle:()=>({fontSize:(window.innerWidth/84.17)+'px',getPropertyValue:()=>''}),addEventListener:(n,fn)=>events.push({n,fn})};
  const Lampa={Storage:{get:(k,d)=>Object.hasOwn(map,k)?map[k]:d},Platform:{desktop:()=>opts.desktop!==false},Layer:{update:()=>calls.push('update')},Utils:{createInstance:(cls,data)=>data.item}};
  const unit=()=>parseFloat(values['--glass-nav-unit'])||20;
  const head={getBoundingClientRect:()=>({top:0})};
  function rect(factor,mobile=false){
    return {get offsetWidth(){return Math.round(unit()*factor);},get offsetHeight(){return mobile&&window.innerWidth>=768?0:Math.round(unit()*2.6);},getBoundingClientRect(){return {bottom:unit()*3.06}}};
  }
  const shell=rect(opts.shellFactor||29),dock=rect(6),menu=rect(2.6,true);
  const api=new Function('window','document','Lampa','qs','pluginEnabled','TOPNAV_SIZE_KEY','TOPNAV_SIZE_ATTR','CARD_SIZE_KEY','getCardSize','captionReference','setTimeout','clearTimeout','syncCinemaLayer','syncCompactHeadMenu',code+';return {adaptiveCardLayout,topnavUnit,syncTopnavSize,getCardRows};')(
    window,document,Lampa,sel=>({'.head__body':head,'.agnative-topnav-shell':shell,'.agnative-topnav-rightdock':dock,'.head__menu-icon':menu})[sel],()=>enabled,'size','data-size','card',()=>map.card||'auto',()=>opts.backdrop?'landscape':'portrait',fn=>{fn();return 1;},()=>{},()=>{},()=>{});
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
  f.api.syncTopnavSize();const initial=f.values['--glass-portrait-unit'];
  assert.equal(f.calls.length,1);f.api.syncTopnavSize();assert.equal(f.calls.length,1);assert.equal(f.events.length,1);
  f.map.card='auto4';f.api.syncTopnavSize();assert.ok(parseInt(f.values['--glass-portrait-unit'])<parseInt(initial));
  const before=f.values['--glass-header-reserve'];f.map.size='xl';f.api.syncTopnavSize();
  assert.ok(parseInt(f.values['--glass-header-reserve'])>parseInt(before));
  f.window.innerHeight=800;f.events[0].fn();assert.ok(parseInt(f.values['--glass-header-reserve'])<parseInt(before));
  const calls=f.calls.length;f.disable();f.events[0].fn();assert.equal(f.calls.length,calls);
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


test('one migrated shared caption setting and native grid widths are preserved',()=>{
 assert.match(source,/Размер подписей и серий/);
 assert.match(source,/font-size:var\(--glass-portrait-unit, 1em\) !important/);
 assert.match(source,/font-size:var\(--glass-landscape-unit, 1em\) !important/);
 assert.doesNotMatch(source,/installAdaptiveRowHook|name: CARD_SIZE_KEY \+ '_rows'/);
 assert.doesNotMatch(source,/grid-template-columns:repeat\(auto-fit, minmax\(17.6em/);
 const f=fixture();f.map.card='auto2';assert.equal(f.api.getCardRows(),2);
 f.map.card='auto3';assert.equal(f.api.getCardRows(),3);
 f.map.card='auto4';assert.equal(f.api.getCardRows(),4);
});
test('caption migration keeps all old keys read only and preserves former composition',()=>{
 const code=source.slice(source.indexOf("    var CAPTION_REF_KEY="),source.indexOf('    function getCacheMaxBytes('));
 for(const [old,rows,ref,wanted] of [['auto','4','off','auto4'],['xl','3','on','xl'],['auto3','2','off','auto3']]){
  const original={appletv_agnative_duplicate_home_mode:'classic',appletv_agnative_duplicate_card_size:old,appletv_agnative_duplicate_card_size_rows:rows,appletv_agnative_duplicate_backdrop:ref};
  const db={...original},writes=[];
  const Lampa={Storage:{get:(k,d)=>db[k]??d,set:(k,v)=>{writes.push(k);db[k]=v}}};
  const api=new Function('Lampa','CARD_SIZE_KEY',code+'return {migrateCaptionSettings,getCardSize,captionReference};')(Lampa,'newCaptionSize');
  api.migrateCaptionSettings();assert.equal(db.newCaptionSize,wanted);
  assert.equal(api.captionReference(),ref==='on'?'landscape':'portrait');
  assert.deepEqual(Object.fromEntries(Object.keys(original).map(k=>[k,db[k]])),original);
  const c=writes.length;db.newCaptionSize='sm';api.migrateCaptionSettings();assert.equal(writes.length,c);assert.equal(api.getCardSize(),'sm');
 }
});

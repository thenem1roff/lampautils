const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass-duplicate.js'),'utf8');
const code=source.slice(source.indexOf('    function cinemaFormat('),source.indexOf('    function cinemaArtworkEligible('));
function api(window={},Lampa={},document={},dollar=x=>x){
 return new Function('window','Lampa','document','pluginEnabled','getUiLang','$',code+';return {format:cinemaFormat,scale:cinemaScale,inset:cinemaInitialInset,measure:measureCinemaOverview,show:showCinemaOverview};')(window,Lampa,document,()=>true,()=> 'ru',dollar);
}
test('full card presets follow the viewport shape and retain TV spacing',()=>{
 const f=api().format;
 assert.equal(f(3440,1440,false).width,'42%');
 assert.equal(f(1920,1080,false).width,'50%');
 assert.equal(f(1920,1080,true).gap,.06);
 for(const [w,h] of [[1408,938],[1366,1024],[1180,820]]) assert.equal(f(w,h,false).width,'61%');
});
test('native scrolling and TV translated scroll bodies produce the same initial inset',()=>{
 let offset=0;
 const root={getBoundingClientRect:()=>({top:120-offset})};
 const body={getBoundingClientRect:()=>({top:120-offset})};
 const content={};
 const scroll={querySelector:q=>q==='.scroll__body'?body:content};
 const f=api({getComputedStyle:()=>({paddingTop:'40px'})});
 for(offset of [0,123,600,0])assert.equal(f.inset(root,scroll,{top:80}),40);
});
test('more control only visible for a genuinely clipped description and no repeated measurement',()=>{
 let hidden=true,reads=0;
 const text={clientHeight:100,get scrollHeight(){reads++;return 160;}};
 const root={__glassCinemaMore:{classList:{add(){hidden=true;},toggle(k,v){hidden=v;}}},querySelector:()=>text};
 const f=api();
 f.measure(root,'a');assert.equal(hidden,false);assert.equal(reads,1);
 f.measure(root,'a');assert.equal(reads,1);
 Object.defineProperty(text,'scrollHeight',{value:100});
 f.measure(root,'b');assert.equal(hidden,true);
});
test('old WebKit clamp fallback restores inline values',()=>{
 const values={};
 const style={getPropertyValue:k=>values[k]||'',getPropertyPriority:()=>'',setProperty:(k,v)=>values[k]=v,removeProperty:k=>delete values[k]};
 const text={style,get clientHeight(){return values['max-height']==='none'?320:250;},get scrollHeight(){return this.clientHeight;}};
 let hidden=true;
 const root={__glassCinemaMore:{classList:{toggle:(k,v)=>hidden=v}},querySelector:()=>text};
 api({getComputedStyle:()=>({lineHeight:'25px'})}).measure(root,'a');
 assert.equal(hidden,false);assert.deepEqual(values,{});
});
test('long overview shows ten lines when they fit and leaves room for the More control',()=>{
 const values={};
 const style={getPropertyValue:key=>values[key]||'',getPropertyPriority:()=>'',setProperty:(key,value)=>values[key]=value,
  removeProperty:key=>delete values[key]};
 let hidden=true,total=20;
 const text={style,get offsetHeight(){return 20*Math.min(total,+values['--glass-cinema-lines']||10);},
  get clientHeight(){return this.offsetHeight;},get scrollHeight(){return total*20;}};
 text.parentNode={get offsetHeight(){return 100+text.offsetHeight+(hidden?0:30);}};
 const root={__glassCinemaMore:{classList:{toggle:(key,value)=>hidden=value}},querySelector:()=>text};
 const {measure}=api({getComputedStyle:()=>({lineHeight:'20px'})});
 measure(root,'large',340);
 assert.equal(values['--glass-cinema-lines'],'10');assert.equal(hidden,false);
 measure(root,'small',250);
 assert.equal(values['--glass-cinema-lines'],'6');assert.equal(hidden,false);
 assert.equal(text.parentNode.offsetHeight,250);
 total=7;measure(root,'fits without button',250);
 assert.equal(values['--glass-cinema-lines'],'7');assert.equal(hidden,true);
});
test('full card defaults to 92 percent and accepts supported manual scales',()=>{
 assert.equal(api({}, {Storage:{get:(key,fallback)=>fallback}}).scale(),.92);
 assert.equal(api({}, {Storage:{get:()=>110}}).scale(),1.1);
 assert.equal(api({}, {Storage:{get:()=>400}}).scale(),.92);
});
test('full description opens as plain text in a native modal and preserves focus target',()=>{
 let opened,closed=0;
 const f=api({$:true},{Modal:{open:v=>opened=v,close:()=>closed++}},{createElement:()=>({})});
 const movie={overview:'<literal>\nComplete text'},button={},item={};
 f.show(movie,button,item);assert.equal(opened.html.textContent,movie.overview);assert.equal(item.last,button);
 assert.equal(opened.buttons_position,'outside');opened.onBack();assert.equal(closed,1);
});
test('description close button and Back restore native full-card focus exactly once',()=>{
 for(const key of ['button','back']){
  let opened,closed=0,current='full_start',focused,restored=0;
  const activity={},button={},item={toggle(){restored++;current='full_start';focused=this.last;}};
  const Lampa={Activity:{active:()=>activity},Controller:{enabled:()=>({name:current}),toggle:n=>current=n},
   Modal:{open(v){opened=v;current='modal';},close(){closed++;}}};
  const f=api({$:true},Lampa,{createElement:()=>({}),body:{contains:n=>n===button}});
  f.show({overview:'text'},button,item);
  const close=key==='button'?opened.buttons[0].onSelect:opened.onBack;
  close();close();
  assert.equal(closed,1);assert.equal(restored,1);assert.equal(current,'full_start');assert.equal(focused,button);
 }
});
test('description close does not steal focus after activity change or native restore',()=>{
 for(const scenario of ['activity','restored','detached']){
  let opened,current='full_start',activity={},restored=0;
  const item={toggle(){restored++;}};
  const Lampa={Activity:{active:()=>activity},Controller:{enabled:()=>({name:current}),toggle(){restored++;}},
   Modal:{open(v){opened=v;current='modal';},close(){if(scenario==='restored')current='full_start';}}};
  api({$:true},Lampa,{createElement:()=>({}),body:{contains:()=>scenario!=='detached'}}).show({overview:'text'},{},item);
  if(scenario==='activity')activity={};
  opened.onBack();assert.equal(restored,0);
 }
});
test('metadata flag is reversible and drops in-flight payload before native row creation',()=>{
 const block=source.slice(source.indexOf('    var cinemaMetadataPolicy = null;'),source.indexOf('    function getUiLang()'));
 const window={lampa_settings:{disable_features:{metadata:false,reactions:false}}};
 const sync=new Function('window',block+';return syncCinemaMetadataPolicy;')(window);
 sync(true);sync(true);assert.deepEqual(window.lampa_settings.disable_features,{metadata:true,reactions:false});
 sync(false);assert.deepEqual(window.lampa_settings.disable_features,{metadata:false,reactions:false});
 const old=window.lampa_settings.disable_features;
 sync(true);window.lampa_settings.disable_features={};sync(true);assert.equal(old.metadata,false);
 sync(false);assert.deepEqual(window.lampa_settings.disable_features,{});
 const remove=source.slice(source.indexOf('    function cinemaArtworkEligible('),source.indexOf('    // Cinematic full card, inspired by Tvigl'));
 const win={innerWidth:700,innerHeight:1000};const Lampa={Storage:{field:()=>true}};
 const run=new Function('window','Lampa','pluginEnabled',remove+';return removeCinemaDetailsRow;')(win,Lampa,()=>true);
 const e={data:{movie:{},metadata:{status:'completed'}},link:{rows:['start','description']}};
 run(e);assert.equal(e.data.metadata,undefined);assert.deepEqual(e.link.rows,['start','description']);
});
test('layout does not add polling, network calls or persistent observers',()=>{
 assert.doesNotMatch(code,/setInterval|setTimeout|Reguest|fetch\(|MutationObserver|ResizeObserver/);
 assert.match(source,/glass-cinema-more:not\(\.hide\)/);
});

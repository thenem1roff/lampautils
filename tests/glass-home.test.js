const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass-duplicate.js'),'utf8');
const range=(start,end)=>source.slice(source.indexOf(start),source.indexOf(end,source.indexOf(start)));
const layout=range('    function homeMetrics(', '    function homePreview(');
const label=(key,fallback)=>({title_seasons:'Сезоны',title_episodes:'Серии',player_quality:'Качество',
  country_es:'Испания',country_us:'США'}[key]||fallback);
const utils={secondsToTime(sec){return [Math.floor(sec/3600),Math.floor(sec/60)%60].map(n=>String(n).padStart(2,'0')).join(':')}};
const tmdbSource={parseCountries:({production_countries})=>production_countries.map(
  c=>label('country_'+c.iso_3166_1?.toLowerCase(),c.name))};
const makeFields=api=>new Function('Lampa','getGenreNames','langText','getUiLang',layout+'return {homeMetrics,homeFields}')(
  api,d=>d.genres||[],label,()=>'ru');
const {homeMetrics,homeFields}=makeFields({
  Utils:utils,TMDB:{parsePG:movie=>movie.release_dates?'13+':null},Api:{sources:{tmdb:tmdbSource}}
});
test('home fits complete portrait posters with two equal margins',()=>{
  for(const [w,h,n] of [[1280,720,7],[1920,1080,7],[3840,2160,7],[3440,1440,9],[1408,938,6]]){
    const m=homeMetrics(w,h);
    assert.equal(m.count,n);
    assert.ok(Math.abs(m.width*n+m.gap*(n-1)-w*.96)<.01);
    assert.ok(m.width*1.5<h*.41);
  }
});
test('movie preview uses full-card countries, certified age, ratings and release quality',()=>{
  const data=Object.freeze({title:'Test',vote_average:7.32,release_date:'2026-03-01',quality:'4K',overview:'From the row'});
  const more=Object.freeze({production_countries:[{iso_3166_1:'US',name:'United States'}],runtime:145,
    release_dates:{},release_quality:'webdl',vote_average:8.4,imdb_rating:7.9,kp_rating:'7.9',
    overview:'From the full card',genres:['фантастика','боевик','приключения']});
  const movie=homeFields(data,more,'movie');
  assert.equal(movie.caption,'2026, США');
  assert.equal(movie.facts,'02:25  •  Фантастика | Боевик | Приключения  •  Качество: 4K');
  assert.deepEqual(movie.badges,[['8.4','TMDB'],['7.9','IMDB'],['7.9','KP']]);
  assert.equal(movie.age,'13+');
  assert.equal(movie.description,'From the full card');
  assert.deepEqual(homeFields({}, {kp_rating:0},'movie').badges,[]);
  assert.equal(homeFields({origin_country:['US']},null,'movie').caption,'США');
});
test('series preview keeps season and episode counts without a movie quality label',()=>{
  const series=homeFields({quality:'4K'},{number_of_seasons:2,number_of_episodes:17,genres:['Драма']},'tv');
  assert.equal(series.facts,'Сезоны: 2  •  Серии: 17  •  Драма');
  assert.deepEqual(series.badges,[]);
});
test('movie quality prefers known resolution and translates the release only when resolution is unknown',()=>{
  assert.equal(homeFields({quality:'4k'},{release_quality:'WEB-DL'},'movie').facts,'Качество: 4K');
  assert.equal(homeFields({release_quality:'WEB-DL 2160p'},null,'movie').facts,'Качество: 4K');
  assert.equal(homeFields({release_quality:'1080p BluRay'},null,'movie').facts,'Качество: Full HD');
  assert.equal(homeFields({release_quality:'WEBDL'},null,'movie').facts,'Качество: Веб-релиз');
  assert.equal(homeFields({},null,'movie').facts,'');
});
test('full card reuses the known preview resolution only for the same movie',()=>{
  const element=()=>({style:{},classList:{add(value){this.value=value;}}});
  const makeCard=quality=>{
    const native={...element(),textContent:quality};
    const details={children:quality?[native]:[],querySelector(){return this.children.find(x=>x.className==='glass-full-quality');},
      insertBefore(node,ref){this.children.splice(this.children.indexOf(ref),0,node);},
      appendChild(node){this.children.push(node);}};
    return {native,details,event:{body:{nodeType:1,querySelector:()=>details}}};
  };
  const setup=new Function('document','logoTypeOf','logoIdOf','langText','getUiLang',
    layout+';return {show:showFullMovieQuality,remember:value=>homeMovieQuality=value};')(
    {createElement:element},m=>m.type,m=>m.id,label,()=>'ru');
  setup.remember({id:'42',quality:'4K'});
  const matching=makeCard('Качество: WEBDL');
  matching.event.data={movie:{id:'42',type:'movie',release_quality:'webdl'}};
  setup.show(matching.event);setup.show(matching.event);
  assert.deepEqual(matching.details.children.map(x=>x.textContent),['Качество: 4K','Качество: WEBDL']);
  assert.equal(matching.native.classList.value,'glass-native-quality');
  const direct=makeCard('Качество: WEBDL');
  direct.event.data={movie:{id:'43',type:'movie',release_quality:'webdl'}};
  setup.show(direct.event);
  assert.equal(direct.details.children[0].textContent,'Качество: Веб-релиз');
  const noNativeQuality=makeCard('02:06');
  noNativeQuality.event.data={movie:{id:'42',type:'movie'}};
  setup.show(noNativeQuality.event);
  assert.deepEqual(noNativeQuality.details.children.map(x=>x.textContent),['02:06','●','Качество: 4K']);
  const series=makeCard('');
  series.event.data={movie:{id:'42',type:'tv',quality:'4K'}};
  setup.show(series.event);
  assert.deepEqual(series.details.children,[]);
});
test('Spain is localized by the native movie source, including catalog detail replies',()=>{
  const data={release_date:'2026-03-01',origin_country:['ES']};
  const details={production_countries:[{iso_3166_1:'ES',name:'Spain'},{iso_3166_1:'US',name:'United States'}]};
  assert.equal(homeFields(data,null,'movie').caption,'2026, Испания');
  assert.equal(homeFields(data,details,'movie').caption,'2026, Испания | США');
});
test('builds without the country parser use Lampa country translations by code',()=>{
  const {homeFields}=makeFields({TMDB:{}});
  const details={production_countries:[{iso_3166_1:'ES',name:'Spain'},{name:'Unknown'}]};
  assert.equal(homeFields({},details,'movie').caption,'Испания | Unknown');
});
test('preview details use the configured CUB route or native TMDB request with relevant certification',()=>{
  const calls=[];
  const api={Api:{sources:{cub:{list:(o,cb)=>{calls.push(o.url);cb({id:42});}}}},
    Reguest:function(){this.native=(url,cb)=>{calls.push(url);cb({id:42});};}};
  const details=new Function('Lampa','artworkApiQuery','artworkApiUrl',layout+'return requestHomeDetails')(
    api,url=>url+'&api_key=test',url=>'proxy/'+url);
  const results=[];
  details('cub','movie',42,'ru-RU',m=>results.push(m.id));
  details('tmdb','tv',42,'ru-RU',m=>results.push(m.id));
  assert.deepEqual(calls,[
    '3/movie/42?language=ru-RU&append_to_response=release_dates&api_key=test',
    'proxy/tv/42?language=ru-RU&append_to_response=content_ratings'
  ]);
  assert.deepEqual(results,[42,42]);
});
function fixture(){
  const nodes=()=>{const set=new Set();return {style:{setProperty(){},removeProperty(){}},
    classList:{add:(...a)=>a.forEach(k=>set.add(k)),remove:(...a)=>a.forEach(k=>set.delete(k)),contains:k=>set.has(k)},
    addEventListener(){},removeEventListener(){}}};
  const moduleHost=()=>({html:nodes(),hooks:[],use(h){this.hooks.push(h)},unuse(h){this.hooks=this.hooks.filter(x=>x!==h)}});
  let mode='classic',pending,reject,attempts=0,route;
  const previews=[],previewScope=[],scroll=()=>{},screen={innerWidth:1920,innerHeight:1080};
  const main={...moduleHost(),items:[],loaded:[],active:0,scroll:{render(){},update:scroll,immediate:scroll},
    emit(event,cb,fail){if(event==='next'){attempts++;pending=cb;reject=fail;}if(event==='insertLines'){cb.forEach(add);this.__glassHome.onInsertLines()}}};
  function add(id){
    const r={...moduleHost(),items:[{data:id+'a'},{data:id+'b'}],active:0,view:7,
      toggle(){this.hooks[0].onActive.call(this,null,this.items[this.active].data)},render(){return this.html}};
    if(main.__glassHome) main.__glassHome.onInstance(r);
    main.items.push(r);
  }
  ['1','2','3','4'].forEach(add);
  const visible=[];const api={Layer:{visible:root=>visible.push(root)},Storage:{get:(key,fallback)=>mode??fallback},Controller:{toggle:n=>route=n,own:()=>true}};
  const sync=new Function('window','Lampa','qs','homePreview','resetCardSwitches','processCards','pluginEnabled','reportGlassIssue',
    range('    var homeScreens =','    function homeCSS(')+layout+'var homeDragKey="drag";function optionalGlassFlag(){return false;}'+range('    function bindHomeMouseDrag(', '    function injectStyle(')+'return syncHome;')(
    screen,api,()=>null,(_root,isMain)=>{previewScope.push(isMain);return {show:data=>previews.push(data),stop(){},destroy(){}}},()=>{},()=>{},()=>true,(k,e)=>{throw e});
  return {main,screen,previews,previewScope,scroll,visible,route:()=>route,finish:batch=>pending(batch),reject:reason=>reject(reason),attempts:()=>attempts,sync(value,component='main'){
    mode=value;sync({component,activity:{component:main}});
  }};
}
test('cinema is the only wide catalogue presentation and ignores a saved classic value',()=>{
  const f=fixture();
  f.sync('classic');
  assert.ok(f.main.__glassHome);
  f.sync('cinema');
  assert.equal(f.main.hooks.length,1);
  f.main.__glassHome.onDestroy();
  f.sync('classic','category');
  assert.ok(f.main.__glassHome);
  assert.deepEqual(f.previewScope,[true,false]);
});
test('unsupported routes and portrait/narrow viewports remain native; on widening cinema mounts again',()=>{
  const f=fixture(),m=f.main;
  for(const name of ['category_full','full','person','company','bookmarks','favorite','myperson','search']){
    f.sync('classic',name);assert.equal(m.hooks.length,0);
  }
  f.sync('classic');f.sync('cinema');assert.equal(m.hooks.length,1);
  f.screen.innerWidth=700;f.sync('cinema');
  assert.equal(m.hooks.length,0);assert.equal(m.scroll.update,f.scroll);
  assert.ok(m.items.every(r=>!r.hooks.length && !r.html.classList.contains('glass-current')));
  f.screen.innerWidth=1024;f.screen.innerHeight=1366;f.sync('classic');assert.equal(m.hooks.length,0);
  f.screen.innerWidth=1366;f.screen.innerHeight=1024;f.sync('classic');assert.equal(m.hooks.length,1);
});
test('one visible row, adjacent rows prepared, horizontal focus restored on return',()=>{
  const f=fixture(),m=f.main;
  f.sync('cinema');const h=m.__glassHome;
  h.onlyDown();m.items[1].active=1;m.items[1].toggle();h.onlyDown();h.onlyUp();
  assert.equal(f.previews.at(-1),'2b');
  assert.equal(m.items.filter(r=>r.html.classList.contains('glass-current')).length,1);
  assert.equal(m.items.filter(r=>r.html.classList.contains('glass-near')).length,3);
  h.onPause();h.onlyDown();h.onStart();assert.equal(m.active,1);
  h.onlyBack();assert.equal(f.route(),'head');
});
test('cinema row changes warm only the current and newly adjacent rows; resume warms all neighbours',()=>{
  const f=fixture(),m=f.main;
  f.sync('cinema');const h=m.__glassHome;let n=f.visible.length;
  h.onlyDown();assert.deepEqual(f.visible.slice(n),[m.items[1].html,m.items[2].html]);n=f.visible.length;
  h.onlyDown();assert.deepEqual(f.visible.slice(n),[m.items[2].html,m.items[3].html]);n=f.visible.length;
  h.onlyUp();assert.deepEqual(f.visible.slice(n),[m.items[0].html,m.items[1].html]);n=f.visible.length;
  h.onPause();h.onStart();assert.deepEqual(f.visible.slice(n),[m.items[0].html,m.items[1].html,m.items[2].html]);
  assert.equal(m.items.filter(r=>r.html.classList.contains('glass-current')).length,1);
  assert.equal(m.items.filter(r=>r.html.classList.contains('glass-near')).length,3);
});
test('waiting for the next page advances once and does not steal focus after Back',()=>{
  for(const back of [false,true]){
    const f=fixture(),m=f.main;
    f.sync('cinema');const h=m.__glassHome;
    for(let i=0;i<6;i++)h.onlyDown();
    assert.equal(m.active,3);
    if(back)h.onlyBack();
    f.finish(['5','6','7']);
    assert.equal(m.active,back?3:4);
    h.onDestroy();assert.equal(m.scroll.immediate,f.scroll);
  }
});
test('failed next page retries only on explicit down; a known empty page or repeated ambiguous end stops',()=>{
  for(const reason of [new Error('offline'),undefined]){
    const f=fixture(),m=f.main;f.sync('cinema');const h=m.__glassHome;
    for(let i=0;i<4;i++)h.onlyDown();assert.equal(f.attempts(),1);f.reject(reason);
    h.onStart();h.onlyLoadNext();assert.equal(f.attempts(),1);
    h.onlyDown();h.onlyDown();assert.equal(f.attempts(),2);
    if(reason){f.finish(['5','6']);assert.equal(m.active,4);h.onlyDown();h.onlyDown();f.finish([]);}
    else f.reject();
    const count=f.attempts();for(let i=0;i<30;i++)h.onlyDown();assert.equal(f.attempts(),count);
  }
});
test('retired catalogue picker is absent',()=>{
  assert.doesNotMatch(source,/homeModeKey|getHomeMode|defaultHomeMode|Режим каталога/);
});
test('preview ignores stale replies, cancels work and reuses metadata for the same type and ID',()=>{
  let timer,requests=[],logos=[],renders=0,cleared=0;
  function element(){
    return {style:{},children:[],appendChild(){},remove(){},set innerHTML(v){this.children=Array.from({length:5},element)}};
  }
  const doc={createElement:element,body:{contains:()=>true}},root={insertBefore(){}};
  const api={Storage:{field:()=>false},Reguest:function(){this.native=(url,callback)=>requests.push(callback);this.clear=()=>cleared++}};
  const run=new Function('document','Lampa','getGenreNames','getUiLang','logoIdOf','logoTypeOf','pluginEnabled','setTimeout','clearTimeout','fetchLogo','renderLogo','Image','artworkApiUrl','reportGlassIssue','langText',
    layout+range('    function homePreview(', '    function mountHome(')+'return homePreview;')(
    doc,api,()=>[],()=>'ru',d=>d.id,d=>d.type,()=>true,fn=>timer=fn,()=>{},(id,type,done)=>logos.push(done),()=>renders++,element,x=>x,(k,e)=>{throw e},label);
  const p=run(root);
  p.show({id:42,type:'movie'});timer();
  p.show({id:42,type:'tv'});timer();
  logos[0]([{}]);assert.equal(renders,0);
  requests[0]({id:42,runtime:180});requests[1]({id:42,number_of_seasons:3});
  p.show({id:42,type:'movie'});timer();assert.equal(requests.length,3);
  p.show({id:42,type:'tv'});timer();assert.equal(requests.length,3);
  p.destroy();logos[3]([{}]);assert.equal(renders,0);assert.ok(cleared>=2);
});
test('home title waits for a logo and commits a single fallback on timeout or absence',()=>{
  let timers=[],recv,finish,info;
  function element(){let text='';return {get textContent(){return text},set textContent(v){this.children=[];text=String(v)},style:{},children:[],appendChild(v){this.children.push(v)},remove(){},set innerHTML(v){this.children=Array.from({length:5},element)}}}
  const doc={createElement:element,body:{contains:()=>true}};
  const run=new Function('document','Lampa','getGenreNames','getUiLang','logoIdOf','logoTypeOf','pluginEnabled','setTimeout','clearTimeout','fetchLogo','renderLogo','Image','reportGlassIssue',
    layout+range('    function homePreview(', '    function mountHome(')+'return homePreview;')(
    doc,{Storage:{field:()=>false}},()=>[],()=>'ru',d=>d.id,()=>'movie',()=>true,fn=>timers.push(fn),()=>{},(id,type,done)=>recv=done,(img,logos,current,ready)=>finish=ready,element,(k,e)=>{throw e});
  const p=run({insertBefore(n){info=n}});
  function select(id){
    timers=[];p.show({id,title:'Movie '+id});timers[0]();
    assert.equal(info.children[0].textContent,'');return info.children[0];
  }
  let title=select(1),titleNode=title;recv([{}]);finish();timers[1]();assert.equal(title.children.length,1);assert.equal(title.textContent,'');
  title=select(2);assert.equal(title,titleNode);assert.equal(title.style.maxHeight,'');assert.equal(title.children.length,0);recv([]);assert.equal(title.textContent,'Movie 2');
  title=select(4);recv([], 'no_logo','Система');assert.equal(title.textContent,'Система');
  title=select(3);recv([{}]);timers[1]();finish();assert.equal(title.children.length,0);assert.equal(title.textContent,'Movie 3');
  p.destroy();
});
test('preview covers the viewport independently of content offset and only hides header More',()=>{
 const css=new Function(range('    function homeCSS(', '    function homeMetrics(')+'return homeCSS()')();
 assert.match(css,/\.glass-home-preview\{position:fixed;top:0;left:0;right:0;bottom:0/);
 assert.match(css,/\.background\.glass-home-open > canvas\{visibility:hidden/);
 assert.match(css,/\.items-line__head \.items-line__more\{display:none/);
 assert.doesNotMatch(css,/\.card-more\s*\{[^}]*display:none/);
});

test('category rows use the same fixed header budget on entry and resume',()=>{
  const f=fixture(),m=f.main;
  m.html.parentNode={};
  m.html.getBoundingClientRect=()=>{throw Error('animated activity position sampled')};
  f.sync('cinema','category');
  const h=m.__glassHome;
  h.onlyDown();h.onPause();h.onStart();
  assert.equal(m.active,1);
  assert.equal(f.previews.at(-1),'2a');
  assert.equal(m.items.filter(i=>i.html.classList.contains('glass-current')).length,1);
  f.screen.innerWidth=700;f.sync('classic','category');assert.equal(m.hooks.length,0);
});

test('outgoing preview fades independently of the full artwork loading flag',()=>{
  const css=new Function(range('    function homeCSS(', '    function homeMetrics(')+'return homeCSS()')();
  const outgoing='.activity:not(.activity--active) .glass-home-info';
  assert.ok(css.includes('.glass-full-loading '+outgoing+'{visibility:visible!important}'));
  assert.ok(css.split('\n').includes(outgoing+'{opacity:0;animation:none!important}'));
  assert.ok(css.includes('body:not(.no--animation) '+outgoing+'{transition:opacity .1s ease-out}'));
});

test('cinema restores only its own row preparation limits, including inherited values and late rows',()=>{
  const f=fixture(),m=f.main;
  m.items[0].view=3; m.items[1].view=24;
  delete m.items[2].view;Object.setPrototypeOf(m.items[2],{view:2});
  m.items[3].view=3;
  f.sync('cinema');
  assert.equal(m.items[0].view,8);
  assert.equal(m.items[1].view,24);
  assert.equal(m.items[2].view,8);
  m.items[3].view=5; // a later native/plugin change must survive
  const late={...m.items[0],view:4,hooks:[]};
  m.__glassHome.onInstance(late);m.items.push(late);
  assert.equal(late.view,8);
  f.screen.innerWidth=700;f.sync('classic');
  assert.equal(m.items[0].view,3);
  assert.equal(m.items[1].view,24);
  assert.equal(m.items[2].view,2);
  assert.equal(Object.hasOwn(m.items[2],'view'),false);
  assert.equal(m.items[3].view,5);
  assert.equal(late.view,4);
  assert.ok(m.items.every(r=>!r.hooks.length));
  assert.equal(f.visible.at(-1),m.html);
});

test('cinema preview starts at the same viewport gutter as the shelf title and the first poster',()=>{
  const css=new Function(range('    function homeCSS(', '    function homeMetrics(')+'return homeCSS()')();
  const gutter=css.match(/\.items-line\.glass-current \.items-line__head\{[^}]*padding:0 ([\d.]+vw)!important/)[1];
  const posters=css.match(/\.items-line__body \.scroll__content\{[^}]*padding:0 ([\d.]+vw)!important/)[1];
  const panel=css.match(/\.glass-home-info--main\{([^}]+)/)[1];
  assert.equal(gutter,posters);assert.ok(panel.includes('left:'+gutter+';'));
  assert.ok(panel.split(';').includes('inset-inline-start:'+gutter));
});

test('Kinopoisk badge uses Cyrillic only for Russian UI, without changing ratings or unrelated feed text',()=>{
  const storage={language:'ru-RU',ui:'auto'},api={Storage:{get:(k,d)=>storage[k]||d}};
  const {ru,paint}=new Function('Lampa','UI_LANG_KEY','getUiLang',range('    function russianKpLabel(', '    function processCards(')+'return {ru:russianKpLabel,paint:syncKpLabel};')(api,'ui',()=>'ru');
  const node=(text,feed=false)=>({textContent:text,childElementCount:0,classList:{contains:()=>feed},setAttribute(){},removeAttribute(){}});
  const badge=node('KP'),feed=node('2025 - Россия / IMDB 8.1 / KP 7.90',true),title=node('KP 7.9 в названии',true);
  assert.equal(ru(),true);[badge,feed,title].forEach(n=>paint(n,ru()));assert.deepEqual([badge.textContent,feed.textContent,title.textContent],['КП','2025 - Россия / IMDB 8.1 / КП 7.90','KP 7.9 в названии']);
  storage.language='fr';assert.equal(ru(),false);paint(badge,ru());assert.equal(badge.textContent,'KP');
  storage.ui='uk';storage.language='ru';assert.equal(ru(),false);storage.ui='ru';assert.equal(ru(),true);
  feed.textContent='обновлено другим плагином';paint(feed,false);assert.equal(feed.textContent,'обновлено другим плагином');
  const unchanged=node('уже КП');paint(unchanged,true);paint(unchanged,false);assert.equal(unchanged.textContent,'уже КП');
});

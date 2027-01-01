const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass-duplicate.js'),'utf8');
const code=source.slice(source.indexOf('    var mainRowsHook = false;'),source.indexOf('    function startPlugin()'));
function fixture(){
  let enabled=true,known=[],late=null,loads=[],seen=[],empty=0; const win={}; const storage={field:(name)=>'native:'+name};
  const row=name=>Object.assign(function(){},{row_name:name});
  const rows={call(screen,params,calls){known=calls.map(r=>r.row_name);},attach(params,view){late=view;}};
  const api={partNext(parts,limit,loaded,fail){const available=parts.filter(r=>typeof r==='function'&&!r.part_taken);loads.push(available.map(r=>r.row_name));if(available.length)loaded(available.map(r=>({row_name:r.row_name})));else fail();}};
  const install=new Function('Lampa','pluginEnabled','window',code+';return installMainRowsHook;')({ContentRows:rows,Api:api,Storage:storage,Lang:{translate:k=>k==='shots_title_favorite'?'Сохраненные':'Созданные'}},()=>enabled,win);
  install();install();
  return {rows,api,row,win,storage,known:()=>known,loads,seen,empty:()=>empty,disable:()=>enabled=false,
    receive:data=>seen.push(data.map(r=>r.row_name)),fail:()=>empty++,late:(data,after)=>late(data,after)};
}
test('only four blocked TMDB main channels are omitted; native editor and other rows remain intact',()=>{
  const f=fixture(),params={};
  const names=['tmdb_now_watch','recomend_watch','continue_watch','tmdb_trend_day','tmdb_trend_week','tmdb_upcoming','tmdb_popular_movie','tmdb_popular_tv','tmdb_top_movie','tmdb_top_tv','third_party'];
  const expected=['recomend_watch','continue_watch','tmdb_popular_movie','tmdb_popular_tv','tmdb_top_movie','tmdb_top_tv','third_party'];
  const parts=names.map(f.row);f.rows.call('main',params,parts);
  assert.deepEqual(f.known(),names);assert.equal(parts.length,names.length);
  const genre=f.row(undefined),person=f.row(undefined);
  parts.unshift(person);parts.push(genre);
  f.api.partNext(parts,6,f.receive,f.fail);
  assert.deepEqual(f.loads[0],[undefined,...expected,undefined]);
  assert.deepEqual(f.seen[0],[undefined,...expected,undefined]);
  assert.deepEqual(parts.map(r=>r.row_name),[undefined,...names,undefined]);
  assert.equal(parts[0],person);assert.equal(parts[parts.length-1],genre);
  for(const name of ['tmdb_now_watch','tmdb_trend_day','tmdb_trend_week','tmdb_upcoming'])assert.equal(typeof parts.find(r=>r.row_name===name),'object');
  assert.deepEqual(f.known(),names);
  const keyword=f.row(undefined);parts.push(keyword);f.api.partNext(parts,6,f.receive,f.fail);
  assert.equal(f.loads[1].length,expected.length+3);
});
test('late third party, genre, and allowed rows pass through; only blocked names are filtered',()=>{
  const f=fixture(),params={},parts=['tmdb_now_watch','tmdb_top_tv'].map(f.row);
  f.rows.call('main',params,parts);
  let seen=[];f.rows.attach(params,(data,after)=>seen.push([data.map(r=>r.row_name),after]));
  f.late([{row_name:'plugin'},{row_name:'continue_watch'},{title:'Genre'},{row_name:'tmdb_trend_day'}],['tmdb_top_tv']);
  f.late([{row_name:'tmdb_upcoming'}],[]);
  assert.deepEqual(seen,[[['plugin','continue_watch',undefined],['tmdb_top_tv']]]);
  f.disable();f.late([{row_name:'tmdb_upcoming'}],[]);assert.deepEqual(seen[1],[['tmdb_upcoming'],[]]);
});
test('other screens, CUB and disabled plugin leave loader arrays intact',()=>{
  for(const [screen,names,disabled] of [['category',['tmdb_now_watch','tmdb_top_tv'],false],['main',['cub_now_watch','cub_top100_tv'],false],['main',['tmdb_now_watch','tmdb_top_tv'],true]]){
    const f=fixture(),p=names.map(f.row);f.rows.call(screen,{},p);if(disabled)f.disable();
    f.api.partNext(p,6,f.receive,f.fail);assert.deepEqual(f.loads[0],names);assert.deepEqual(f.seen[0],names);
  }
});
test('in-flight markers survive; blocked loaders are not requested',()=>{
  const f=fixture(),p=['tmdb_now_watch','tmdb_top_tv'].map(f.row);
  p[0].part_taken=true;f.rows.call('main',{},p);f.api.partNext(p,6,f.receive,f.fail);
  assert.equal(p.length,2);assert.deepEqual(f.seen[0],['tmdb_top_tv']);
  const q=['tmdb_now_watch'].map(f.row);q[0].part_taken=true;f.rows.call('main',{},q);
  f.api.partNext(q,6,f.receive,f.fail);assert.equal(f.empty(),1);
});

test('Shots hidden on main for TMDB and CUB while other native and third party rows remain',()=>{
  for(const name of ['tmdb_now_watch','cub_now_watch']){
    const f=fixture(),p=[name,'shots_main','plugin'].map(f.row);
    f.rows.call('main',{},p);f.api.partNext(p,6,f.receive,f.fail);
    assert.deepEqual(f.seen[0],name==='tmdb_now_watch'?['plugin']:[name,'plugin']);
  }
});
test('Shots bookmark rows removed without touching ordinary bookmarks and late rows',()=>{
  const f=fixture(),regular={title:'Избранное',type:'book'},saved={title:'Сохраненные',type:'favorite'},created={title:'Созданные',type:'created'};
  const list=[regular,saved,created];f.rows.call('bookmarks',{},list);assert.deepEqual(list,[regular]);
  const p={},calls=[f.row('cub_now_watch')];f.rows.call('main',p,calls);
  let result;f.rows.attach(p,data=>result=data);f.late([{title:'Shots'},{row_name:'plugin'}],[]);
  assert.deepEqual(result,[{row_name:'plugin'}]);
});
test('Shots startup guard ownership and runtime field fallback do not change saved settings',()=>{
  const f=fixture();assert.equal(f.win.plugin_shots_ready,true);
  assert.equal(f.storage.field('shots_in_card'),false);assert.equal(f.storage.field('shots_in_player'),false);assert.equal(f.storage.field('background'),'native:background');
  f.disable();assert.equal(f.storage.field('shots_in_card'),'native:shots_in_card');
  for(const win of [{},{plugin_shots_ready:true}]){
    const preexisting='plugin_shots_ready' in win;
    const api=new Function('window','Lampa','pluginEnabled',code+';return {suppressShots,releaseShotsGuard};')(win,{},()=>true);
    api.suppressShots();api.releaseShotsGuard();assert.equal('plugin_shots_ready' in win,preexisting);
  }
  assert.equal(source.includes('.shots-player-button'),true);
  assert.equal(source.includes('.shots-view-button'),true);
  assert.equal(source.includes('[data-component="shots"]'),true);
});

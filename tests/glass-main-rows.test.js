const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass.js'),'utf8');
const code=source.slice(source.indexOf('    var mainRowsHook = false;'),source.indexOf('    function startPlugin()'));
function fixture(){
  let enabled=true,known=[],late=null,loads=[],seen=[],empty=0;
  const row=name=>Object.assign(function(){},{row_name:name});
  const rows={call(screen,params,calls){known=calls.map(r=>r.row_name);},attach(params,view){late=view;}};
  const api={partNext(parts,limit,loaded,fail){loads.push(parts.map(r=>r&&r.row_name));loaded(parts.map(r=>({row_name:r.row_name})));}};
  const install=new Function('Lampa','pluginEnabled',code+';return installMainRowsHook;')({ContentRows:rows,Api:api},()=>enabled);
  install();install();
  return {rows,api,row,known:()=>known,loads,seen,empty:()=>empty,disable:()=>enabled=false,
    receive:data=>seen.push(data.map(r=>r.row_name)),fail:()=>empty++,late:(data,after)=>late(data,after)};
}
test('only six requested TMDB main channels load; native editor sees complete list',()=>{
  const f=fixture(),params={};
  const names=['tmdb_now_watch','recomend_watch','continue_watch','tmdb_trend_day','tmdb_trend_week','tmdb_upcoming','tmdb_popular_movie','tmdb_popular_tv','tmdb_top_movie','tmdb_top_tv','third_party'];
  const expected=['recomend_watch','continue_watch','tmdb_popular_movie','tmdb_popular_tv','tmdb_top_movie','tmdb_top_tv'];
  const parts=names.map(f.row);f.rows.call('main',params,parts);
  assert.deepEqual(f.known(),names);assert.equal(parts.length,names.length);
  parts.unshift(f.row(undefined));parts.push(f.row(undefined));
  f.api.partNext(parts,6,f.receive,f.fail);
  assert.deepEqual(f.loads[0],expected);assert.deepEqual(f.seen[0],expected);assert.deepEqual(parts.map(r=>r.row_name),expected);
  assert.deepEqual(f.known(),names);
});
test('late rows are filtered and native callback/order arguments preserved',()=>{
  const f=fixture(),params={},parts=['tmdb_now_watch','tmdb_top_tv'].map(f.row);
  f.rows.call('main',params,parts);
  let seen=[];f.rows.attach(params,(data,after)=>seen.push([data.map(r=>r.row_name),after]));
  f.late([{row_name:'plugin'},{row_name:'continue_watch'}],['tmdb_top_tv']);
  f.late([{row_name:'plugin'}],[]);
  assert.deepEqual(seen,[[['continue_watch'],['tmdb_top_tv']]]);
  f.disable();f.late([{row_name:'plugin'}],[]);assert.deepEqual(seen[1],[['plugin'],[]]);
});
test('other screens, CUB and disabled plugin leave loader arrays intact',()=>{
  for(const [screen,names,disabled] of [['category',['tmdb_now_watch','tmdb_top_tv'],false],['main',['cub_now_watch','cub_top100_tv'],false],['main',['tmdb_now_watch','tmdb_top_tv'],true]]){
    const f=fixture(),p=names.map(f.row);f.rows.call(screen,{},p);if(disabled)f.disable();
    f.api.partNext(p,6,f.receive,f.fail);assert.deepEqual(f.loads[0],names);assert.deepEqual(f.seen[0],names);
  }
});
test('in-flight markers survive; excluded output never enters native navigation',()=>{
  const f=fixture(),p=['tmdb_now_watch','tmdb_top_tv'].map(f.row);
  p[0].part_taken=true;f.rows.call('main',{},p);f.api.partNext(p,6,f.receive,f.fail);
  assert.equal(p.length,2);assert.deepEqual(f.seen[0],['tmdb_top_tv']);
  const q=['tmdb_now_watch'].map(f.row);q[0].part_taken=true;f.rows.call('main',{},q);
  f.api.partNext(q,6,f.receive,f.fail);assert.equal(f.empty(),1);
});

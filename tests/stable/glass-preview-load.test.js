/* Backpressure and ownership on a slow catalog. No network and no wall-clock waits. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','..','lampa-tv-os-glass.js'),'utf8');
const range=(a,b)=>{let from=src.indexOf('    function '+a+'(');return src.slice(from,src.indexOf('    function '+b+'(',from));};
function cub(){
 const requests=[],timers=new Map();let serial=0,cleared=0;
 const source={list:({url},ok,bad)=>{requests.push({url,ok,bad});},clear:()=>{cleared++;}};
 const get=new Function('Lampa','artworkApiQuery','setTimeout','clearTimeout',range('homeMetrics','homePreview')+'return requestHomeDetails;')(
  {Api:{sources:{cub:source}}},v=>v,(fn,ms)=>{timers.set(++serial,fn);return serial},k=>timers.delete(k));
 return {requests,timers,cleared:()=>cleared,get:(id,cb,fail)=>get('cub','movie',id,'ru',cb,fail)};
}
test('1000 successive CUB previews keep two native requests plus only the newest intent; stale results never paint',()=>{
 const f=cub(),paint=[];let h;
 for(let i=1;i<=1000;i++){if(h)h.clear();h=f.get(i,v=>paint.push(v));}
 assert.equal(f.requests.length,2);f.requests[0].ok(1);assert.equal(f.requests.length,3);assert.match(f.requests[2].url,/movie\/1000\?/);
 f.requests[2].ok(1000);f.requests[1].ok(2);assert.deepEqual(paint,[1000]);assert.equal(f.cleared(),0);assert.equal(f.timers.size,0);
});
test('CUB consumers share the same query; a silent native clear cannot wedge the latest card',()=>{
 const f=cub(),paint=[];
 const a=f.get(10,v=>paint.push('old:'+v));f.get(10,v=>paint.push(v));if(a)a.clear();
 assert.equal(f.requests.length,1);f.requests[0].ok(10);assert.deepEqual(paint,[10]);
 f.get(11,v=>paint.push(v));f.get(12,v=>paint.push(v));f.get(13,v=>paint.push(v));
 const expired=[...f.timers.values()][0];expired();assert.equal(f.requests.length,4);f.requests[3].ok(13);f.requests[1].ok(11);assert.deepEqual(paint,[10,13]);assert.equal(f.cleared(),0);
});
function logos(){
 const calls=[],cache={},Lampa={TMDB:{key:()=>'',api:s=>s},Reguest:function(){const r={cleared:0};this.native=(url,ok)=>{r.url=url;r.ok=ok;calls.push(r)};this.clear=()=>r.cleared++;}};
 const api=new Function('Lampa','window','document','qsa','metaGet','metaSet','reportGlassIssue','setTimeout','clearTimeout',
 'var logoActive=0,logoQueue=[],logoPending={},logoCache={},imageCacheClearing=false,pluginEnabled=()=>true,graphicsRuntimeLevel=()=>"high";'+range('artworkApiQuery','forgetLogo')+';return {get:fetchLogo,depth:()=>[logoActive,logoQueue.length,Object.keys(logoPending).length]};')(
 Lampa,{Lampa},{body:{contains:t=>t.connected}},()=>[],(key,cb)=>cb(),()=>{},()=>{},()=>1,()=>{});
 return {calls,api,load:(id,cb,focus=false)=>api.get(id,'movie',cb,{connected:true,classList:{contains:c=>focus&&c==='focus'}},'Тест')};
}
test('1000 slow logos stay within four active and 128 waiting; focus jumps to next slot',()=>{
 const f=logos();let deferred=0;
 for(let i=1;i<=1000;i++)f.load(i,(v,why)=>{if(why==='deferred')deferred++});
 assert.deepEqual(f.api.depth(),[4,128,132]);assert.equal(deferred,868);
 f.load(1001,()=>{},true);assert.equal(deferred,869);f.calls[0].ok({logos:[]});
 assert.match(f.calls[4].url,/movie\/1001\//);
 for(let i=1;i<f.calls.length;i++)f.calls[i].ok({logos:[]});assert.deepEqual(f.api.depth(),[0,0,0]);
});
test('the last logo consumer cancels its own request; a late completion cannot erase its replacement',()=>{
 const f=logos(),seen=[],a=f.load(8,()=>seen.push('a')),b=f.load(8,()=>seen.push('b'));
 assert.equal(f.calls.length,1);a();assert.equal(f.calls[0].cleared,0);b();assert.equal(f.calls[0].cleared,1);
 f.load(8,()=>seen.push('new'));f.calls[0].ok({logos:[]});assert.deepEqual(f.api.depth(),[1,0,1]);f.calls[1].ok({logos:[]});assert.deepEqual(seen,['new']);
});
test('evicting stale artwork cancels owned work, but a live card retains its verification',()=>{
 for(const visible of [false,true]){
  const req=[],api=new Function('Lampa','qsa','pluginEnabled','graphicsRuntimeLevel','artworkApiUrl','setTimeout','clearTimeout',
   'var artworkRecords=Object.create(null),artworkOrder=[],artworkQueue=[],artworkActive=0,artworkTimer=null;'+range('logoTypeOf','rankLogos')+range('artworkIdentity','cardMetaHtml')+
   ';return {get:getCardArtwork,pump:pumpArtworkChecks,records:artworkRecords,count:()=>artworkActive};')(
    {Reguest:function(){const r={aborts:0};this.native=(p,ok)=>{r.ok=ok;req.push(r);};this.clear=()=>r.aborts++;}},
    ()=>visible?[{}]:[],()=>true,()=>'low',s=>s,()=>1,()=>{});
  const movie=(id,poster)=>({id,source:'tmdb',media_type:'movie',poster_path:poster});api.get(movie(1,'/a.jpg'));api.get(movie(1,'/b.jpg'));api.pump();
  for(let i=2;i<=801;i++)api.get(movie(i,'/a.jpg'));
  assert.equal(Object.keys(api.records).length,800);assert.equal(req[0].aborts,visible?0:1);assert.equal(api.count(),visible?1:0);
  req[0].ok({id:1,poster_path:'/canonical.jpg'});assert.equal(api.count(),0);
  if(visible)assert.equal(api.records['movie/1'].values.poster_path,'/canonical.jpg');else assert.equal(api.records['movie/1'],undefined);
 }
});
test('one popular logo keeps at most a row of consumers, retaining the current focus',()=>{
 const f=logos();let deferred=0,delivered=0,focused=false;
 for(let i=0;i<1000;i++)f.load(53,(logos,reason)=>{if(reason==='deferred')deferred++;else delivered++});
 f.load(53,()=>{focused=true},true);
 assert.equal(f.calls.length,1);assert.equal(deferred,977);f.calls[0].ok({logos:[]});
 assert.equal(delivered,23);assert.equal(focused,true);
});

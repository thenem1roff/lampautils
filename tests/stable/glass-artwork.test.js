/* Glass presentation identity, conflict resolution and quality-preserving selection. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','..','lampa-tv-os-glass.js'),'utf8');
const identity=source.slice(source.indexOf('    function logoTypeOf('),source.indexOf('    function rankLogos('));
const code=source.slice(source.indexOf('    function artworkIdentity('),source.indexOf('    function cardMetaHtml('));
function fixture(){
  const timers=[], requests=[], updates=[];
  const Lampa={Reguest:function(){this.native=(url,success,error)=>requests.push({url,success,error});}};
  const api=new Function('Lampa','qsa','pluginEnabled','graphicsRuntimeLevel','artworkApiUrl','setTimeout','clearTimeout',
    'var artworkRecords=Object.create(null),artworkOrder=[],artworkQueue=[],artworkActive=0,artworkTimer=null;'+identity+code+
    ';return {get:getCardArtwork,choice:cardArtworkChoice,records:artworkRecords,pump:pumpArtworkChecks};')(
      Lampa,sel=>[{__glassApplyArtwork:r=>updates.push({sel,values:JSON.parse(JSON.stringify(r.values))})}],()=>true,()=> 'low',x=>x,fn=>{timers.push(fn);return timers.length;},()=>{});
  return {api,requests,updates};
}
const film=(id,bg,rating,extra={})=>Object.assign({id,source:'tmdb',media_type:'movie',backdrop_path:bg,poster_path:'/p.jpg',vote_average:rating},extra);
test('equal duplicate and equivalent rounded vote cause no requests',()=>{
  const f=fixture(), r=f.api.get(film(1,'/a.jpg',7.978));
  assert.equal(f.api.get(film(1,'/a.jpg',8)),r);
  f.api.pump();assert.equal(f.requests.length,0);assert.equal(r.values.vote_average,8);
});
test('conflicts use one canonical record, one request, and only update matching copies',()=>{
  const f=fixture(), r=f.api.get(film(1003596,'/a.jpg',7.7));
  assert.equal(f.api.get(film(1003596,'/b.jpg',7.2)),r);
  f.api.get(film(1003596,'/b.jpg',7.8));f.api.pump();
  assert.equal(f.requests.length,1);assert.equal(f.requests[0].url,'movie/1003596');
  f.requests[0].success({id:1003596,backdrop_path:'/new.jpg',poster_path:'/p.jpg',vote_average:8.1});
  assert.equal(r.values.backdrop_path,'/new.jpg');assert.equal(r.values.vote_average,8.1);
  assert.equal(f.updates.length,1);assert.equal(f.updates[0].sel,'.card[data-glass-art-key="movie/1003596"]');
  f.api.get(film(1003596,'/old.jpg',7));f.api.pump();assert.equal(f.requests.length,1);
});
test('failed verification retains consistent initial artwork',()=>{
  const f=fixture(),r=f.api.get(film(1,'/a.jpg',7));
  f.api.get(film(1,'/b.jpg',8));f.api.pump();f.requests[0].error();
  assert.equal(r.values.backdrop_path,'/a.jpg');assert.equal(r.values.vote_average,7);
  f.api.get(film(1,'/c.jpg',9));f.api.pump();assert.equal(f.requests.length,1);
});
test('movie and tv namespaces remain separate and missing metadata merges without a request',()=>{
  const f=fixture(),r=f.api.get(film(1,null,0));
  const tv=f.api.get(film(1,'/tv.jpg',9,{media_type:'tv'}));
  f.api.get(film(1,'/movie.jpg',6));f.api.pump();
  assert.equal(r.values.backdrop_path,'/movie.jpg');assert.equal(tv.values.backdrop_path,'/tv.jpg');assert.equal(f.requests.length,0);
});
test('weak profile runs only one conflict lookup at a time',()=>{
  const f=fixture();
  for(let id=1;id<=3;id++){f.api.get(film(id,'/a.jpg',7));f.api.get(film(id,'/b.jpg',8));}
  f.api.pump();assert.equal(f.requests.length,1);
  f.requests[0].error();f.api.pump();assert.equal(f.requests.length,2);
});
test('image mode retains clean and titled alternatives and original paths',()=>{
  const f=fixture(),v={backdrop_path:'/b.jpg',poster_path:'/p.jpg'};
  assert.deepEqual(f.api.choice(v,'backdrop',true,null,false),{path:'/b.jpg',backdrop:true});
  assert.deepEqual(f.api.choice(v,'backdrop',false,'/clean.jpg',true),{path:'/clean.jpg',backdrop:false});
  assert.deepEqual(f.api.choice(v,'poster',true,'/titled.jpg',false),{path:'/titled.jpg',backdrop:true});
  assert.deepEqual(f.api.choice(v,'poster',false,null,false),{path:'/p.jpg',backdrop:false});
});
test('metadata index remains bounded',()=>{
  const f=fixture();for(let i=1;i<=805;i++)f.api.get(film(i,'/a.jpg',7));
  assert.equal(Object.keys(f.api.records).length,800);
});

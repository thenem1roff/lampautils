const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','lampa-tv-os-glass-duplicate.js'),'utf8');
const code=source.slice(source.indexOf('    // Catalog source is a native setting'),source.indexOf('    function bindRuntimeListeners()'));
function fixture(initial, pages, deep, enabled=true) {
  const values=Object.assign({},initial), writes=[], replacements=[], jobs=[];
  const window={start_deep_link:deep};
  let active=pages[pages.length-1], api;
  const Lampa={Storage:{get:(k,d)=>Object.hasOwn(values,k)?values[k]:d,field:k=>values[k]||'tmdb',
    set(k,v){values[k]=v;writes.push([k,v]);if(k==='source'&&api)api.changed();}},
    Lang:{translate:k=>k}, Activity:{active:()=>active,all:()=>pages,
      replace(next,clear){if(!clear)throw Error('must rebuild');replacements.push(next);const index=pages.indexOf(active);active=Object.assign({activity:{}},next);if(index>=0)pages[index]=active;}}};
  api=new Function('window','Lampa','pluginEnabled','setTimeout',code+';return {init:initializeCatalogSource,changed:onCatalogSourceChanged,stale:isStaleCatalogPage,queue:queueCatalogRefresh};')(window,Lampa,()=>enabled,fn=>{jobs.push(fn);return jobs.length;});
  return {values,writes,replacements,jobs,window,api,select:v=>Lampa.Storage.set('source',v),flush:()=>{while(jobs.length)jobs.shift()();},activate:p=>{active=p;if(api.stale(p))api.queue();}};
}
const page=(source,component='main',url='')=>({source,component,url,activity:{},page:4});
const marker='appletv_agnative_duplicate_catalog_source_initialized';
test("duplicate first boot preserves the selected native source and stable initialization marker",()=>{const f=fixture({source:'tmdb',appletv_agnative_catalog_source_initialized:true,activity:{component:'main',source:'tmdb',page:3}},[],{component:'main',source:'tmdb'});f.api.init();f.api.init();assert.equal(f.values.source,'tmdb');assert.equal(f.values[marker],true);assert.equal(f.values.appletv_agnative_catalog_source_initialized,true);assert.equal(f.values.activity.source,'tmdb');assert.equal(f.window.start_deep_link.source,'tmdb');assert.equal(f.jobs.length,0);assert.deepEqual(f.writes,[[marker,true]]);});
test("late installation replaces existing catalog exactly once",()=>{const old=page('tmdb');const f=fixture({source:'cub'},[old]);f.api.init();f.api.init();assert.equal(f.jobs.length,1);f.flush();assert.equal(f.replacements.length,1);assert.equal(f.replacements[0].source,'cub');assert.equal(f.jobs.length,0);assert.equal(f.api.stale(old),false);});
test("manual selection remains after restart and no idle work",()=>{const f=fixture({source:'tmdb',[marker]:true},[page('tmdb')]);f.api.init();assert.equal(f.writes.length,0);assert.equal(f.jobs.length,0);f.select('cub');f.flush();assert.equal(f.replacements[0].source,'cub');f.select('tmdb');f.flush();assert.equal(f.replacements[1].source,'tmdb');assert.equal(f.jobs.length,0);const restarted=fixture(f.values,[page('tmdb')]);restarted.api.init();assert.equal(restarted.writes.length,0);assert.equal(restarted.jobs.length,0);});
test("detail and anime not replaced; stale catalog refreshes on return",()=>{const old=page('tmdb'),detail=page('tmdb','full');const f=fixture({source:'tmdb',[marker]:true},[old,detail],{component:'full',source:'tmdb',id:3});f.api.init();f.select('cub');assert.equal(f.jobs.length,0);assert.equal(f.window.start_deep_link.source,'tmdb');f.activate(old);f.flush();assert.equal(f.replacements[0].source,'cub');const a=fixture({source:'tmdb',[marker]:true},[page('cub','category','anime')]);a.api.init();assert.equal(a.jobs.length,0);});
test("provider-specific lists restart safely; disabled theme leaves source alone",()=>{const f=fixture({source:'cub'},[page('tmdb','category_full','discover/movie')]);f.api.init();f.flush();assert.equal(f.replacements[0].component,'main');assert.equal(f.replacements[0].url,'');const off=fixture({source:'tmdb'},[page('tmdb')],null,false);off.api.init();assert.equal(off.writes.length,0);assert.equal(off.jobs.length,0);});
test("no new network calls or recurring timers in source helper",()=>{assert.equal(/setInterval|Reguest|fetch\(|\.ajax\(/.test(code),false);assert.equal((code.match(/setTimeout\(/g)||[]).length,1);});

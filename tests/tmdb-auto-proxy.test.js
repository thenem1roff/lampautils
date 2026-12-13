/* CUB controller: simulate its public routing contract, not live network. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const src=fs.readFileSync(require('node:path').join(__dirname,'..','tmdb-auto-proxy.js'),'utf8');
const FLAG='proxy_tmdb', KEY='lampautils_tmdb_auto_proxy_enabled', OWNER='lampautils_tmdb_auto_proxy_owner_v2';
function fixture(opts={}){
    let now=1000, onError, onChange, listener, requests=[], tasks=[], notices=[], writes=[], timers=new Map(), id=0;
    let db={ [FLAG]:false,[KEY]:'on',...opts.db };
    const doc={hidden:false,documentElement:{contains:e=>e.attached!==false},addEventListener:(name,cb,capture)=>{assert.equal(name,'error');assert.equal(capture,true);onError=cb;}};
    function Image(){this.naturalWidth=100;this.naturalHeight=100;}
    Object.defineProperty(Image.prototype,'src',{set(url){if(!url)return;requests.push({type:'image',url,flag:db[FLAG]});tasks.push(()=>{if(opts.failImages||(url.includes('image.tmdb.org')&&opts.directDown)){if(this.onerror)this.onerror();}else if(this.onload)this.onload();});}});
    const TMDB={
      image:path=>'https://'+(db[FLAG]&&!opts.absent?(opts.custom?'custom.example':'imagetmdb.com'):'image.tmdb.org')+'/'+path+'?email=test',
      api:path=>'https://'+(db[FLAG]&&!opts.absent?(opts.custom?'custom.example':'apitmdb.cub.best'):'api.themoviedb.org')+'/3/'+path,
      key:()=> 'fake-key'
    };
    const imageFn=TMDB.image,apiFn=TMDB.api;
    const Lampa={TMDB,Manifest:{cub_domain:'cub.best'},Storage:{
      get:(k,d)=>Object.hasOwn(db,k)?db[k]:d,field:k=>db[k],set(k,v,silent){db[k]=v;writes.push({k,v,silent:!!silent});if(!silent&&listener)listener({name:k,value:v});},
      listener:{follow:(n,cb)=>listener=cb}
    },Reguest:class {timeout(){} clear(){} native(url,ok,fail){requests.push({type:'api',url,flag:db[FLAG]});tasks.push(()=>opts.failApi||(url.includes('api.themoviedb.org')&&opts.directDown)?fail():ok({images:{poster_sizes:['w500']}}));}},
    SettingsApi:{addComponent(){},addParam:p=>onChange=p.onChange},Noty:{show:m=>notices.push(m)}};
    const window={Lampa,appready:true};
    new Function('window','document','Image','Date','setTimeout','clearTimeout',src)(window,doc,Image,{now:()=>now},(fn,delay)=>{timers.set(++id,{fn,delay});return id;},n=>timers.delete(n));
    function image(n,url){
        const card={card_data:{id:n},getAttribute:()=>null};
        const el={tagName:'IMG',src:url||'https://image.tmdb.org/t/p/w500/a'+n+'.jpg',matches:()=>true,closest:()=>card};
        return {el,card,fail(){onError({target:el});el.src='./img/img_broken.svg';}};
    }
    function run(delay){for(const [n,t] of [...timers])if(t.delay===delay){timers.delete(n);t.fn();}}
    function flush(){while(tasks.length)tasks.shift()();while([...timers.values()].some(t=>t.delay===350))run(350);}
    return {Lampa,TMDB,db,writes,requests,notices,image,imageFn,apiFn,doc,advance:n=>now+=n,flush,run,
      flag:v=>Lampa.Storage.set(FLAG,v),disable(){Lampa.Storage.set(KEY,'off');onChange();}, enable(){Lampa.Storage.set(KEY,'on');onChange();}};
}
function errors(f){const rows=Array.from({length:5},(_,i)=>f.image(i));rows.forEach(x=>x.fail());return rows;}
test('5 different errors; 2 CUB images and API verified before committing flag; retry current rows',()=>{
    const f=fixture(),rows=Array.from({length:5},(_,i)=>f.image(i));
    rows.slice(0,4).forEach(x=>x.fail());assert.equal(f.requests.length,0);
    rows[4].fail();assert.equal(f.requests.length,1);assert.equal(f.db[FLAG],false);
    rows[0].el.src='https://other.example/new.jpg';rows[1].card.card_data={id:999};rows[2].el.attached=false;
    f.flush();assert.deepEqual(f.requests.map(r=>r.type),['image','image','api']);
    assert.ok(f.requests.every(r=>r.flag===false));assert.equal(f.db[FLAG],true);
    assert.equal(rows[0].el.src,'https://other.example/new.jpg');assert.equal(rows[1].el.src,'./img/img_broken.svg');assert.equal(rows[2].el.src,'./img/img_broken.svg');
    assert.equal(rows[3].el.src,'https://imagetmdb.com/t/p/w500/a3.jpg?email=test');
    assert.equal(f.TMDB.image,f.imageFn);assert.equal(f.TMDB.api,f.apiFn);
    assert.deepEqual(f.writes.filter(w=>w.k===FLAG&&!w.silent).map(w=>w.v),[true]);
});
test('repeated single image and stale failures do not activate',()=>{
    const f=fixture();for(let i=0;i<6;i++)f.image(1).fail();f.advance(13000);
    for(let i=2;i<6;i++)f.image(i).fail();assert.equal(f.requests.length,0);
});
test('missing CUB or custom route is safe no-op',()=>{
    for(const opts of [{absent:true},{custom:true}]){const f=fixture(opts);errors(f);f.flush();assert.equal(f.requests.length,0);assert.equal(f.db[FLAG],false);}
});
test('failed CUB image or API keeps native flag off',()=>{
    for(const opts of [{failImages:true},{failApi:true}]){const f=fixture(opts);errors(f);f.flush();assert.equal(f.db[FLAG],false);assert.equal(f.notices.length,0);}
});
test('manual enabled proxy is never turned off by controller',()=>{
    const f=fixture({db:{[FLAG]:true}});errors(f);f.disable();f.run(180000);f.flush();
    assert.equal(f.db[FLAG],true);assert.equal(f.requests.length,0);
});
test('manual change during async probes cancels auto ownership',()=>{
    const f=fixture();errors(f);f.flag(true);f.flush();f.disable();assert.equal(f.db[FLAG],true);assert.equal(f.notices.length,0);
});
test('disabling during probes prevents activation; disabling owned proxy restores original flag',()=>{
    const f=fixture();errors(f);f.disable();f.flush();assert.equal(f.db[FLAG],false);
    const g=fixture();errors(g);g.flush();assert.equal(g.db[FLAG],true);g.disable();assert.equal(g.db[FLAG],false);
});
test('direct recovery probes two images and API, returns to direct only after success',()=>{
    const opts={directDown:true},f=fixture(opts);errors(f);f.flush();assert.equal(f.db[FLAG],true);
    f.run(180000);f.flush();assert.equal(f.db[FLAG],true);
    opts.directDown=false;f.run(180000);f.flush();assert.equal(f.db[FLAG],false);
    assert.deepEqual(f.writes.filter(w=>w.k===FLAG&&!w.silent).map(w=>w.v),[true,false]);
    assert.deepEqual(f.db[OWNER],{});
});
test('restart resumes only owned proxy and hidden document postpones recovery',()=>{
    const f=fixture({db:{[FLAG]:true,[OWNER]:{paths:['t/p/w500/a.jpg','t/p/w500/b.jpg']}}});
    f.doc.hidden=true;f.run(180000);f.flush();assert.equal(f.requests.length,0);
    f.doc.hidden=false;f.run(180000);f.flush();assert.equal(f.db[FLAG],false);
});
test('external native setting changes suspend management until user re-enables it',()=>{
    const f=fixture();f.flag(true);f.flag(false);errors(f);f.flush();assert.equal(f.requests.length,0);
    f.enable();errors(f);f.flush();assert.equal(f.db[FLAG],true);
});

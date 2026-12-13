/* Image failover: mock Lampa and network; no real mirrors contacted. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const src=fs.readFileSync(require('node:path').join(__dirname,'..','tmdb-auto-proxy.js'),'utf8');
function fixture(opts={}){
    let now=1000, onError, onChange, active=true, requests=[], tasks=[], notices=[];
    const doc={documentElement:{contains:e=>e.attached!==false},addEventListener:(name,cb,capture)=>{assert.equal(name,'error');assert.equal(capture,true);onError=cb;}};
    function Image(){this.naturalWidth=100;this.naturalHeight=100;}
    Object.defineProperty(Image.prototype,'src',{set(url){if(!url)return;requests.push(url);tasks.push(()=>{if(opts.failAll||(opts.failFirst&&url.indexOf('https://imagetmdb.com/')===0)){if(this.onerror)this.onerror();}else if(this.onload)this.onload();});}});
    const Lampa={TMDB:{image:path=>opts.custom?'https://custom.example/'+path:'https://image.tmdb.org/'+path+'?email=private',api:path=>'api/'+path},Storage:{get:()=>active?'on':'off'},SettingsApi:{addComponent(){},addParam:p=>onChange=p.onChange},Noty:{show:m=>notices.push(m)}};
    const window={Lampa,appready:true}, timerQueue=[];
    new Function('window','document','Image','Date','setTimeout','clearTimeout',src)(window,doc,Image,{now:()=>now},(fn,delay)=>{if(delay===350)timerQueue.push(fn);return 1;},()=>{});
    function image(n,host='image.tmdb.org'){
        const card={card_data:{id:n},getAttribute:()=>null};
        const el={tagName:'IMG',src:'https://'+host+'/t/p/w500/a'+n+'.jpg',matches:()=>true,closest:()=>card};
        return {el,card,fail(){onError({target:el});el.src='./img/img_broken.svg';}};
    }
    return {Lampa,requests,notices,image,advance:n=>now+=n,flush(){while(tasks.length)tasks.shift()();while(timerQueue.length)timerQueue.shift()();},disable(){active=false;onChange();}};
}
test('distinct failures trigger two verified probes and retry only current failed cards',()=>{
    const f=fixture(), rows=Array.from({length:5},(_,i)=>f.image(i));
    rows.slice(0,4).forEach(x=>x.fail());assert.equal(f.requests.length,0);
    rows[4].fail();assert.equal(f.requests.length,1);rows[0].el.src='https://other.example/new.jpg';
    rows[1].card.card_data={id:999};rows[2].el.attached=false;
    f.flush();assert.equal(f.requests.length,2);
    assert.equal(rows[0].el.src,'https://other.example/new.jpg');
    assert.equal(rows[1].el.src,'./img/img_broken.svg');
    assert.equal(rows[2].el.src,'./img/img_broken.svg');
    assert.equal(rows[3].el.src,'https://imagetmdb.com/t/p/w500/a3.jpg');
    assert.equal(f.Lampa.TMDB.image('t/p/w500/new.jpg'),'https://imagetmdb.com/t/p/w500/new.jpg');
    assert.equal(f.Lampa.TMDB.api('movie/1'),'api/movie/1');
});
test('repeated single image and old failures do not activate proxy',()=>{
    const f=fixture();for(let i=0;i<6;i++)f.image(1).fail();
    f.advance(13000);for(let i=2;i<6;i++)f.image(i).fail();
    assert.equal(f.requests.length,0);
});
test('all mirrors failing leaves original route in place',()=>{
    const f=fixture({failAll:true});for(let i=0;i<5;i++)f.image(i).fail();f.flush();
    assert.equal(f.requests.length,4);assert.equal(f.Lampa.TMDB.image('t/p/w500/x.jpg'),'https://image.tmdb.org/t/p/w500/x.jpg?email=private');
});
test('failed first mirror tries next; disabling cancels pending probes and restores route',()=>{
    const f=fixture({failFirst:true});for(let i=0;i<5;i++)f.image(i).fail();f.flush();
    assert.equal(f.Lampa.TMDB.image('t/p/w500/x.jpg'),'https://nl.imagetmdb.com/t/p/w500/x.jpg');
    f.disable();assert.equal(f.Lampa.TMDB.image('t/p/w500/x.jpg'),'https://image.tmdb.org/t/p/w500/x.jpg?email=private');
    const g=fixture();for(let i=0;i<5;i++)g.image(i).fail();g.disable();g.flush();assert.equal(g.notices.length,0);
});
test('custom image routing is preserved',()=>{
    const f=fixture({custom:true});for(let i=0;i<5;i++)f.image(i).fail();f.flush();
    assert.equal(f.Lampa.TMDB.image('t/p/w500/x.jpg'),'https://custom.example/t/p/w500/x.jpg');
});

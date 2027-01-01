const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','lampa-tv-os-glass-duplicate.js'),'utf8'),code=src.slice(src.indexOf('    var mainRowsHook = false;'),src.indexOf('    function startPlugin()'));
function setup({source='cub',screen='main',hidden=false,off=false,order=false,delay=false}={}){
 let delivery,enabled=true,history=[],viewed=[],thrown=[],reads=0,evt={},player={},clock=[],owned=null,click=null,refreshes=0;
 const p={component:screen,source},name=(n,fn)=>Object.assign(fn,{row_name:n}),key=c=>c.id+':'+(c.first_air_date?'tv':'movie')+':'+c.source;
 const fav={get:()=>history.slice(),continues(type){reads++;return history.filter(c=>!viewed.includes(c)&&!thrown.includes(c)&&(type==='tv'?c.first_air_date&&!c.anime:!c.first_air_date)).slice(0,19)}};
 const rows={call(sc,params,parts){if(!off&&!params.genres){const tv=fav.continues(sc==='main'?'tv':'movie');if(tv.length)parts.splice(1,0,name('continue_watch',cb=>cb({title:'Native',results:tv.map(x=>x.badge?{...x,subscribe:{episode:3}}:x)})))}if(hidden)for(let i=parts.length;i--;)if(parts[i].row_name==='continue_watch')parts.splice(i,1);if(order){parts.sort((a,b)=>a.row_name==='continue_watch'?1:b.row_name==='continue_watch'?-1:0)}},attach(){}};
 const api={partNext(parts,n,done,fail){let out=[];parts.forEach(x=>{if(typeof x==='function'){x(row=>{if(row&&row.results.length)out.push({...row,row_name:x.row_name})});x.part_taken=true}});delivery=()=>out.length?done(out):fail();if(!delay)delivery()}};
 const main={items:[],loaded:[],active:0,emit(n,data,after){if(n!=='insertLines')return;let idx=this.items.findIndex(r=>after.includes(r.data.row_name));if(idx<0)idx=this.items.length;if(this.items.length&&idx<=this.active)this.active+=data.length;this.items.splice(idx,0,...data.map(make));}};
 function make(data){const line={data,items:data.results.map(data=>({data,render:()=>({card_data:data})})),active:0,destroy(){this.destroyed=true},toggle(){owned=this;click=this.data.results[0]}};return line}
 const controller={own:x=>owned===x,enabled:()=>({name:owned?'items_line':'content'})};const L={Favorite:fav,ContentRows:rows,Api:api,Storage:{field:()=>true,get:(k,d)=>k==='content_rows_continue_watch'?!off:d},Lang:{translate:()=> 'Continue'},Activity:{active:()=>p,all:()=>[p]},Listener:{follow:(n,fn)=>evt[n]=fn},Controller:controller,Player:{opened:()=>false,listener:{follow:(n,fn)=>player[n]=fn}}};
 p.activity={component:main,refresh(){refreshes++}};let funcs=new Function('Lampa','pluginEnabled','window','setTimeout',code+';return {installMainRowsHook, syncMixedHome,releaseMixedHome};')(L,()=>enabled,{},(cb)=>{clock.push(cb);return clock.length});
 funcs.installMainRowsHook();function build(){const parts=[name(source+'_one',cb=>cb({results:[{id:900}]})),name(source+'_two',cb=>cb({results:[{id:901}]}))];rows.call(screen,p,parts);api.partNext(parts,8,values=>main.items=values.map(make),()=>{});return parts}
 return {build,p,main,history:a=>history=a,exclude:(v,t)=>{viewed=v;thrown=t},disable(){enabled=false;funcs.releaseMixedHome()},read:()=>reads,refreshes:()=>refreshes,deliver:()=>{delivery();while(clock.length)clock.shift()()},changed:()=>{evt['state:changed']?.({target:'favorite',reason:'update',type:'history'});funcs.syncMixedHome(p)},key,
 row:()=>main.items.find(r=>r.data.row_name==='continue_watch'),setOwned:r=>owned=r,owned:()=>owned};
}
const m=(id,source='tmdb')=>({id,source,title:'m'+id}),s=(id,source='tmdb')=>({id,source,first_air_date:'2021',name:'s'+id});
test('CUB and TMDB: film-only, series-only, mixed by native history recency, decorated TV, source/type identity, exclusion and cap',()=>{
 for(const source of ['cub','tmdb']){const f=setup({source}),film=m(1),series={...s(1),badge:true},other=m(1,'cub'),omitted=m(8),drop=s(9),anime={...s(4),anime:true};
 for(const [h,expect] of [[[],[]],[[film],[film]],[[series],[series]],[[other,omitted,series,drop,film,anime,film],[other,series,film]]]){
 f.history(h);f.exclude([omitted],[drop]);f.build();assert.deepEqual((f.row()?.data.results||[]).map(f.key),expect.map(f.key));if(expect.includes(series))assert.equal(f.row().data.results.find(x=>x.first_air_date).subscribe.episode,3)}
 const many=Array.from({length:45},(_,i)=>i%2?s(i+10):m(i+10));f.history(many);f.build();assert.deepEqual(f.row().data.results.map(f.key),many.slice(0,19).map(f.key));}
});
test('no effect on hidden/disabled rows, categories, unsupported sources or disabled theme; one ordered native row',()=>{
 for(const opts of [{hidden:true},{off:true},{source:'custom'},{screen:'category'}]){
 const f=setup(opts);f.history([m(1)]);f.build();if(opts.screen==='category')assert.ok(!f.row().data.glass_continue_mixed);else assert.equal(f.row(),undefined)}
 const f=setup({order:true});f.history([m(1),s(2)]);f.build();assert.equal(f.main.items.at(-1),f.row());assert.equal(f.main.items.filter(x=>x.data.row_name==='continue_watch').length,1);f.disable();f.build();assert.deepEqual(f.row().data.results.map(f.key),[s(2)].map(f.key));assert.equal(f.refreshes(),1);
});
test('dirty cached home inserts, updates and removes only its line, keeps neighboring focus and does not reload catalog',()=>{
 const f=setup();f.build();const selected=f.main.items[1];f.main.active=1;f.setOwned(selected);f.history([m(9)]);f.changed();assert.equal(f.row().data.results[0].id,9);assert.equal(f.main.items[f.main.active],selected);assert.equal(f.owned(),selected);
 const old=f.row();f.changed();assert.equal(f.row(),old);f.history([s(20),m(9)]);f.changed();assert.deepEqual(f.row().data.results.map(f.key),[s(20),m(9)].map(f.key));assert.ok(old.destroyed);f.history([]);f.changed();assert.equal(f.row(),undefined);assert.equal(f.main.items[f.main.active],selected);assert.equal(f.refreshes(),0);
});

test('history changes during an in-flight batch do not duplicate the row and late delivery after disabling restores native results',()=>{
 const f=setup({delay:true});f.history([m(1)]);f.build();f.history([m(2),m(1)]);f.changed();assert.equal(f.row(),undefined);f.deliver();assert.deepEqual(f.row().data.results.map(x=>x.id),[2,1]);assert.equal(f.main.items.filter(x=>x.data.row_name==='continue_watch').length,1);
 const g=setup({delay:true});g.history([m(1),s(2)]);g.build();g.disable();g.deliver();assert.deepEqual(g.row().data.results.map(x=>x.id),[2]);assert.equal(g.row().data.glass_continue_mixed,undefined);
});

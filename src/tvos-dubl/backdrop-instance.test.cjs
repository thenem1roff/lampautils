'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const assert=require('node:assert/strict'),{test}=require('node:test');
const src=fs.readFileSync(path.join(__dirname,'home.js'),'utf8').replace('  return {update:update,destroy:destroy,park:park,',`  return {hold:holdCoveredBackground,inject:function(h,r,s,b){host=h;rail=r;scene=s;backdrop=b;},update:update,destroy:destroy,park:park,`);
function make(s={}){
 let changes=[],initial=true,scope=true,cb;
 const Background={change:(u)=>changes.push(u)},Utils$1={cardImgBackground:d=>d.backdrop_path},data={id:22,backdrop_path:'https://example.invalid/backdrop'};
 const native={onEnter:()=>{},onFocus:function onFocus(){Background.change(Utils$1.cardImgBackground(data));}};
 const original=native.onFocus;const foreign={onEnter:()=>{},onFocus:function onFocus(){changes.push('other');}};const origOther=foreign.onFocus;
 const row={classList:{contains:x=>x==='items-line'}},el={card_data:data,parentNode:row,classList:{contains:()=>false}},host={};
 const card={data,html:el,components:[foreign,native]},page={component:'main',activity:{component:{items:[{html:row,items:[card]}]}}};
 const active=()=>page, win={innerWidth:1280,innerHeight:720,Promise:{resolve:()=>({then:f=>cb=f})},setTimeout:f=>cb=f};
 const doc={body:{classList:{contains:k=>scope && k==='tvd-home'}}}, L={Account:{Permit:{child:false}},Background,Storage:{field:k=>k==='background'?initial:false},Controller:{enabled:()=>({name:'items_line'})}};
 const art={hidden:false,complete:true,naturalWidth:1280},ctx={active,doc,win,Lampa:L};let box={};vm.runInNewContext(src,box);
 const h=box.createTVOSHome(ctx);h.inject(host,{contains:n=>n===el},{parentNode:host},art);
 return {changes,original,origOther,foreign,native,L,art,page,el,data,card,h,tick:()=>cb&&cb(),off:()=>initial=false,hide:()=>scope=false};
}
test('only the focus callback of THIS native poster is held; all public services are unchanged and its hook restores synchronously',()=>{
 const f=make(), service=f.L.Background.change;f.h.hold(f.el);assert.notEqual(f.native.onFocus,f.original);assert.equal(f.foreign.onFocus,f.origOther);assert.equal(f.L.Background.change,service);
 f.native.onFocus.call(f.card,f.el,f.data);assert.equal(f.native.onFocus,f.original);assert.deepEqual(f.changes,['']);
 f.h.hold(f.el);f.native.onFocus.call(f.card,f.el,f.data);assert.deepEqual(f.changes,['']);f.foreign.onFocus();assert.deepEqual(f.changes,['','other']);assert.equal(f.L.Background.change,service);
 f.h.hold(f.el);f.tick();assert.equal(f.native.onFocus,f.original);
});
test('inactive/hidden, undecoded, absent, disabled, restricted, child or unknown pipelines always use native focus',()=>{
 for(const why of ['hiddenScope','incomplete','unloaded','missing','off','child','adult','softcore','blocked','page','foreign','altered']){
  const f=make();if(why==='hiddenScope')f.hide();if(why==='incomplete')f.art.complete=false;if(why==='unloaded')f.art.naturalWidth=0;
  if(why==='missing')f.data.backdrop_path='';if(why==='off')f.off();if(why==='child')f.L.Account.Permit.child=true;
  if(['adult','softcore','blocked'].includes(why))f.data[why]=true;if(why==='page')f.page.component='full';
  if(why==='foreign')f.card.html={};if(why==='altered')f.native.onFocus=function onFocus(){return true};
  const known=f.native.onFocus;f.h.hold(f.el);assert.equal(f.native.onFocus,known,why);
 }
});
test('a later dispatch cannot hijack another card; resumed guards cancel only once after an unowned native focus',()=>{
 const f=make();f.h.hold(f.el);f.native.onFocus.call(f.card,{},{});assert.deepEqual(f.changes,[f.data.backdrop_path]);assert.equal(f.native.onFocus,f.original);
 f.h.hold(f.el);f.native.onFocus.call(f.card,f.el,f.data);f.data.blocked=true;
 f.h.hold(f.el);f.native.onFocus.call(f.card,f.el,f.data);f.data.blocked=false;f.h.hold(f.el);f.native.onFocus.call(f.card,f.el,f.data);assert.deepEqual(f.changes,[f.data.backdrop_path,'',f.data.backdrop_path,'']);
});

const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
function probe(db={},state={}){
 let actions=[],hooks={},out=[],time=[],win={localStorage:{getItem:k=>db[k],removeItem:k=>delete db[k],setItem:(k,v)=>db[k]=v},navigator:{clipboard:{writeText:s=>{out.push(JSON.parse(s));return {then:ok=>ok()};}}},setTimeout:f=>{time.push(f);return 1},clearTimeout(){}};
 let card={id:'private-id-77',original_title:'private-title',source:'unknown-private'},other={id:'private-second'},L={Manifest:{app_version:'3.5.3'},SettingsApi:{addComponent(){},addParam:p=>actions.push(p)},Noty:{show(){}},Listener:{follow:(n,fn)=>hooks[n]=fn,remove:(n,fn)=>{if(hooks[n]===fn)delete hooks[n]}},Lang:{translate:()=> 'Continue'},Storage:{get:(k,d)=>k==='content_rows_continue_watch'?true:d},Favorite:{check:()=>({history:true}),get:()=>[other,card],continues:t=>t==='movie'?[card]:[]},Timeline:{watched:(c,detail)=>detail?{percent:94,time:5640,duration:6000}:94},Account:{Permit:{sync:false}},Activity:{all:()=>[{component:'main',source:'tmdb',activity:{component:{items:[{data:{row_name:'continue_watch',results:[other]}}]}}}]}};
 Object.assign(L,state);win.Lampa=L;new Function('window','document',src('diagnostics.js'))(win,{body:{classList:{contains:()=>true}}});const act=n=>actions.find(x=>x.param.name==='diagnostics_'+n).onChange();return {act,card,L,hooks,time,out,fire:()=>hooks.full?.({type:'complite',data:{movie:card}})};
}
test('one selected card after reload: actual component entry, clock vs membership and mounted row; no private data exported',()=>{
 const local={},a=probe(local);assert.equal(a.hooks.full,undefined);a.act('continue_card');assert.equal(Object.keys(local).length,1);const b=probe(local);assert.ok(b.hooks.full);b.fire();assert.equal(b.hooks.full,undefined);assert.equal(Object.keys(local).length,0);b.act('copy');const r=b.out[0].result;
 assert.equal(r.favorite_history,true);assert.equal(r.progress.percent,94);assert.equal(r.progress.remaining_min,6);assert.deepEqual(r.native_continue,{main_tv:false,movies:true,anime:false});assert.equal(r.retained_main.row_found,true);assert.ok(r.findings.includes('native_main_requests_tv_not_movies'));assert.doesNotMatch(JSON.stringify(r),/private-/);
});
test('probe cancellation, expiry and unavailable APIs never misreport a private card',()=>{
 const db={},f=probe(db);f.act('continue_card');f.act('continue_card');assert.equal(f.hooks.full,undefined);f.act('continue_card');f.time.at(-1)();assert.equal(f.hooks.full,undefined);
 const g=probe({}, {Favorite:undefined,Timeline:undefined});g.act('continue_card');g.fire();g.act('copy');assert.equal(g.out[0].result.favorite_history,null);assert.equal(g.out[0].result.native_continue.main_tv,null);
});
function inputs(){
 const s=src('lampa-tv-os-glass.js'),start=s.indexOf('    function attachDesktopPlayerInput('),end=s.indexOf('    function restorePlayerLayout()',start);
 const attach=new Function(s.slice(start,end)+';return attachDesktopPlayerInput')();let events={},pointer={},frame,paused=false,count=0,controller='player',visible=false,shows=0,live=true,desktop=true;
 const win={navigator:{userAgent:'Windows NT'},matchMedia:()=>({matches:true}),addEventListener:(k,fn)=>events[k]=fn,removeEventListener:k=>delete events[k],requestAnimationFrame:cb=>{frame=cb;return 1},cancelAnimationFrame:()=>frame=null};
 const doc={documentElement:{},body:{contains:()=>true,classList:{contains:()=>false}},activeElement:null},panel={classList:{contains:()=>visible}},root={classList:panel.classList,querySelector:()=>panel,contains:n=>n===panel,getBoundingClientRect:()=>({left:0,top:0,right:800,bottom:600}),addEventListener:(n,fn)=>pointer[n]=fn,removeEventListener:n=>delete pointer[n]};
 const L={PlayerPanel:{mousemove:()=>{visible=true;shows++},toggle:()=>{visible=true;shows++;controller='player_panel'}},PlayerVideo:{playpause:()=>{paused=!paused;count++}},Platform:{tv:()=>false,screen:()=>false},Controller:{enabled:()=>({name:controller}),toggle:n=>controller=n}};
 let release=attach(root,L,win,doc,()=>live);
 function key(key,extra={}){let ev={key,code:key===' '?'Space':key,preventDefault(){this.defaultPrevented=true},stopImmediatePropagation(){this.stopped=true},...extra};events.keydown(ev);return ev}
 return {events,pointer,key,doc,release,flush:()=>frame?.(),ctl:n=>controller=n,hide:()=>visible=false,showNative:()=>visible=true,current:()=>controller,state:()=>({count,paused,visible,shows})};
}
test('Space toggles once per physical press including while HUD is focused; fields, modifiers and menus keep their keys',()=>{
 const f=inputs();assert.ok(f.key(' ').stopped);f.key(' ',{repeat:true});f.key(' ');assert.equal(f.state().count,1);f.events.keyup({code:'Space'});f.ctl('player_rewind');assert.ok(f.key(' ').stopped);assert.equal(f.state().paused,false);f.events.keyup({code:'Space'});
 for(const props of [{shiftKey:true},{isComposing:true},{target:{isContentEditable:true}}])assert.ok(!f.key(' ',props).stopped);f.ctl('select');assert.ok(!f.key(' ').stopped);assert.equal(f.state().count,2);f.release();assert.equal(f.events.keydown,undefined);
});
test('hidden desktop HUD recovers physical input; normal native arrows are not applied twice and leaving cancels recovery',()=>{
 const f=inputs();f.events.mousemove({target:{},clientX:10,clientY:20});assert.equal(f.state().shows,0);f.events.mousemove({target:f.doc.documentElement,clientX:-1,clientY:20});assert.equal(f.state().shows,0);f.events.mousemove({target:f.doc.documentElement,clientX:10,clientY:20});assert.equal(f.state().shows,1);f.hide();assert.ok(!f.key('ArrowDown').stopped);f.flush();assert.equal(f.current(),'player_panel');assert.equal(f.state().shows,2);
 f.ctl('player');f.hide();f.key('ArrowUp');f.showNative();f.flush();assert.equal(f.state().shows,2);f.hide();f.key('ArrowUp');f.ctl('modal');f.flush();assert.equal(f.state().visible,false);
});

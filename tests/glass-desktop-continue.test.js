const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
function probe(opts={}){
 const actions=[],out=[],calls=[],legacy='lampautils_continue_probe_until_v1',local=opts.local||{},card={id:'private-id-77',original_title:'private-title',source:'unknown-private'},other={id:'private-second'};
 const main={component:'main',source:'tmdb',activity:{component:{items:[{data:{row_name:'continue_watch',results:[other]}}]}}};
 let active=opts.active||main, tasks=0;
 const L={Manifest:{app_version:'3.5.3'},SettingsApi:{addComponent(){},addParam:p=>actions.push(p)},Noty:{show(){}},Listener:{follow:(n,fn)=>calls.push('follow:'+n)},Lang:{translate:()=> 'Continue'},Storage:{get:(k,d)=>k==='content_rows_continue_watch'?true:d},
   Favorite:{check:()=>{calls.push('check');return {history:true}},get:()=>{calls.push('history');return [other,card]},continues:t=>{calls.push('list:'+t);return t==='movie'?[card]:[]}},Timeline:{watched:(c,detail)=>{calls.push('timeline');return detail?{percent:94,time:5640,duration:6000}:94}},
   Account:{Permit:{sync:false}},Activity:{active:()=>active,all:()=>[main]}};
 const win={Lampa:L,localStorage:{getItem:k=>local[k],removeItem:k=>delete local[k],setItem:(k,v)=>local[k]=v},navigator:{clipboard:{writeText:s=>{out.push(JSON.parse(s));return {then:ok=>ok()};}}},setTimeout:()=>1,clearTimeout(){}};
 const doc={body:{classList:{contains:()=>true}}};
 let code=src('diagnostics.js');if(opts.task)code=code.replace(/    run: function \(ctx\) \{[\s\S]*?\n    \}\n  \};/,'    run: testRun\n  };');
 new Function('window','document','testRun',code)(win,doc,()=>{tasks++;return opts.task()});
 const act=n=>actions.find(x=>x.param.name==='diagnostics_'+n).onChange();
 return {act,card,L,calls,out,local,legacy,main,active:p=>active=p,tasks:()=>tasks};
}
test('one Collect action keeps the regular TASK and explicit open-card facts together for export',()=>{
 const f=probe();f.active({component:'full',card:f.card});assert.deepEqual(f.calls,[]);f.act('capture');const calls=f.calls.slice();f.act('copy');f.act('copy');assert.deepEqual(f.calls,calls);
 const r=f.out[0],s=r.context.continue_watch;assert.equal(r.test,'continue-watch-2');assert.equal(r.result.protocol,1);assert.ok(!('items' in r.result));assert.equal(s.status,'captured');assert.equal(s.result.favorite_history,true);assert.equal(s.result.progress.percent,94);assert.equal(s.result.progress.remaining_min,6);assert.deepEqual(s.result.native_continue,{main_tv:false,movies:true,anime:false});assert.equal(s.result.retained_main.row_found,true);assert.ok(s.result.findings.includes('native_main_requests_tv_not_movies'));assert.doesNotMatch(JSON.stringify(r),/private-/);assert.deepEqual(f.local,{});assert.deepEqual(f.out[1],r);
});
test('Collect with no open full card never reads history or chooses a previous subject, even after upgrading',()=>{
 const f=probe({local:{lampautils_continue_probe_until_v1:String(Date.now()+590000)}});assert.deepEqual(f.calls,[]);assert.equal(Object.keys(f.local).length,1); // Old expiry is inert: no storage writes or listener.
 for(const page of [f.main,{component:'settings',card:f.card},{component:'full',card:{}},null]){f.active(page);f.act('capture');f.act('copy');assert.equal(f.out.at(-1).status,'ok');assert.match(f.out.at(-1).context.continue_watch.status,/^(no_open_card|card_unavailable)$/);}
 assert.deepEqual(f.calls,[]);f.active({component:'full',card:f.card});f.act('capture');f.active(f.main);f.act('capture');f.act('copy');assert.equal(f.out.at(-1).context.continue_watch.status,'no_open_card');
});
test('card context is fixed at Collect; async TASK failure or unavailable source does not erase the other section',()=>{
 let fail;const f=probe({task:()=>({then:(ok,bad)=>{fail=bad;}})});f.L.Favorite=undefined;f.L.Timeline=undefined;f.active({component:'full',card:f.card});f.act('capture');f.active(f.main);f.act('capture');assert.equal(f.tasks(),1);fail(new Error('private-error'));f.act('copy');
 const r=f.out[0];assert.equal(r.status,'error');assert.equal(r.context.continue_watch.status,'captured');assert.equal(r.context.continue_watch.result.favorite_history,null);assert.equal(r.context.continue_watch.result.native_continue.main_tv,null);assert.doesNotMatch(JSON.stringify(r),/private-/);
});
test('same-number series cannot supply movie history details or rendered-row membership',()=>{
 const f=probe(),series={id:f.card.id,first_air_date:'2020-04-04',original_name:'private-other-title'};f.L.Favorite.get=()=>[series];f.L.Favorite.continues=t=>t==='tv'?[series]:[];f.main.activity.component.items[0].data.results=[series];f.active({component:'full',card:f.card});f.act('capture');f.act('copy');const s=f.out[0].context.continue_watch.result;
 assert.equal(s.history_record,null);assert.equal(s.retained_main.target_in_rendered_row,false);assert.equal(s.native_continue.main_tv,false);assert.ok(s.findings.includes('history_id_type_mismatch'));assert.doesNotMatch(JSON.stringify(f.out[0]),/private-/);
});
test('single Collect distinguishes the Glass mixed row from native TV-only membership without leaking the source card',()=>{
 const f=probe();f.active({component:'full',card:f.card});f.main.activity.component.items[0].data={row_name:'continue_watch',glass_continue_mixed:true,results:[{...f.card,source:'other-source'}]};f.act('capture');f.act('copy');let r=f.out.at(-1).context.continue_watch.result;assert.equal(r.retained_main.target_in_rendered_row,false);assert.equal(r.retained_main.glass_mixed_row,true);assert.ok(r.findings.includes('absent_from_rendered_glass_mixed_home'));
 f.main.activity.component.items[0].data.results=[f.card];f.act('capture');f.act('copy');r=f.out.at(-1).context.continue_watch.result;assert.equal(r.native_continue.main_tv,false);assert.ok(r.findings.includes('included_in_glass_mixed_home'));assert.ok(!r.findings.includes('native_main_requests_tv_not_movies'));assert.doesNotMatch(JSON.stringify(r),/private-/);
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

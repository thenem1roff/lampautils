const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'shorts.js'),'utf8');
function fixture(existing){
 let calls=[],classes=new Set(),subs=[],timers=new Set(),writes=[];
 const listener={follow:(n,f)=>subs.push([n,f]),remove:(n,f)=>{subs=subs.filter(s=>s[0]!==n||s[1]!==f)}};
 const body={classList:{add:k=>classes.add(k),remove:k=>classes.delete(k)}};
 const doc={body,querySelector:()=>null,querySelectorAll:()=>[]};
 const Storage={get:(n,d)=>d,field:n=>'old_'+n,set:(n,v)=>writes.push(n)};
 const ContentRows={call:(a,b,c)=>{calls.push(a);return c},attach:(a,v)=>v(a,['next'])};
 const win={setTimeout:f=>{timers.add(f);return f},clearTimeout:f=>timers.delete(f)};
 if(existing!==undefined)win.plugin_shots_ready=existing;
 const L={Listener:listener,Storage,ContentRows,Activity:{push:a=>calls.push(a.component),replace:a=>calls.push(a.component)},Lang:{translate:k=>k}};
 const plugin=vm.runInNewContext(src+'\ncreateTVOSShorts({win,doc,Lampa:L,active:()=>null})',{win,doc,L});
 return {plugin,L,win,Storage,ContentRows,calls,classes,timers,writes,sub:()=>subs.length};
}
test('before CUB Shots initialization, no hooks, observers, status polling or storage overrides',()=>{
 for(const prior of [undefined,false]){
  const h=fixture(prior),get=h.Storage.get,field=h.Storage.field,call=h.ContentRows.call,attach=h.ContentRows.attach;
  h.plugin.start();h.plugin.start();
  assert.equal(h.win.plugin_shots_ready,true);assert.ok(h.classes.has('tvd-no-shots'));
  assert.equal(h.Storage.get,get);assert.equal(h.Storage.field,field);assert.equal(h.ContentRows.call,call);assert.equal(h.ContentRows.attach,attach);
  assert.equal(h.sub(),0);assert.equal(h.timers.size,0);assert.deepEqual(h.writes,[]);
  h.plugin.destroy();assert.equal(h.win.plugin_shots_ready,prior);assert.equal(h.classes.has('tvd-no-shots'),false);
 }
});
test('late native Shots attachment filters exact rows and settings and restores shared APIs on disable',()=>{
 const h=fixture(true),get=h.Storage.get,field=h.Storage.field,call=h.ContentRows.call,attach=h.ContentRows.attach;
 h.plugin.start();assert.equal(h.Storage.field('shots_in_card'),false);assert.equal(h.Storage.get('content_rows_shots_main','yes'),false);
 assert.equal(h.Storage.field('history'),'old_history');assert.equal(h.Storage.get('favorite','original'),'original');
 h.L.Activity.push({component:'shots_list'});h.L.Activity.replace({component:'shots_card'});
 h.L.Activity.push({component:'full'});assert.deepEqual(h.calls,['full']);
 const ordinary={title:'Shots',type:'movie'},other={row_name:'continue_watching'},bad={row_name:'shots_main'},rows=[ordinary,bad,other];
 h.ContentRows.call('main',{},rows);assert.deepEqual(rows,[ordinary,other]);
 h.ContentRows.call('category',{},rows);let seen;h.ContentRows.attach([ordinary,bad,other],(r,a)=>{seen=r});assert.equal(seen.length,2);assert.equal(seen[0],ordinary);assert.equal(seen[1],other);
 h.plugin.destroy();assert.equal(h.ContentRows.call,call);assert.equal(h.ContentRows.attach,attach);assert.equal(h.Storage.get,get);assert.equal(h.Storage.field,field);
 assert.equal(h.win.plugin_shots_ready,true);assert.equal(h.sub(),0);assert.equal(h.timers.size,0);assert.deepEqual(h.writes,[]);
});

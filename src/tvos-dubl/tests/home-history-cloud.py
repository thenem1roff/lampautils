"""Synthetic account permits and intercepted native watchHistory response.
Actual Main/WatchHistory components, no real login, no real account traffic."""
from native import *
import native
# Delay actual first native Main build, reproducing cold asynchronous catalogue.
native.fx=native.fx.replace("later(ok,rows());return (ok,no)=>no();","let parts=rows().map(v=>L.ContentRows.named(v.row_name,v.title,done=>done(v)));L.ContentRows.call('main',o,parts);setTimeout(()=>L.Api.partNext(parts,8,ok,()=>ok([])),900);return (ok,no)=>L.Api.partNext(parts,8,ok,no);")
def test(p):
 e=p.evaluate;w=p.wait_for_timeout;errors=[]
 p.on('pageerror',lambda err:errors.append(str(err)))
 e("""()=>{window.hhPage=()=>Lampa.Activity.active();window.hhMain=()=>hhPage().activity.component;
 window.hh=()=>hhMain().items.find(l=>l.data.row_name==='tvd_history');
 window.ids=()=>hh()?hh().data.results.map(x=>x.id):[];
 window.req=[];window.wantProfile=1001;
 window.lampa_settings.account_use=true;window.lampa_settings.account_sync=true;
 Lampa.Storage.set('account_use','true');
 Lampa.Storage.set('account',{id:111,token:'synthetic-fixture-not-a-real-token',profile:{id:1001,name:'Test'}});
 window.responseMode='ok';window.delay=280;
 Lampa.Account.Api.watchHistory=(o,yes,no)=>{const a=Lampa.Account.Permit.profile.id,mode=responseMode;req.push([a,o.page,o.group]);setTimeout(()=>{if(mode==='forbidden')no({decode_code:403});else if(mode==='empty')yes({results:[],page:1,total_pages:0});else yes({results:Array.from({length:20},(_,i)=>({...__qaCard(i,a===1001?7:9),watch_history:{id:600+i,watched_at:'2027-01-01',views:1}})),page:1,total_pages:3});},delay);};
 window.rebuild=()=>Lampa.Activity.replace({component:'main',page:1,source:'cub',url:''});
 }""")
 assert e("()=>Lampa.Favorite.historyActivity().component==='watch_history'")
 w(1700) # settle native account setup before testing hot plugin enable
 weak=os.getenv('HISTORY_WEAK')=='1'
 if weak:e("()=>{Lampa.Storage.set('appletv_agnative_duplicate_performance_profile','weak');Lampa.Storage.set('appletv_agnative_duplicate_home_card_limit','16')}")
 e("()=>req.length=0")
 p.add_script_tag(path=str(R/'lampa-tv-os-glass-duplicate.js'))
 try: p.wait_for_function("!!hh()&&ids().length==="+str(16 if weak else 20),timeout=6500)
 except Exception:
  print('initial diagnostic',e("()=>({req,route:hhPage().component,source:hhPage().source,controller:Lampa.Controller.enabled().name,settings:[Lampa.Storage.get('account_use'),Lampa.Storage.get('appletv_agnative_duplicate_performance_profile'),Lampa.Storage.get('appletv_agnative_duplicate_home_card_limit')],rows:hhMain().items.map(i=>[i.data.row_name,i.data.results.length]),built:hhMain().__tvdHomeLimitBuilt106,histState:hhMain().__tvdHistory106,body:document.body.className,historyActivity:Lampa.Favorite.historyActivity()})"),errors,flush=True)
  raise
 assert e("()=>req.length===1"),e("req")
 assert e("()=>ids()[0]===777000");w(1700);p.wait_for_function("!!hh()")
 # An asynchronously registered native Continue row may appear after the
 # cloud history. Reposition existing History Line, not its cards or data.
 e("""()=>{window.firstHistoryLine=hh();window.firstHistoryCard=hh().items[0];window.priorRequests=req.length;
 Lampa.ContentRows.add({name:'continue_watch',title:'Продолжить просмотр',index:4,screen:['main'],call:()=>done=>done({results:[__qaCard(5,7)],title:'Продолжить просмотр'})});}""")
 p.wait_for_function("(()=>{let a=hhMain().items,i=a.findIndex(l=>l.data.row_name==='continue_watch');return i>=0&&a[i+1]===hh()})()",timeout=9000)
 print('late identities',e("()=>[hh()===firstHistoryLine,hh().items[0]===firstHistoryCard,req.length,priorRequests,hhMain().items.map(i=>i.data.row_name)]"),flush=True);assert e("()=>hh()===firstHistoryLine&&hh().items[0]===firstHistoryCard&&req.length===priorRequests")
 e("()=>{req.length=0;rebuild()}");p.wait_for_function("hhMain().items.length>0&&!!hh()",timeout=12000)
 assert e("()=>req.length===1&&req[0][1]===1&&req[0][2]==='card'")
 # A slow prior-profile callback may finish after account switching.
 e("()=>{delay=2200;req.length=0;rebuild()}");p.wait_for_function("req.length===1")
 e("""()=>{Lampa.Storage.set('account',{id:111,token:'synthetic-fixture-not-a-real-token',profile:{id:1002,name:'Test B'}});
 delay=80;rebuild();}""")
 p.wait_for_function("!!hh()&&ids()[0]===779000",timeout=12000);w(2600)
 assert e("()=>ids()[0]===779000&&req.some(r=>r[0]===1001)&&req.some(r=>r[0]===1002)")
 # More route on cloud data is the genuine watch_history component.
 e("""()=>{let m=hhMain(),l=hh();m.active=m.items.indexOf(l);l.active=l.data.results.length-1;l.emit('scroll',0);l.toggle()}""")
 p.wait_for_function("!!hh().more")
 e("()=>Lampa.Utils.trigger(hh().more.html,'hover:enter')")
 p.wait_for_function("hhPage().component==='watch_history'")
 p.wait_for_function("hhMain().items.length>=20")
 assert e("()=>hhMain().items[0].data.id===779000")
 p.keyboard.press('Escape')
 p.wait_for_function("hhPage().component==='main'",timeout=6000)
 # Explicit permission error cannot fall back to local bookmarks.
 e("()=>{responseMode='forbidden';rebuild()}")
 p.wait_for_function("hhMain().items.length>0");w(1700)
 assert e("()=>!hh()")
 e("()=>{responseMode='empty';rebuild()}")
 p.wait_for_function("hhMain().items.length>0");w(1700)
 assert e("()=>!hh()")
 # Protected personal History must not be fetched or painted, including the
 # legacy single-string preference form used by native indexOf().
 e("()=>{responseMode='ok';Lampa.Storage.set('parental_control',true);Lampa.Storage.set('parental_control_personal',['bookmarks']);req.length=0;rebuild()}")
 p.wait_for_function("hhMain().items.length>0");w(1500)
 assert e("()=>!hh()&&req.length===0")
 e("()=>{Lampa.Storage.set('parental_control_personal','bookmarks');rebuild()}")
 p.wait_for_function("hhMain().items.length>0");w(1500)
 assert e("()=>!hh()&&req.length===0")
 assert not errors,errors
 print('PASS native cloud route, cold delayed main, prior-account result ignored, real More, forbidden/empty',e("()=>Lampa.Manifest.app_version"),e("req"),flush=True)
run(test)

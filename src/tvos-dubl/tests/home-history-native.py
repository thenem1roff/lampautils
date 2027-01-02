"""Actual native Favorite, Main Line/Card, History menu/More and Full/Back.
Offline synthetic cards only; the native list fixture supplies catalogue pages."""
from native import *
import native
# Exercise the real ContentRows part loader, even though catalogue responses
# in the shared fixture are synthetic. Favorite/History/Full remain native.
native.fx=native.fx.replace("later(ok,rows());return (ok,no)=>no();","let parts=rows().map(v=>L.ContentRows.named(v.row_name,v.title,done=>done(v)));L.ContentRows.call('main',o,parts);L.Api.partNext(parts,8,ok,()=>ok([]));return (ok,no)=>L.Api.partNext(parts,8,ok,no);")
native.fx=native.fx.replace("let a=o.card||fromId(o.id);","let a=fromId(o.id||(o.card&&o.card.id));")
PREF='appletv_agnative_duplicate_'
own='tvd_history'
def test(p):
 e=p.evaluate;w=p.wait_for_timeout;errors=[]
 p.on('pageerror',lambda err:errors.append(str(err)))
 e("""()=>{Lampa.Storage.set('appletv_agnative_duplicate_performance_profile','weak');Lampa.Storage.set('appletv_agnative_duplicate_home_card_limit','16');
 window.hhPage=()=>Lampa.Activity.active();window.hhMain=()=>hhPage().activity.component;
 window.hh=()=>hhMain().items.find(l=>l.data.row_name==='tvd_history');
 window.ids=()=>hh()?hh().data.results.map(x=>x.id):[];
 window.actual=()=>Lampa.Favorite.get({type:'history'}).map(x=>x.id);
 window.add=(n)=>Lampa.Favorite.add('history',__qaCard(n,8));
 window.goHistory=()=>Lampa.Controller.toggle('menu');
 window.mainLines=()=>hhMain().items.map(i=>i.data.row_name);
 }""")
 p.add_script_tag(path=str(R/'lampa-tv-os-glass-duplicate.js'))
 p.wait_for_selector('.tvd-home-shelf');w(350)
 assert e("()=>ids().length===0")
 # First history item appears on an already mounted Main without recreation.
 e("()=>{window.first=hhMain().items[0];add(0)}");p.wait_for_function("ids().length===1")
 assert e("()=>hhMain().items[0]===first&&hh().data.title===Lampa.Lang.translate('menu_history')")
 assert e("()=>JSON.stringify(ids())===JSON.stringify(actual())")
 # Add genuine native browsing history in its native order. Include TV in
 # both Continue and History (no cross-row dedupe).
 e("()=>{for(let i=1;i<18;i++)add(i)}")
 p.wait_for_function("ids().length===16")
 assert e("()=>JSON.stringify(ids())===JSON.stringify(actual().slice(0,16))")
 print('hot row',e("()=>({lines:mainLines(),ids:ids(),actual:actual()})"),flush=True)
 # Real host rebuild invokes ContentRows.call and places the shelf exactly
 # after stock Continue when present.
 e("()=>Lampa.Activity.replace({component:'main',page:1,source:'cub',url:''})")
 p.wait_for_function("!!hh()&&ids().length===16")
 lines=e('mainLines()');print('reload lines',lines,flush=True)
 assert lines.count(own)==1 and ('continue_watch' not in lines or lines.index(own)==lines.index('continue_watch')+1),lines
 assert e("()=>JSON.stringify(ids())===JSON.stringify(actual().slice(0,16))")
 # Native Menu -> exact page and original route, then Back to same main.
 e("()=>goHistory()");w(250);p.locator('.menu__item[data-action=history]').evaluate("e=>Lampa.Utils.trigger(e,'hover:enter')");w(400);print("menu route",e("()=>[hhPage().component,hhMain().items&&hhMain().items.length]"),flush=True);p.wait_for_function("hhPage().component==='favorite'",timeout=5000)
 p.wait_for_function("hhMain().items.length>=18",timeout=6000)
 assert e("()=>JSON.stringify(hhMain().items.slice(0,18).map(i=>i.data.id))===JSON.stringify(actual().slice(0,18))")

 for _ in range(3):
  p.keyboard.press('Escape');w(330)
  if e("hhPage().component==='main'"):break
 p.wait_for_function("hhPage().component==='main'",timeout=6000)
 p.wait_for_function("!!hh()");w(250)
 # Select card #3 using the actual native row/controller. Full route and
 # history may naturally move its ID to front; Back still restores this ID.
 e("""()=>{let m=hhMain(),l=hh(),c=l.items[2];m.active=m.items.indexOf(l);l.last=c.html;l.toggle();window.want=c.data.id;Lampa.Utils.trigger(c.html,'hover:enter')}""")
 p.wait_for_function("hhPage().component==='full'")
 p.wait_for_selector('.activity--active .tvd-feature',timeout=8000)
 assert e("()=>hhPage().card.id===want")
 p.keyboard.press('Escape');p.wait_for_function("hhPage().component==='main'&&!!hh()");w(850)
 print('back',e("()=>[hh().last&&hh().last.card_data&&hh().last.card_data.id,want,ids(),actual().slice(0,16)]"),flush=True)
 assert e("()=>JSON.stringify(ids())===JSON.stringify(actual().slice(0,16))")
 assert e("()=>hh().last&&hh().last.card_data.id===want")
 # The genuine native More in the 16-card shelf opens full History,
 # including the first omitted title #17.
 e("""()=>{let l=hh();l.active=15;l.emit('scroll',0);l.toggle();window.omitted=actual()[16];}""")
 p.wait_for_function("!!(hh().more)")
 e("()=>Lampa.Utils.trigger(hh().more.html,'hover:enter')")
 p.wait_for_function("hhPage().component==='favorite'&&hhMain().items.length>=18")
 assert e("()=>hhMain().items.some(i=>i.data.id===omitted)")

 p.keyboard.press('Escape')
 p.wait_for_function("hhPage().component==='main'&&!!hh()",timeout=6000);w(300)
 # Actual source switch rebuilds the native Main and keeps the same History.
 e("()=>Lampa.Storage.set('source','tmdb')")
 e("()=>Lampa.Activity.replace({component:'main',source:'tmdb',page:1,url:''})")
 p.wait_for_function("hhPage().source==='tmdb'&&!!hh()")
 assert e("()=>JSON.stringify(ids())===JSON.stringify(actual().slice(0,16))")
 # Native clear empties the shelf, rather than displaying a blank header.
 e("()=>Lampa.Favorite.clear('history')")
 p.wait_for_function("!hh()")
 assert not e("()=>actual().length")
 assert not errors,errors
 print('PASS native local History: empty, add, 16-limit, exact order, real menu/More, Full/Back, source, clear',e("()=>Lampa.Manifest.app_version"))
run(test)

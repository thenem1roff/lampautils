"""Native top controls and Main source setting, with synthetic provider rows."""
from native import *
def test(p):
 errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
 p.evaluate("""()=>{let orig=Lampa.Api.main;Lampa.Api.main=function(o,ok,no){return orig.call(this,o,data=>{for(let r of data)for(let c of r.results){c.source=o.source;c.title=c.name?undefined:o.source.toUpperCase()+' '+c.title;if(c.name)c.name=o.source.toUpperCase()+' '+c.name}ok(data)},no)};Lampa.Api.category=Lampa.Api.main;
 let fake=Lampa.Head.addIcon('<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="2" fill="currentColor"/></svg>',()=>window.__exitCalls=(window.__exitCalls||0)+1);fake.addClass('qa-native-exit');
 window.originalHead=[...document.querySelector('.head .head__actions').children]; window.__originalClock=document.querySelector('.head__time');
 }""")
 p.add_script_tag(path=str(R/'lampa-tv-os-glass-duplicate.js'));p.wait_for_selector('.tvd-home-nav');p.wait_for_timeout(300)
 ev=p.evaluate; key=p.keyboard.press;w=p.wait_for_timeout
 def choose(q):
  p.locator(q).first.wait_for(state='visible')
  ev("q=>Lampa.Utils.trigger(document.querySelector(q),'hover:enter')",q)
  w(320)
 def f():
  return ev("""()=>{let e=document.querySelector('.head .selector.focus');return e&&[e.getAttribute('data-tvd-action'),e.className,e.getBoundingClientRect().left]}""")
 def page():
  return ev("""()=>({component:Lampa.Activity.active().component,source:Lampa.Activity.active().source,count:Lampa.Activity.all().length,controller:Lampa.Controller.enabled().name,cards:[...document.querySelectorAll('.activity--active .card')].slice(0,2).map(c=>c.card_data.source)})""")
 print('initial',page())
 assert page()['source']=='cub'
 key('ArrowUp');w(180);assert f()[0]=='main',f()
 for i in range(3):
  key('ArrowRight');w(70)
 key('ArrowDown');w(180)
 key('ArrowUp');w(180);assert f()[0]=='main',f()
 order=ev("""()=>[...document.querySelector('.tvd-head-dock').children].filter(e=>e.offsetParent!==null).map(e=>[e.className,e.getBoundingClientRect().x])""")
 print('dock',order)
 assert 'head__time' in order[-1][0] and 'open--profile' in order[-2][0] and all(x[1]<y[1] for x,y in zip(order,order[1:])),order
 choose('.tvd-home-command[data-tvd-action="settings"]');choose('.settings [data-component="more"]')
 choose('.settings [data-name="source"]')
 choose('.selectbox .selectbox-item:nth-child(1)')
 current=page();print('source selected',current)
 assert ev("Lampa.Storage.field('source')")=='tmdb' and current['controller']=='settings_component',current
 key('Escape');w(350);key('Escape');w(800)
 p.wait_for_function("Lampa.Activity.active().source==='tmdb' && [...document.querySelectorAll('.activity--active .card')].length>0",timeout=6000)
 new=page();print('applied',new)
 assert new['source']=='tmdb' and new['cards']==['tmdb','tmdb'] and current['count']==new['count'],new
 # A second source update while on a movie does not change movie identity;
 # returning to earlier catalog rebuilds it with the requested provider.
 ev("""()=>{let a=document.querySelector('.activity--active .card').card_data;Lampa.Activity.push({component:'full',method:a.name?'tv':'movie',id:a.id,source:a.source,card:a})}""")
 p.wait_for_selector('.tvd-feature');choose('.tvd-home-command[data-tvd-action="settings"]');choose('.settings [data-component="more"]');choose('.settings [data-name="source"]')
 choose('.selectbox .selectbox-item:nth-child(2)');key('Escape');w(350);key('Escape');w(350)
 assert page()['component']=='full' and page()['source']=='tmdb',page()
 ev('Lampa.Activity.backward()')
 p.wait_for_function("Lampa.Activity.active().component==='main' && Lampa.Activity.active().source==='cub' && [...document.querySelectorAll('.activity--active .card')].length>0",timeout=8000)
 assert page()['cards']==['cub','cub'],page()
 # No state is erased by the actual top button, no fake timer/re-render.
 ev("Lampa.Storage.set('qa_nav_persist','retained',true)");ev("window.__qaReloadMarker=1")
 with p.expect_navigation(wait_until='domcontentloaded',timeout=8000):
  ev("Lampa.Utils.trigger(document.querySelector('.tvd-home-command[data-tvd-action=reload]'),'hover:enter')")
 assert ev("localStorage.getItem('qa_nav_persist')")=='retained' and ev("window.__qaReloadMarker") is None
 assert not errors,errors
 print('PASS native source, dock order, header focus and full reload')
if __name__=='__main__':run(test,settings={'appletv_agnative_duplicate_perf_mode':'max'})

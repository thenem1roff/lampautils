"""Actual native Lampa catalog/menu/back entry points; synthetic providers.
Preserve More -> category_full -> Back, film details, folders and noncatalog."""
from native import *
import native
# Exercise a real finite fallback More; supported page append has its own native tests.
native.fx=native.fx.replace("url:'?sort=now_playing'","url:'qa-no-native-next'")
def verify(p):
 errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
 p.add_script_tag(path=str(R/'lampa-tv-os-glass-duplicate.js'));p.wait_for_selector('.tvd-home-shelf');p.wait_for_timeout(450)
 ev=p.evaluate;key=p.keyboard.press;w=p.wait_for_timeout
 def state():
  return ev("""()=>{let a=Lampa.Activity.active(),r=document.querySelector('.activity--active'),f=r?.querySelector('.selector.focus'),h=document.querySelector('.head .selector.focus');return {scene:a?.component,source:a?.source,title:a?.title,stack:Lampa.Activity.all().length,controller:Lampa.Controller.enabled().name,head:h?.getAttribute('data-tvd-action'),headClass:h?.className,home:!!r?.querySelector('.tvd-home-stage'),catalog:!!r?.classList.contains('tvd-catalog-skin'),nav:!!document.querySelector('.tvd-home-nav'),row:f?.closest('.items-line')?.querySelector('.items-line__title')?.innerText,id:f?.card_data?.id,more:!!f?.classList.contains('card-more'),posters:r?.querySelectorAll('.card').length,top:r?.querySelector('.tvd-home-shelf .scroll__body')?.getBoundingClientRect()?.top,nativeBack:document.querySelector('.head__backward')&&getComputedStyle(document.querySelector('.head__backward')).display}}""")
 def choose(q):
  p.locator(q).first.wait_for(state='visible',timeout=8000)
  ev("q=>Lampa.Utils.trigger(document.querySelector(q),'hover:enter')",q);w(550)
 def keywait(k,ms=380):key(k);w(ms)
 def backhead(expected=None):
  prev=state();keywait('Escape');new=state();print('back-to-head',prev,new,flush=True)
  assert new['controller']=='head' and prev['scene']==new['scene'] and prev['stack']==new['stack'],new
  if expected:assert new['head']==expected,new
  if prev['top'] is not None:assert abs(prev['top']-new['top'])<=2,(prev,new)
  keywait('ArrowDown');after=state();print('down-return',after,flush=True)
  assert after['scene']==prev['scene'] and after['stack']==prev['stack'],after
  if prev['row']:assert after['row']==prev['row'],(prev,after)
  return after
 # Real root feed scroll, Back immediately (not repeated Up) and native row restoration.
 keywait('ArrowDown',650);keywait('ArrowDown',650)
 assert state()['row']!='Новинки',state();backhead('main')
 # Actual upper shortcut delegates to native left menu route.
 choose('.tvd-home-tab[data-tvd-action="movie"]')
 p.wait_for_selector('.activity--active .tvd-home-stage',timeout=10000)
 s=state();print('category',s,flush=True);assert s['scene']=='category' and s['home'] and s['nav'],s
 keywait('ArrowDown',650);backhead('movie')
 # Movie Enter must still open the native detail and Back the same category.
 ev("""()=>{let a=document.querySelector('.activity--active .card.focus')||document.querySelector('.activity--active .card');Lampa.Utils.trigger(a,'hover:enter')}""")
 p.wait_for_selector('.activity--active .tvd-feature',timeout=8000);assert state()['scene']=='full'
 ev('Lampa.Activity.backward()');w(700);assert state()['scene']=='category' and state()['home'],state()
 # More's genuine grid keeps native Back instead of intercepting it.
 for i in range(25):
  if state()['more']:break
  keywait('ArrowRight',160)
 assert state()['more'],state();keywait('Enter',700)
 p.wait_for_selector('.activity--active .tvd-home-grid',timeout=8000)
 g=state();print('more-grid',g,flush=True);assert g['scene']=='category_full' and g['home'] and g['nav'],g
 keywait('Escape',800);s=state();print('more-back',s,flush=True)
 assert s['scene']=='category' and s['more'],s
 # Native bookmarks include categories and ordinary cards. Keep both.
 ev("""()=>{for(let n=0;n<6;n++){Lampa.Favorite.add('book',__qaCard(n),false);Lampa.Favorite.add('history',__qaCard(n),false)}}""")
 ev("Lampa.Controller.toggle('menu')");w(280);choose('.wrap__left .menu__item[data-action="favorite"]')
 p.wait_for_selector('.activity--active.tvd-catalog-skin',timeout=8000)
 s=state();print('bookmarks',s,flush=True);assert s['scene']=='bookmarks' and s['catalog'] and s['nav'] and not s['home'] and s['posters']>=1,s
 backhead()
 # Native history uses the same horizontal presentation when its rows are pure media.
 ev("Lampa.Controller.toggle('menu')");w(280);choose('.wrap__left .menu__item[data-action="history"]')
 p.wait_for_selector('.activity--active .tvd-home-grid,.activity--active.tvd-catalog-skin',timeout=8000)
 s=state();print('history',s,flush=True);assert s['scene'] in ('favorite','watch_history') and (s['home'] or s['catalog']),s
 backhead()
 # Preserve native specialized screens outside catalog shell.
 ev("Lampa.Activity.push({component:'mytorrents',title:'Торренты'})");w(500)
 s=state();print('specialized',s,flush=True);assert s['scene']=='mytorrents' and not s['catalog'] and not s['home'] and not s['nav'],s
 ev('Lampa.Activity.backward()');w(600);assert state()['catalog'] or state()['home'],state()
 assert not errors,errors
 print('PASS native catalog shell, Back-to-head, More/Full and specialized route',flush=True)
if __name__=='__main__':run(verify,settings={'appletv_agnative_duplicate_perf_mode':'max'})

"""Eligible left menu screens, nested favorite folders, native route names."""
from native import *
import os,native
native.fx=native.fx.replace("navigation_type:'head'","navigation_type:'mouse'")
def verify(p):
 errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
 p.add_script_tag(path=str(R/'lampa-tv-os-glass-duplicate.js'));p.wait_for_selector('.tvd-home-shelf');p.wait_for_timeout(300)
 ev=p.evaluate;w=p.wait_for_timeout
 def state():
  return ev("""()=>{let a=Lampa.Activity.active(),r=document.querySelector('.activity--active'),h=document.querySelector('.head .tvd-home-nav'),d=document.querySelector('.head .tvd-head-dock'),t=document.querySelector('.head .head__title'),box=e=>e&&e.offsetParent!==null&&[e.getBoundingClientRect().left,e.getBoundingClientRect().right];return {scene:a?.component,type:a?.type,source:a?.source,title:a?.title,stack:Lampa.Activity.all().length,controller:Lampa.Controller.enabled().name,catalog:!!r?.classList.contains('tvd-catalog-skin'),home:!!r?.querySelector('.tvd-home-stage'),count:r?.querySelectorAll('.card').length,header:box(h),dock:box(d),label:box(t)}}""")
 def geom(s):
  if s['header'] and s['dock']:assert s['header'][1]<=s['dock'][0]+1,s
  if s['label'] and s['header']:assert s['label'][1]<=s['header'][0]+1,s
 def choose(q):
  p.locator(q).first.wait_for(state='visible',timeout=8000)
  ev("q=>Lampa.Utils.trigger(document.querySelector(q),'hover:enter')",q);w(550)
 def menu(k):
  ev("Lampa.Controller.toggle('menu')");w(280);choose('.wrap__left .menu__item[data-action="'+k+'"]')
 def fold():
  ev('Lampa.Activity.backward()');w(650)
 ev("""()=>{for(let n=0;n<10;n++){Lampa.Favorite.add('book',__qaCard(n),false);Lampa.Favorite.add('history',__qaCard(n),false)}; Lampa.Api.relise=Lampa.Api.list;}""")
 menu('favorite');s=state();print('root favorite',s,flush=True);assert s['scene']=='bookmarks' and s['catalog'],s;geom(s)
 # A nested folder (not selected from the menu) keeps native Back.
 ev("""()=>Lampa.Activity.push({component:'favorite',type:'book',page:1,title:'Папка',source:'cub'})""");w(550)
 s=state();print('nested folder',s,flush=True);assert s['scene']=='favorite' and s['home'],s;geom(s)
 p.keyboard.press('Escape');w(550);assert state()['scene']=='bookmarks',state()
 # Native click on back-arrow remains a direct mouse Back, not keyboard focus.
 p.mouse.move(22,28);w(170);p.locator('.head__backward').click();w(600);assert state()['scene']=='main',state()
 # Confirm named native root routes still appear in the common shell, while
 # any native empty/account error remains its own component.
 for action,name in [('relise','relise'),('subscribes','subscribes'),('timetable','timetable'),('myperson','myperson'),('feed','feed')]:
  if not p.locator('.wrap__left .menu__item[data-action="'+action+'"]').count():continue
  if ev("k=>document.querySelector('.wrap__left .menu__item[data-action=\"'+k+'\"]').classList.contains('hide')",action):continue
  menu(action);s=state();print(action,s,flush=True);assert s['scene']==name and (s['catalog'] or s['home']),s
  if name=='relise' and s['count']:assert s['home'],s
  geom(s);fold()
 assert not errors,errors
 print('PASS native root menus and geometry',p.viewport_size,flush=True)
if __name__=='__main__':run(verify,viewport=(int(os.getenv('W','800')),int(os.getenv('H','600'))),settings={'appletv_agnative_duplicate_perf_mode':'max'})

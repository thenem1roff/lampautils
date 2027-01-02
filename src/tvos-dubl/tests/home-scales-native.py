"""Actual native settings selectors, header geometry and poster rows at 7 scales."""
from native import *
import native
VIEW=tuple(map(int,os.environ.get('SCALES_VIEW','1280x720').split('x')))
native.fx+="\nlocalStorage.setItem('navigation_type','remote');localStorage.setItem('tvos_clean_material','flat');"
root='appletv_agnative_duplicate_scale_';hkey=root+'header';ckey=root+'home_cards'
def test(p):
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 def js(s,arg=None):return p.evaluate(s,arg)
 def trigger(s):p.locator(s).first.evaluate("e=>$(e).trigger('hover:enter')")
 p.add_script_tag(path=str(R/'lampa-tv-os-glass-duplicate.js'));p.wait_for_selector('.activity--active .tvd-home-shelf');p.wait_for_timeout(300)
 def geometry():
  return js("""()=>{let q=s=>document.querySelector(s),b=e=>{if(!e)return null;let x=e.getBoundingClientRect();return [x.left,x.top,x.right,x.bottom,x.width,x.height].map(n=>Math.round(n*100)/100)},page=Lampa.Activity.active(),main=page.activity.component,row=main.items&&main.items[main.active],f=(row&&row.last)||q('.activity--active .card.focus');return {ctrl:Lampa.Controller.enabled().name,id:f?.card_data?.id,row:main.active,card:b(q('.activity--active .tvd-home-shelf .card')),poster:b(q('.activity--active .tvd-home-shelf .card .card__view')),nav:b(q('.tvd-home-nav')),dock:b(q('.tvd-head-dock')),rail:b(q('.activity--active .tvd-home-shelf')),line:b(row?.html),hero:b(q('.activity--active .tvd-home-info')),focus:b(f),size:[innerWidth,innerHeight],settings:Lampa.Storage.value('appletv_agnative_duplicate_scale_header','100'),css:!!q('#tvd-home-scales')}}""")
 def open_settings():
  js("()=>Lampa.Controller.toggle('settings')");p.wait_for_selector('.settings--open .settings-folder[data-component="agnative"]',state='attached')
  trigger('.settings-folder[data-component="agnative"]')
  trigger('.settings__body [data-name=agnative_open_appearance]')
 def change(k,val):
  trigger('.settings--open [data-name="'+k+'"]');p.wait_for_selector('.selectbox--open .selectbox-item',timeout=4000)
  p.locator('.selectbox--open .selectbox-item').filter(has_text=str(val)+'%').first.evaluate("e=>$(e).trigger('hover:enter')",timeout=4000)
  p.wait_for_function("([k,v])=>String(Lampa.Storage.get(k,''))===v",arg=[k,str(val)]);p.wait_for_timeout(160)
 def leave():
  for _ in range(3):
   if not js("document.body.classList.contains('settings--open')"):break
   p.keyboard.press('Escape');p.wait_for_timeout(220)
  p.wait_for_function("!document.body.classList.contains('settings--open')")
 def check_visible(g):
  n,d=g['nav'],g['dock'];assert n and d and n[0]>=-.5 and n[2]<=d[0]+1 and d[2]<=g['size'][0]+1,(n,d)
 def go_row():
  js("()=>Lampa.Controller.toggle('content')");p.keyboard.press('ArrowDown');p.wait_for_timeout(300)
  for _ in range(5):p.keyboard.press('ArrowRight');p.wait_for_timeout(85)
  p.wait_for_timeout(300)
 go_row();base=geometry();print('base',base,flush=True)
 assert not base['css'] and base['row']>=1 and base['id'],base
 for val in (80,90,110,120,130,140,100):
  before=geometry();open_settings();change(hkey,val);mid=geometry();assert abs(mid['card'][4]-before['card'][4])<1,(val,before,mid);change(ckey,val);leave();p.wait_for_timeout(350)
  g=geometry();print('scaled',val,g,flush=True)
  check_visible(g);f=val/100
  assert abs(g['card'][4]-base['card'][4]*f)<1,(val,g)
  assert abs(g['card'][5]-base['card'][5]*f)<1,(val,g)
  assert abs(g['rail'][5]-(7+37.8*f)*g['size'][1]/100)<1,(val,g)
  assert not(g['hero'] and g['hero'][3]>g['rail'][1]+1),(val,g)
  if VIEW==(1280,720):assert abs(g['nav'][4]-base['nav'][4]*f)<max(6,base['nav'][4]*f*.04),(val,g)
  assert g['row']==before['row'] and g['id']==before['id'],(val,before,g)
  assert g['focus'] and max(0,min(g['focus'][2],g['size'][0])-max(g['focus'][0],0))>g['focus'][4]*.5,(val,g)
  if val==100:assert not g['css'] and g['card'][4:]==base['card'][4:] and g['nav'][4:]==base['nav'][4:],(val,g,base)
 # The animated view still lifts/scales, not its hitbox, after 140%.
 open_settings();change(ckey,140);leave();js("Lampa.Controller.toggle('content')");p.keyboard.press('ArrowRight');p.wait_for_timeout(380)
 z=js("""()=>{let a=document.querySelector('.activity--active .tvd-home-shelf .card.focus>.card__view'),c=a&&getComputedStyle(a);return c?[new DOMMatrix(c.transform).a,c.animationName]:null}""")
 assert z and abs(z[0]-1.10)<.01,(z,geometry())
 # Enter native Full and Back must return the actual row and poster.
 old=geometry();p.keyboard.press('Enter');p.wait_for_function("Lampa.Activity.active().component==='full'");p.keyboard.press('Escape');p.wait_for_function("Lampa.Activity.active().component==='main'");p.wait_for_timeout(450)
 new=geometry();assert new['id']==old['id'] and new['row']==old['row'],(old,new)
 assert not errors,errors
 print('PASS native 7 scale settings, focus/artwork/row/Back',VIEW,js('Lampa.Manifest.app_version'),flush=True)
run(test,viewport=VIEW)

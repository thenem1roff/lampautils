"""Actual Lampa setting controls for poster progress and horizontal mouse drag.
Local native fixture, no real account, no network or viewing data outside rig."""
from native import *
import native
native.fx=native.fx.replace("url:'?sort=now_playing'","url:'qa-no-native-next'")+"\nlocalStorage.setItem('navigation_type','mouse');\nlocalStorage.setItem('card_episodes','true');"
prog='appletv_agnative_duplicate_home_poster_progress';drag='appletv_agnative_duplicate_home_mouse_drag'
def test(p):
 errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
 p.evaluate("""()=>{let m=__qaCard(0),t=Lampa.Timeline,h=Lampa.Utils.hash; t.view(h(m.original_title),t.link(m)).handler(75,4500,6000);window.__savedTimeline=localStorage.getItem(t.filename());window.__savedHistory=localStorage.getItem('online_watched_last')}""")
 p.add_script_tag(path=str(R/'lampa-tv-os-glass-duplicate.js'));p.wait_for_selector('.activity--active .tvd-home-shelf');p.wait_for_timeout(700)
 p.evaluate("Lampa.Controller.toggle('content')");p.wait_for_timeout(300)
 def visible_bar():return p.evaluate("""()=>{let card=[...document.querySelectorAll('.activity--active .card')].find(x=>x.card_data?.id===__qaCard(0).id);return [...(card?.querySelectorAll('.tvd-home-progress,.card-watched .time-line')||[])].filter(x=>x.checkVisibility()).map(x=>[x.className,x.querySelector('.tvd-home-progress-bar')?.style.width])}""")
 def pref(k):return p.evaluate("k=>Lampa.Storage.get(k,'true')",k)
 def change(k,value):
  p.evaluate("Lampa.Controller.toggle('settings')");p.wait_for_selector('.settings--open .settings-folder[data-component="agnative"]',state='attached');
  p.locator('.settings-folder[data-component="agnative"]').first.evaluate("e=>$(e).trigger('hover:enter')");
  p.locator('.settings__body [data-name=agnative_open_appearance]').first.evaluate("e=>$(e).trigger('hover:enter')");
  row=p.locator('.settings--open [data-name="'+k+'"]');row.first.wait_for(state='attached')
  assert row.first.evaluate("e=>e.getAttribute('data-type')")=='toggle'
  row.first.evaluate("e=>$(e).trigger('hover:enter')")
  p.wait_for_function("([k,v])=>String(Lampa.Storage.get(k,'true'))===v",arg=[k,value],timeout=4000)
  p.keyboard.press('Escape');p.wait_for_timeout(200);p.keyboard.press('Escape');p.wait_for_timeout(200);p.keyboard.press('Escape');p.wait_for_timeout(400)
  p.wait_for_function("!document.body.classList.contains('settings--open')")
 a=visible_bar();assert a==[['tvd-home-progress','75%']],a
 change(prog,'false');assert not visible_bar(),visible_bar()
 assert p.evaluate("document.body.classList.contains('tvd-no-poster-progress')")
 change(prog,'true');assert visible_bar()==[['tvd-home-progress','75%']],visible_bar()
 assert p.evaluate("Lampa.Timeline.filename() && __savedTimeline===localStorage.getItem(Lampa.Timeline.filename()) && __savedHistory===localStorage.getItem('online_watched_last')")
 print('PASS native progress settings off/on, same bar and untouched history',flush=True)
 def prepare_drag():
  p.evaluate("""()=>{let line=Lampa.Activity.active().activity.component.items[0],s=line.scroll;window.__shifts=0;let orig=s.shift;s.shift=function(){__shifts++;return orig.apply(this,arguments)};window.__restoreShift=()=>s.shift=orig;}""")
 def swipe(enabled):
  shelf=p.locator('.activity--active .tvd-home-shelf').bounding_box();y=shelf['y']+shelf['height']*.5
  p.mouse.move(900,y);p.mouse.down()
  for i in range(1,13):p.mouse.move(900-530*i/12,y);p.wait_for_timeout(16)
  seen=p.evaluate("!!document.querySelector('.tvd-mouse-drag')");p.mouse.up();p.wait_for_timeout(400)
  assert seen==enabled,(seen,enabled)
  assert p.evaluate('__shifts>0')==enabled
  assert not p.locator('.tvd-mouse-drag').count()
  p.evaluate('__restoreShift()')
  if p.evaluate("Lampa.Activity.active().component==='full'"):
   p.keyboard.press('Escape');p.wait_for_function("Lampa.Activity.active().component==='main'");p.wait_for_timeout(500)
 prepare_drag();swipe(True)
 change(drag,'false');prepare_drag();swipe(False)
 change(drag,'true');prepare_drag();swipe(True)
 assert not errors,errors
 print('PASS genuine LMB drags on/off/on, native scroll retained, no duplicate active drag or JS errors',flush=True)
run(test)

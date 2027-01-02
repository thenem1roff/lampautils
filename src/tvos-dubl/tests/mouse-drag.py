"""Real mouse down/move/up plus native keyboard/More on a finite home row."""
from native import *
import native
# Exercise a real finite fallback More; supported page append has its own native tests.
native.fx=native.fx.replace("url:'?sort=now_playing'","url:'qa-no-native-next'")
native.fx+="\nlocalStorage.setItem('navigation_type','mouse');"
def test(p):
 errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
 p.add_script_tag(path=str(R/'lampa-tv-os-glass-duplicate.js'))
 p.wait_for_selector('.activity--active .tvd-home-shelf');p.wait_for_timeout(650)
 p.evaluate("Lampa.Controller.toggle('content')");p.wait_for_timeout(400)
 state="""()=>{let a=Lampa.Activity.active(),h=document.querySelector('.activity--active .tvd-home-shelf'),row=h?.querySelector('.items-line'),s=row?.querySelector('.scroll--horizontal')?.Scroll,f=h?.querySelector('.card.focus,.card-more.focus,.card-episode.focus'),l=row?.querySelector('.card'),r=l?.getBoundingClientRect();return {route:a?.component,id:a?.id,active:a?.activity?.component?.active,pos:s?.position(),offset:s?.vieport()?.position,card:f?.card_data?.id??null,hero:document.querySelector('.activity--active .tvd-home-title-text')?.textContent,count:row?.querySelectorAll('.card').length,more:row?.querySelectorAll('.card-more').length,drag:row?.classList.contains('tvd-mouse-drag'),first:r&&[r.left,r.right],calls:__qaCalls.map(c=>[c[0],typeof c[1]==='string'?c[1].split('?')[0]:c[1]]),nativeFocus:window.Navigator?._focus?.card_data?.id??null};}"""
 def snap(name):
  d=p.evaluate(state);print(name,d,flush=True);return d
 def swipe(a,b,steps=11):
  p.mouse.move(a[0],a[1]);p.mouse.down()
  for i in range(1,steps+1):
   p.mouse.move(a[0]+(b[0]-a[0])*i/steps,a[1]);p.wait_for_timeout(17)
  p.mouse.up()
 def open_current(id):
  # A separate actual click is never swallowed, including immediately
  # following a drag, and its own card—not the one initially pressed—opens.
  p.wait_for_function("(id)=>[...document.querySelectorAll('.activity--active .tvd-home-shelf .card')].some(c=>c.card_data?.id===id)",arg=id)
  card=p.locator('.activity--active .tvd-home-shelf .card').filter(has=p.locator('.card__view'))
  c=card.evaluate_all("(a,id)=>a.findIndex(e=>e.card_data?.id===id)",id)
  assert c>=0
  card.nth(c).click()
  p.wait_for_function("(id)=>Lampa.Activity.active()?.component==='full'&&Lampa.Activity.active()?.id===id",arg=id,timeout=5000)
  p.keyboard.press('Escape');p.wait_for_function("Lampa.Activity.active()?.component==='main'");p.wait_for_timeout(500)
 a=snap('initial');y=p.locator('.tvd-home-shelf .card__view').first.bounding_box()['y']+100
 swipe((940,y),(290,y));p.wait_for_timeout(450);b=snap('drag-right')
 assert b['route']=='main' and abs(b['pos']-a['pos'])>500 and b['card'] and b['hero'] and b['nativeFocus']==b['card'] and not b['drag'],(a,b)
 # Native mouse drag doesn't generate a delayed click or a page fetch.
 assert not any(x[0]=='list' for x in b['calls']),b
 # Reverse then move right again, beyond the initial mounted subset.
 swipe((290,y),(930,y));p.wait_for_timeout(400);c=snap('drag-left');assert abs(c['pos'])<abs(b['pos'])-350
 for i in range(5):swipe((1120,y),(150,y));p.wait_for_timeout(250)
 end=snap('end');assert end['count']==20 and end['more']==1 and end['route']=='main'
 assert not any(x[0]=='list' for x in end['calls']),end
 selected=end['card'];assert selected
 # Subsequent true remote Enter targets exactly the new native focus.
 p.keyboard.press('Enter');p.wait_for_function("(id)=>Lampa.Activity.active()?.component==='full' && Lampa.Activity.active().id===id",arg=selected,timeout=5000)
 p.keyboard.press('Escape');p.wait_for_function("Lampa.Activity.active()?.component==='main'");p.wait_for_timeout(500)
 # Ordinary one click after pulling in reverse. No prior drag's click blocking.
 y=p.locator('.activity--active .tvd-home-shelf').bounding_box()['y']+130
 swipe((200,y),(1050,y));p.wait_for_timeout(450);d=snap('reverse-after-back');assert d['card'] is not None
 open_current(d['card'])
 # More is still the authentic native grid action; actual navigation there
 # can be exercised by direct click after a drag lands on the row end.
 for i in range(5):swipe((1120,y),(120,y));p.wait_for_timeout(240)
 m=p.locator('.activity--active .tvd-home-shelf .card-more').first;m.wait_for(state='attached')
 m.click()
 p.wait_for_function("Lampa.Activity.active()?.component==='category_full'",timeout=5000)
 p.keyboard.press('Escape');p.wait_for_function("Lampa.Activity.active()?.component==='main'");p.wait_for_timeout(500)
 assert not errors,errors
 print('PASS native mouse drag, finite row, focus, clicks, More and Back',flush=True)
if __name__=='__main__':run(test,viewport=tuple(int(x) for x in os.environ.get('VIEW','1280x720').split('x')))

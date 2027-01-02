"""Offline native Lampa: all TV drawer endpoints, nested Back, wheel and touch.
Set CHROMIUM, LAMPA_ROOT; build the duplicate first using build.py.
Usage: python3 menu-scroll-bounds.py [remote|mouse|touch] [1280x720]
Uses project fixture/native.py. No live accounts or connections."""
from native import *
import native,sys
mode=sys.argv[1] if len(sys.argv)>1 else 'remote'
size=tuple(map(int,sys.argv[2].split('x'))) if len(sys.argv)>2 else (1280,720)
native.fx+="\nlocalStorage.setItem('navigation_type',"+json.dumps(mode)+");localStorage.setItem('input_type',"+json.dumps('keyboard' if mode=='remote' else mode)+");"
def test(p):
 errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
 p.add_script_tag(path=str(R/'lampa-tv-os-glass-duplicate.js'));p.wait_for_selector('body.tvd-theme',state='attached')
 p.evaluate("""()=>Lampa.Utils.trigger(document.querySelector('.tvd-home-nav [data-tvd-action=settings],.tvd-home-nav [data-action=settings],.head__actions .open--settings'),'hover:enter')""")
 p.wait_for_selector('body.settings--open',state='attached');p.wait_for_timeout(450)
 def snapshot(which='focus'):
  return p.evaluate("""which=>{const target=document.body.classList.contains('selectbox--open')?'.selectbox__body':'.settings__body',pane=document.querySelector(target),sc=pane.querySelector('.scroll'),list=Array.from(sc.querySelectorAll('.selector')).filter(n=>n.getClientRects().length&&getComputedStyle(n).visibility==='visible'),e=which==='last'?list[list.length-1]:which==='first'?list[0]:list.find(n=>n.classList.contains('focus')),r=e?.getBoundingClientRect(),v=sc.getBoundingClientRect(),w=pane.getBoundingClientRect(),c=sc.firstElementChild.getBoundingClientRect(),a=Math.max(v.top,w.top,0),b=Math.min(v.bottom,w.bottom,innerHeight),q=r&&document.elementFromPoint(r.left+r.width*.5,r.top+r.height*.5);return {row:e?.textContent.trim().slice(0,55),idx:list.indexOf(e),n:list.length,rect:r&&[r.top,r.bottom],viewport:[a,b],slots:[w.top,w.bottom,v.top,v.bottom,c.top,c.bottom],inside:!!r&&r.top>=a-.7&&r.bottom<=b+.7,hit:!!q&&e.contains(q),hitNode:q&&q.tagName+'.'+q.className,controller:Lampa.Controller.enabled().name,tv:Lampa.Platform.screen('tv')}}""",which)
 def valid(which='focus'):
  z=snapshot(which);assert z['inside'] and (mode=='remote' or z['hit']),z;print(mode,which,z,flush=True);return z
 def keyboard_end(end):
  st=snapshot()
  for i in range(st['n']+3):
   target=st['n']-1 if end else 0
   if st['idx']==target:break
   p.keyboard.press('ArrowDown' if end else 'ArrowUp');p.wait_for_timeout(85);st=snapshot()
  p.wait_for_timeout(400);st=valid();assert st['idx']==target,st;return st
 if mode=='remote':
  valid();previous=keyboard_end(True);p.keyboard.press('Enter');p.wait_for_timeout(430);assert snapshot()['controller']=='settings_component'
  keyboard_end(True);keyboard_end(False);p.keyboard.press('Escape');p.wait_for_timeout(430);assert valid()['row']==previous['row']
  keyboard_end(False)
  p.evaluate("""()=>Lampa.Select.show({title:'Контрольный выбор',items:Array.from({length:27},(_,i)=>({title:'Пункт '+i+(i%3?'':' с длинным русским названием на две строки, проверка выбора')})),onBack:()=>Lampa.Controller.toggle('settings')})""")
  p.wait_for_timeout(430);keyboard_end(True);keyboard_end(False);p.keyboard.press('Escape');p.wait_for_timeout(430);assert valid()['controller']=='settings'
 else:
  cdp=p.context.new_cdp_session(p)
  target=p.locator('.settings__body>.scroll');box=target.bounding_box();x=box['x']+box['width']*.50;y=box['y']+box['height']*.75
  def scroll(end):
   for j in range(12):
    if snapshot('last' if end else 'first')['inside']:break
    if mode=='mouse':
     p.mouse.move(x, y);p.mouse.wheel(0,460 if end else -460);p.wait_for_timeout(250)
    else:
     y1=box['y']+box['height']*(.85 if end else .20);y2=box['y']+box['height']*(.20 if end else .85)
     for i in range(11):
      cdp.send('Input.dispatchTouchEvent',{'type':'touchStart' if not i else 'touchMove','touchPoints':[{'x':x,'y':y1+(y2-y1)*i/10}]});p.wait_for_timeout(20)
     cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});p.wait_for_timeout(500)
   p.wait_for_timeout(460);return valid('last' if end else 'first')
  scroll(True);scroll(False);last=scroll(True);yrow=sum(last['rect'])/2
  (p.touchscreen.tap if mode=='touch' else p.mouse.click)(x,yrow)
  p.wait_for_function("Lampa.Controller.enabled().name==='settings_component'");p.wait_for_timeout(430)
  scroll(True);scroll(False)
 assert not errors,errors
 print('PASS native drawer endpoints',mode,size,flush=True)
run(test,viewport=size,touch=mode=='touch')

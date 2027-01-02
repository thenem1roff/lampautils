"""Actual CDP horizontal swipes on TV-class native Scroll, 280 synthetic items."""
from native import *
mode=os.getenv('GRID_CAP_CASE','wide')
width,height=(3440,1440) if mode=='wide' else (1920,1080) if mode=='hd' else (1280,720)
goal=int(os.getenv("GRID_GOAL","215"))
pause=int(os.getenv("GRID_SWIPE_PAUSE","260"))
def go(p):
 ev=p.evaluate;w=p.wait_for_timeout;key=p.keyboard.press
 errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
 p.add_script_tag(path=str(R/'lampa-tv-os-glass-duplicate.js'))
 p.wait_for_selector('.tvd-home-shelf');w(260)
 ev("""()=>{window.capCalls=[];Lampa.Api.list=(o,yes,no)=>{let n=+(o.page||1);capCalls.push(n);setTimeout(()=>yes({page:n,total_pages:14,total_results:280,results:Array.from({length:20},(_,i)=>__qaCard((n-1)*20+i,3))}),45)}}""")
 ev("Lampa.Controller.toggle('menu')");w(250)
 ev("()=>Lampa.Utils.trigger(document.querySelector('.menu__item[data-action=filter]'),'hover:enter')")
 p.wait_for_selector('.selectbox--open .selectbox-item')
 ev("()=>Lampa.Utils.trigger(document.querySelector('.selectbox--open .selectbox-item:first-child'),'hover:enter')")
 p.wait_for_selector('.activity--active .tvd-home-grid .card');w(1200)
 def state():
  return ev("""()=>{let p=Lampa.Activity.active(),c=p.activity.component,r=c.scroll.render(true),b=c.body,all=b.querySelectorAll('.card'),sel=c.last,box=sel&&sel.getBoundingClientRect();return {route:p.component,page:p.page,tv:c.screen,trueMobile:document.body.classList.contains('true--mobile'),count:c.items.length,rendered:all.length,last:sel&&sel.card_data&&sel.card_data.id-773000,x:box&&box.x,pos:c.scroll.position(),track:c.scroll.body(true).scrollWidth,first:all[0].card_data.id-773000,pending:c.next_wait||false,calls:capCalls.slice()}}""")
 a=state();print('first',a,flush=True);assert a['tv'] and a['route']=='category_full',a
 ev("()=>{window.originalFirst=Lampa.Activity.active().activity.component.items[0].html;window.originalScroll=Lampa.Activity.active().activity.component.scroll;Lampa.Utils.trigger(originalFirst,'hover:touch')}")
 cdp=p.context.new_cdp_session(p)
 def swipe(dir=1):
  y=int(height*.8);xs=[int(width*.86),int(width*.68),int(width*.5),int(width*.32),int(width*.13)]
  if dir<0:xs=xs[::-1]
  cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':xs[0],'y':y}]})
  for x in xs[1:]:
   cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x,'y':y}]})
  cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});w(pause)
 same=0;last=None
 for i in range(110):
  swipe();q=state()
  if i%4==0 or q['last']==last or q['last']>=goal:print('swipe',i,q,flush=True)
  if q['last']==last:same+=1
  else:same=0
  last=q['last']
  if last is not None and last>=goal:break
  if same>=10 and not q['pending']:
   raise AssertionError(('stalled',q))
 assert q['last']>=goal,q
 # Previous pages have been recycled in native cache, not cloned.
 assert q['first']>0 and q['rendered']<=180,q
 assert ev("""()=>{let c=Lampa.Activity.active().activity.component;return c.scroll===originalScroll&&c.items[0].html===originalFirst}""")
 before=q
 for i in range(6 if goal>=250 else 3):swipe(-1)
 w(900)
 reverse=state();print('reverse',reverse,flush=True);assert reverse['last']<before['last'] and reverse['last']>=0,reverse
 before=reverse
 ev("()=>Lampa.Utils.trigger(Lampa.Activity.active().activity.component.last,'hover:enter')")
 p.wait_for_selector('.activity--active .tvd-feature',timeout=15000)
 key('Escape');p.wait_for_selector('.activity--active .tvd-home-grid');w(550)
 after=state();print('back',before,after,flush=True)
 assert before['last']==after['last'] and abs(before['x']-after['x'])<=2,(before,after)
 assert not errors,errors
 print('PASS TV swipe cap',mode,flush=True)
run(go,viewport=(width,height),touch=True)

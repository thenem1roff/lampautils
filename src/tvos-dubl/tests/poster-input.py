"""Native mouse hover/search and tablet swipe/tap; production build, synthetic listings."""
import sys
import native
R=native.R
default=native.fx
def init(p):
 p.add_script_tag(path=str(R/'lampa-tv-os-glass-duplicate.js'));p.wait_for_selector('.tvd-home-shelf');p.wait_for_timeout(500)
def mouse(p):
 init(p)
 def scale(el):return el.evaluate("(e)=>getComputedStyle(e.querySelector('.card__view')).transform")
 active=p.locator('.activity--active .tvd-home-shelf .card')
 active.nth(1).hover();p.wait_for_timeout(350); print('mouse',active.nth(1).get_attribute('class'),scale(active.nth(1)),scale(active.nth(0)),flush=True);assert '1.1' in scale(active.nth(1)) and '1.1' not in scale(active.nth(0))
 active.nth(2).hover();p.wait_for_timeout(350);assert '1.1' in scale(active.nth(2)) and '1.1' not in scale(active.nth(1))
 p.evaluate("""Lampa.Search.open({input:'test',sources:[{title:'QA',params:{},search:(o,cb)=>cb([{title:'Found',results:[__qaCard(0),__qaCard(1),__qaCard(2)]}])}]})""");p.wait_for_selector('.search .card',timeout=8000);p.wait_for_timeout(250)
 c=p.locator('.search .card').first;c.hover();p.wait_for_timeout(350)
 assert '1.1' in scale(c) and c.evaluate("(e)=>getComputedStyle(e.querySelector('.card__view'),'::after').content")=='none'

def touch(p):
 init(p)
 def snap():
  return p.evaluate("""()=>{let h=document.querySelector('.activity--active .tvd-home-shelf'),r=h.getBoundingClientRect(),cards=Array.from(h.querySelectorAll('.items-line:first-child .card')).map(e=>{let b=e.getBoundingClientRect();return {e,x:(b.left+b.right)/2,y:(b.top+b.bottom)/2}}).filter(d=>d.x>=74&&d.x<innerWidth-74&&document.elementFromPoint(d.x,d.y)?.closest('.card')===d.e&&d.e.card_data?.id).sort((a,b)=>Math.abs(a.x-180)-Math.abs(b.x-180)),hit=cards[0],card=hit.e;return {scene:Lampa.Activity.active()?.component,card:card?.card_data?.id,x:hit.x,y:hit.y,hero:document.querySelector('.tvd-home-title')?.textContent,count:h.querySelectorAll('.items-line:first-child .card').length,more:h.querySelectorAll('.items-line:first-child .card-more').length,focus:h.querySelector('.focus')?.card_data?.id,viewport:[r.top,r.bottom]}}""")
 cd=p.context.new_cdp_session(p)
 a=snap()
 for i in range(13):
  cd.send('Input.dispatchTouchEvent',{'type':'touchStart' if not i else 'touchMove','touchPoints':[{'x':875-i*41,'y':655}]});p.wait_for_timeout(24)
 cd.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});p.wait_for_function("previous=>{const e=document.querySelector('.activity--active .tvd-home-title');return e&&e.textContent&&e.textContent!==previous}",arg=a['hero'],timeout=5500);p.wait_for_timeout(150);b=snap();print('touch',a,b,flush=True)
 assert a['card']!=b['card'] and a['count']<=b['count']<=20 and b['scene']=='main' and b['more']==1 and a['hero']!=b['hero']
 p.touchscreen.tap(b['x'],b['y']);p.wait_for_timeout(750)
 d=p.evaluate("()=>[Lampa.Activity.active()?.component,Lampa.Activity.active()?.id,Lampa.Activity.active()?.card?.id]");print('tap',d,flush=True);assert d[0]=='full' and b['card'] in d[1:]
def runm():native.fx=default+"\nlocalStorage.setItem('navigation_type','mouse');";native.run(mouse)
def runt():native.fx=default+"\nlocalStorage.setItem('navigation_type','touch');localStorage.setItem('input_type','touch');";native.run(touch,viewport=(1180,820),touch=True)
if __name__=='__main__':
 for mode in sys.argv[1:] or ['mouse','touch']:
  (runm if mode=='mouse' else runt)()

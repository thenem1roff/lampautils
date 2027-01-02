"""Actual mouse and touch native routes while weak visual effects disabled."""
from native import *
import native,sys
base=native.fx
values={'appletv_agnative_duplicate_performance_profile':'weak','appletv_agnative_duplicate_visual_weak_card_motion':'off','appletv_agnative_duplicate_visual_weak_ui_motion':'off','appletv_agnative_duplicate_visual_weak_focus_zoom':'off','appletv_agnative_duplicate_visual_weak_material':'flat'}
def init(p):
 p.add_script_tag(path=str(R/'lampa-tv-os-glass-duplicate.js'));p.wait_for_selector('.tvd-home-shelf');p.wait_for_timeout(500)
 assert p.evaluate("['tvd-card-motion-off','tvd-focus-zoom-off','tvd-ui-motion-off'].every(n=>document.body.classList.contains(n))")
def style(c):
 return c.evaluate("""e=>{let v=e.querySelector('.card__view'),s=getComputedStyle(v),q=getComputedStyle(v,'::after');return [s.transform,s.animationName,q.content,q.borderTopWidth,q.pointerEvents]}""")
def marker(c):
 s=style(c);assert s==['none','none','""','0px','none'],s

def mouse(p):
 init(p);errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
 active=p.locator('.activity--active .tvd-home-shelf .card')
 active.nth(1).hover();p.wait_for_timeout(170);marker(active.nth(1));print('hover 1 OK',flush=True)
 active.nth(2).hover();p.wait_for_timeout(170);marker(active.nth(2));assert style(active.nth(1))[2]=='none',style(active.nth(1));print('hover 2 OK',flush=True)
 active.nth(2).click(timeout=5000);p.wait_for_selector('.activity--active .tvd-feature',timeout=8000);print('full click OK',flush=True);p.evaluate('Lampa.Controller.back()');p.wait_for_selector('.activity--active .tvd-home-shelf',timeout=8000)
 p.evaluate("""()=>{Lampa.Search.listener.follow('sources',e=>window.testSources=e.sources);Lampa.Search.open({input:'test',sources:[{title:'QA',params:{},search:(o,cb)=>cb([{title:'Found',results:[__qaCard(0),__qaCard(1),__qaCard(2)]}])}]})}""");p.wait_for_selector('.search .card',timeout=8000);p.evaluate('testSources.toggle(true)');p.wait_for_timeout(400)
 c=p.locator('.search .card').first;c.hover(timeout=5000);p.wait_for_timeout(200);marker(c)
 assert not errors,errors;print('PASS physical mouse card hover, marker follows focus without rings, click Full/Back and search marker',flush=True)

def touch(p):
 init(p);errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
 def snap():
  return p.evaluate("""()=>{let h=document.querySelector('.activity--active .tvd-home-shelf'),r=h.getBoundingClientRect(),el=document.elementFromPoint(180,innerHeight*.8),card=el?.closest('.card');let f=h.querySelector('.card.focus'),v=f?.querySelector('.card__view');return {scene:Lampa.Activity.active()?.component,card:card?.card_data?.id,x:180,y:innerHeight*.8,hero:document.querySelector('.tvd-home-title')?.textContent,focus:f?.card_data?.id,marker:v?getComputedStyle(v,'::after').content:null,scale:v?getComputedStyle(v).transform:null,viewport:[r.top,r.bottom]}}""")
 cd=p.context.new_cdp_session(p);a=snap()
 for i in range(13):
  cd.send('Input.dispatchTouchEvent',{'type':'touchStart' if not i else 'touchMove','touchPoints':[{'x':875-i*41,'y':655}]});p.wait_for_timeout(24)
 cd.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});p.wait_for_timeout(1200);b=snap();print('touch',a,b,flush=True)
 assert a['card']!=b['card'] and b['scene']=='main' and a['hero']!=b['hero'],(a,b)
 # Native touch does not create .focus on its chosen preview; do not invent one.
 if b['focus'] is not None:assert b['scale']=='none' and b['marker']=='""',b
 p.touchscreen.tap(b['x'],b['y']);p.wait_for_selector('.activity--active .tvd-feature');p.evaluate('Lampa.Controller.back()');p.wait_for_selector('.activity--active .tvd-home-shelf',timeout=8000)
 assert not errors,errors;print('PASS actual CDP touch swipe/focus marker and tap Full/Back',flush=True)
if __name__=='__main__':
 mode=sys.argv[1]
 native.fx=base+"\nlocalStorage.setItem('navigation_type','"+mode+"');localStorage.setItem('input_type','"+mode+"');"
 run(mouse if mode=='mouse' else touch,viewport=(1180,820),settings=values,touch=mode=='touch')

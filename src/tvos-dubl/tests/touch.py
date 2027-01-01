from native import *
import native
native.fx=(R/'fixture.js').read_text()+"\nlocalStorage.setItem('navigation_type','touch');localStorage.setItem('input_type','touch');"
def test(p):
 d=R;p.add_style_tag(path=str(d/'home.css'));p.add_script_tag(path=str(d/'home.js'));p.evaluate("""()=>{document.body.classList.add('tvd-home','tvd-header');window.testHome=createTVOSHome({win:window,doc:document,Lampa:Lampa,$:$,active:Lampa.Activity.active});testHome.update(Lampa.Activity.active(),document.querySelector('.activity--active'),'route');}""")
 state="""()=>{let el=document.querySelector('.tvd-home-shelf');let c=document.elementFromPoint(180,innerHeight*.8);let r=el.getBoundingClientRect();return {size:[r.x,r.y,r.width,r.height],at:[c?.className,c?.closest('.card')?.card_data?.id],src:document.querySelector('.tvd-home-title').textContent,geo:[...el.querySelectorAll('.items-line')].slice(0,4).map(n=>n.getBoundingClientRect().top), body:document.body.className,touch:Lampa.Platform.screen('tv')}}"""
 print('initial',p.evaluate(state),flush=True)
 cd=p.context.new_cdp_session(p)
 def swipe(a,b):
  for i in range(13):
   x=a[0]+(b[0]-a[0])*i/12;y=a[1]+(b[1]-a[1])*i/12
   cd.send('Input.dispatchTouchEvent',{'type':'touchStart' if not i else 'touchMove','touchPoints':[{'x':x,'y':y}]});p.wait_for_timeout(22)
  cd.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});p.wait_for_timeout(850)
 swipe((900,655),(370,655));print('horizontal',p.evaluate(state),flush=True)
 swipe((630,650),(630,350));print('vertical',p.evaluate(state),flush=True)
run(test,viewport=(1180,820),touch=True)

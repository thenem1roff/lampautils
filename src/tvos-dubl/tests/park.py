# Native 3.5.3 with local fixture: no user data, account or network.
import sys

from native import *
import native
native.fx=(R/'fixture.js').read_text()
D=R
def checks(p):
 errs=[];p.on('pageerror',lambda e:errs.append(str(e)))
 p.add_style_tag(path=str(D/'home.css'));p.add_script_tag(path=str(D/'home.js'))
 p.evaluate("""()=>{document.body.classList.add('tvd-home','tvd-header');window.skin=createTVOSHome({win:window,doc:document,Lampa,$,active:Lampa.Activity.active});window.draw=()=>skin.update(Lampa.Activity.active(),document.querySelector('.activity--active'),'route');draw();}""")
 p.wait_for_timeout(650)
 p.keyboard.press('ArrowRight');p.wait_for_timeout(350)
 p.evaluate("""()=>{window.saved=document.querySelector('.tvd-home-backdrop');window.savedUrl=saved.getAttribute('src');window.savedLogo=document.querySelector('.tvd-home-logo');window.main=document.querySelector('.tvd-home-stage');}""")
 assert p.evaluate('savedUrl')
 state=p.evaluate("""()=>{var a=skin.park();document.body.classList.remove('tvd-home','tvd-header');return [a,getComputedStyle(saved.parentNode).display,saved.onload===null,savedLogo.onload===null,document.querySelector('.tvd-home-nav')===null];}""")
 assert state==[True,'none',True,True,True],state
 p.keyboard.press('Enter');p.wait_for_timeout(900)
 assert p.evaluate("Lampa.Activity.active().component")=='full'
 p.evaluate("document.body.classList.add('tvd-header');skin.mountHeader(Lampa.Activity.active());");assert p.locator('.tvd-home-nav').count()==1
 p.keyboard.press('Escape');p.wait_for_timeout(500)
 assert p.evaluate("Lampa.Activity.active().component")=='main'
 p.evaluate("document.body.classList.add('tvd-home');draw();")
 p.wait_for_timeout(300)
 state=p.evaluate("""()=>[saved===document.querySelector('.tvd-home-backdrop'),savedLogo===document.querySelector('.tvd-home-logo'),main===document.querySelector('.tvd-home-stage'),savedUrl===saved.getAttribute('src'),typeof saved.onload,document.querySelectorAll('.tvd-home-scene').length]""")
 assert state==[True,True,True,True,'function',1],state
 # Discard parked scene while full still owns the common head.
 p.evaluate("skin.park();document.body.classList.remove('tvd-home','tvd-header');")
 p.keyboard.press('Enter');p.wait_for_timeout(800)
 p.evaluate("document.body.classList.add('tvd-header');skin.mountHeader(Lampa.Activity.active());window.headNav=document.querySelector('.tvd-home-nav');skin.destroy(true);")
 assert p.evaluate("headNav===document.querySelector('.tvd-home-nav') && document.querySelectorAll('.tvd-home-scene').length===0")
 p.evaluate("skin.destroy()");assert p.locator('.tvd-home-nav').count()==0
 assert not errs,errs
 print('PASS parked native root/images reused, inactive scene/callbacks suppressed, shared full header preserved on real discard, cleanup')
run(checks)

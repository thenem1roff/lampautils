import sys
from native import *
import native
native.fx=(R/'fixture.js').read_text()
D=R
def checks(p):
 urls=[];errs=[]
 p.on('request',lambda r:urls.append(r.url));p.on('pageerror',lambda e:errs.append(str(e)))
 p.add_style_tag(path=str(D/'home.css'));p.add_script_tag(path=str(D/'home.js'))
 p.evaluate("""()=>{document.body.classList.add('tvd-home','tvd-header');window.skin=createTVOSHome({win:window,doc:document,Lampa,$,active:Lampa.Activity.active});window.draw=()=>skin.update(Lampa.Activity.active(),document.querySelector('.activity--active'),'route');draw();}""")
 p.wait_for_timeout(650)
 state="""()=>{let card=document.querySelector('.tvd-home-shelf .card.focus'),b=document.querySelector('.tvd-home-backdrop'),l=document.querySelector('.tvd-home-logo'),scene=document.querySelector('.tvd-home-scene');return {id:card?.card_data?.id,title:document.querySelector('.tvd-home-title-text').textContent,expected:card&&(card.card_data.title||card.card_data.name),bg:b.hidden?null:b.getAttribute('src'),logo:l.hidden?null:l.getAttribute('src'),loading:scene.getAttribute('data-tvd-state')==='loading',info:getComputedStyle(scene.querySelector('.tvd-home-info')).visibility}}"""
 urls.clear();states=[]
 for i in range(8):
  p.keyboard.press('ArrowRight');p.wait_for_timeout(100);r=p.evaluate(state);states.append(r)
  assert r['id']==770001+i,states
  if r['loading']:assert not r['bg'] and not r['logo'] and r['info']=='hidden',states
  else:assert r['title']==r['expected'],states
 p.wait_for_selector('.tvd-home-scene[data-tvd-state=ready]');r=p.evaluate(state);print('settled',r)
 arts=[u for u in urls if re.search(r'/(?:back|logo)-\d+-\d+',u)]
 print('8 quick focus changes: artwork requests',len(arts),arts)
 assert len(arts)<=4,arts
 assert r['id']==770008 and r['bg'] and '/back-0-8.' in r['bg'],r
 # Allow idle speculative neighbors to finish, then move back immediately.
 p.wait_for_timeout(1500);p.keyboard.press('ArrowLeft');p.wait_for_timeout(100)
 r=p.evaluate(state)
 if r['loading']:p.wait_for_selector('.tvd-home-scene[data-tvd-state=ready]');r=p.evaluate(state)
 assert r['id']==770007 and '/back-0-7.' in r['bg'],r
 # Mid-burst common background setting must remove any retained fallback.
 p.keyboard.press('ArrowLeft');p.wait_for_timeout(55)
 p.evaluate("Lampa.Storage.set('background',false)")
 assert p.evaluate(state)['bg'] is None
 p.wait_for_timeout(450);assert p.evaluate(state)['bg'] is None
 # Synthetic restricted item must never show retained previous art.
 p.evaluate("Lampa.Storage.set('background',true)")
 p.wait_for_timeout(500)
 p.evaluate("""()=>{let e=[...document.querySelectorAll('.tvd-home-shelf .items-line:first-child .card')].find(x=>x.card_data.id===770005);e.card_data.adult=true;Lampa.Storage.set('adult_content_view',false)}""")
 p.keyboard.press('ArrowLeft');p.wait_for_timeout(80);r=p.evaluate(state);assert r['id']==770005 and r['bg'] is None and r['logo'] is None,r
 p.evaluate("skin.destroy()")
 assert not errs,errs
 print('PASS rapid title/art budget, ordinary response, background off and restricted item')
run(checks)

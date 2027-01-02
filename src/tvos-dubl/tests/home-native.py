from native import *
import native
native.fx=(R/'fixture.js').read_text()
D=R
def checks(p):
 err=[];p.on('pageerror',lambda e:err.append(str(e)))
 p.add_style_tag(path=str(D/'home.css'));p.add_script_tag(path=str(D/'home.js'))
 p.evaluate("""()=>{document.body.classList.add('tvd-home','tvd-header');window.testHome=createTVOSHome({win:window,doc:document,Lampa:Lampa,$:$,active:Lampa.Activity.active});window.attachHome=()=>testHome.update(Lampa.Activity.active(),document.querySelector('.activity--active'),'route');attachHome();}""")
 state="""()=>{let q=s=>document.querySelector(s), b=e=>{let r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round)},c=q('.tvd-home-shelf .card.focus');return {ctrl:Lampa.Controller.enabled().name,head:b(q('.tvd-home-nav')),shelf:b(q('.tvd-home-shelf')),visible:document.elementFromPoint(120,innerHeight*.75).closest('.card')?.card_data?.id,focus:c&&c.card_data.id,card:c&&b(c),date:q('.tvd-home-date').textContent,r:q('.tvd-home-ratings').textContent,geo:b(q('.tvd-home-overview')),desc:q('.tvd-home-overview').textContent,facts:q('.tvd-home-facts').textContent,title:q('.tvd-home-title').textContent,counts:[...document.querySelectorAll('.tvd-home-shelf .items-line')].map(e=>[b(e)[1],b(e)[3]])}}"""
 def snap(n):p.wait_for_selector('.tvd-home-scene[data-tvd-state=ready]');p.wait_for_timeout(100);s=p.evaluate(state);print(n,s,flush=True);return s
 a=snap('initial');assert a['facts']=='01:52 | Драма, Комедия',a
 p.keyboard.press('ArrowRight');s=snap('series');assert s['facts']=='2 сезона · 16 серий | Драма, Комедия',s
 p.keyboard.press('ArrowRight');s=snap('thin');assert s['facts']=='',s
 p.keyboard.press('ArrowDown');s=snap('row2');assert s['focus'] is not None and 770999<s['focus']<772000,s
 for _ in range(22):p.keyboard.press('ArrowRight');p.wait_for_timeout(60)
 p.wait_for_timeout(300);print('morefocus',p.evaluate("document.querySelector('.tvd-home-shelf .focus')?.className"))
 for _ in range(3):p.keyboard.press('ArrowUp');p.wait_for_timeout(200)
 print('headfocus',p.evaluate("[Lampa.Controller.enabled().name, document.querySelector('.head .focus')?.outerHTML.slice(0,200)]"))
 p.evaluate("testHome.destroy();");assert p.locator('.tvd-home-scene,.tvd-home-nav,.tvd-home-head,.tvd-home-shelf').count()==0
 print('errors',err);assert not err,err
run(checks)

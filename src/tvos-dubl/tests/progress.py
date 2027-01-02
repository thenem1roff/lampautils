from native import *
import native
native.fx=(R/'fixture.js').read_text()
def checks(p):
 helper="""()=>{let doc=document,win=window;doc.body.classList.add('tvd-home','tvd-header');window.mod=createTVOSHome({doc,win,Lampa,$,active:Lampa.Activity.active});window.draw=()=>mod.update(Lampa.Activity.active(),doc.querySelector('.activity--active'),'route');}"""
 d=R;p.add_style_tag(path=str(d/'home.css'));p.add_script_tag(path=str(d/'home.js'));p.evaluate(helper)
 p.evaluate("""()=>{let a=__qaCard(0),b=__qaCard(1),hash=Lampa.Utils.hash;
 var v=Lampa.Timeline.view(hash(a.original_title),Lampa.Timeline.link(a));v.handler(75,4500,6000);
 Lampa.Storage.set('online_watched_last',{[hash(b.original_name)]:{season:4,episode:2}});Lampa.Timeline.view(hash('42'+b.original_name),Lampa.Timeline.link(b,4,2)).handler(44,880,2000);draw();}""")
 p.wait_for_timeout(800)
 state="""()=>[...document.querySelectorAll('.tvd-home-shelf .card')].slice(0,3).map(e=>[e.card_data.id,e.querySelector('.tvd-home-progress-bar')?.style.width,e.querySelector('.tvd-home-progress-label')?.textContent,e.querySelector('.tvd-home-progress-label')?getComputedStyle(e.querySelector('.tvd-home-progress-label')).display:null])"""
 a=p.evaluate(state);print('movie',a);assert a[0][1:]==['75%','Осталось 25 мин','block'] and a[1][1:]==['44%','Сезон 4 · Серия 2','none'] and a[2][1:]==[None,None,None]
 p.keyboard.press('ArrowRight');p.wait_for_timeout(350);a=p.evaluate(state);print('series',a);assert a[1][3]=='block' and a[0][3]=='none'
 # The current visual profiles are independent of legacy artwork quality. The
 # atomic hero commits its logo, backdrop and metadata together, never in draw().
 ready='.tvd-home-scene[data-tvd-state=ready]'
 image=ready+' .tvd-home-backdrop:not([hidden])[src]'
 for profile in ('standard','weak'):
  p.evaluate("""profile=>{mod.destroy();Lampa.Storage.set('appletv_agnative_duplicate_performance_profile',profile);draw()}""",profile)
  p.wait_for_selector(image,timeout=9000)
  a=p.evaluate(state);assert a[0][1:3]==['75%','Осталось 25 мин'] and a[1][1:3]==['44%','Сезон 4 · Серия 2'] and a[2][1:3]==[None,None],(profile,a)
 for mode,q,size in [('min','original','w1280'),('common','original','w1280'),('max','medium','original'),('custom','low','w780'),('custom','medium','w1280'),('custom','original','original')]:
  p.evaluate("""([m,q])=>{mod.destroy();Lampa.Storage.set('appletv_agnative_duplicate_perf_mode',m);Lampa.Storage.set('appletv_agnative_duplicate_focus_bg_quality',q);draw()}""",[mode,q])
  p.wait_for_selector(image,timeout=9000);u=p.locator(image).get_attribute('src');print(mode,q,u);assert '/'+size+'/' in u
 p.evaluate("""()=>{mod.destroy();Lampa.Storage.set('background',false);draw()}""")
 p.wait_for_selector(ready,timeout=9000);assert p.locator(ready+' .tvd-home-backdrop').get_attribute('src') is None
 p.evaluate('mod.destroy()');assert not p.locator('.tvd-home-progress').count();print('OK native synthetic progress, labels, sizes, background off and cleanup.')
run(checks)

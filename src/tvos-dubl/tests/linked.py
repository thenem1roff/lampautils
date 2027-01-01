from native import *
def checks(p):
 errs=[];p.on('pageerror',lambda e:errs.append(str(e)))
 p.add_style_tag(path=str(R/'home.css'));p.add_script_tag(path=str(R/'home.js'))
 p.evaluate("""()=>{document.body.classList.add('tvd-home','tvd-header');window.mod=createTVOSHome({doc:document,win:window,Lampa,$,active:Lampa.Activity.active});window.draw=()=>mod.update(Lampa.Activity.active(),document.querySelector('.activity--active'),'route');
 let movie=__qaCard(0),tv=__qaCard(1),hash=Lampa.Utils.hash,t=Lampa.Timeline;
 t.update(Object.assign({hash:hash(movie.original_title),time:1800,duration:5400,percent:33,received:true,updated:1},t.link(movie)));
 t.update(Object.assign({hash:hash('11'+tv.original_name),time:90,duration:2000,percent:5,received:true,updated:1},t.link(tv,1,1)));
 t.update(Object.assign({hash:hash('42-renamed-title'),time:880,duration:2000,percent:44,received:true,updated:2},t.link(tv,4,2)));
 window.__before=localStorage.getItem('file_view');window.__lastBefore=localStorage.getItem('online_watched_last');
 draw();Lampa.Controller.toggle('content');}""")
 p.wait_for_timeout(650)
 state="""()=>[...document.querySelectorAll('.tvd-home-shelf .card')].slice(0,3).map(e=>[e.card_data.id,e.querySelector('.tvd-home-progress-bar')?.style.width,e.querySelector('.tvd-home-progress-label')?.textContent,e.querySelector('.tvd-home-progress-label')?getComputedStyle(e.querySelector('.tvd-home-progress-label')).display:null])"""
 a=p.evaluate(state);print('film',a)
 assert a[0][1] and abs(float(a[0][1].rstrip('%'))-100/3)<0.01 and a[0][2:] == ['Осталось 1 ч','block'],a
 assert a[1][1:]==['44%','Сезон 4 · Серия 2','none'] and a[2][1:]==[None,None,None],a
 assert p.locator('.tvd-home-date').text_content()=='2022 · Франция, Канада'
 p.keyboard.press('ArrowRight');p.wait_for_timeout(350);a=p.evaluate(state);print('series',a)
 assert a[1][3]=='block' and a[0][3]=='none'
 assert p.locator('.tvd-home-date').text_content()=='2021 · Франция, Канада'
 assert p.evaluate("__before===localStorage.getItem('file_view') && __lastBefore===localStorage.getItem('online_watched_last')")
 p.keyboard.press('ArrowRight');p.wait_for_timeout(330)
 assert p.locator('.tvd-home-date').text_content()==''
 p.evaluate("mod.destroy()");assert not p.locator('.tvd-home-progress').count()
 assert not errs,errs
 print('PASS linked current-profile records with renamed series, no online_watched_last, newest episode, no invented third progress, unchanged storage, dates year only and cleanup')
run(checks)

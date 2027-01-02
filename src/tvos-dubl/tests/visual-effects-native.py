"""Real native Lampa UI control, motion, and per-profile isolation test."""
from native import *
import native
native.fx += "\nlocalStorage.setItem('navigation_type','remote');\n"
root='appletv_agnative_duplicate_';profile=root+'performance_profile';prefix=root+'visual_'
no_filter=os.getenv('SIM_NOFILTER')=='1'
def test(p):
 errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
 p.evaluate("""()=>{Lampa.Storage.set('tvos_clean_material','glass');Lampa.Storage.set('appletv_agnative_duplicate_performance_profile','standard');if(!window.lampa_settings)throw Error('missing fixture')}""")
 if no_filter:p.evaluate("()=>{const fn=CSS.supports;CSS.supports=function(k,v){if(String(k).indexOf('backdrop-filter')>=0)return false;return fn.apply(CSS,arguments)}}")
 p.add_script_tag(path=str(R/'lampa-tv-os-glass-duplicate.js'));p.wait_for_selector('.activity--active .tvd-home-shelf');p.wait_for_timeout(500)
 def open_settings():
  p.evaluate("Lampa.Controller.toggle('settings')");p.wait_for_selector('.settings--open .settings-folder[data-component="agnative"]',state='attached');p.locator('.settings-folder[data-component="agnative"]').first.evaluate("e=>$(e).trigger('hover:enter')");p.locator('.settings__body [data-name=agnative_open_performance]').first.evaluate("e=>$(e).trigger('hover:enter')");p.wait_for_selector('.settings--open [data-name="'+profile+'"]')
 def leave_settings():
  p.keyboard.press('Escape');p.wait_for_timeout(150);p.keyboard.press('Escape');p.wait_for_timeout(150);p.keyboard.press('Escape');p.wait_for_timeout(280);p.wait_for_function("!document.body.classList.contains('settings--open')");p.evaluate("Lampa.Controller.toggle('content')");p.wait_for_timeout(160)
 def rows(prof):
  seen=p.evaluate("""()=>Array.from(document.querySelectorAll('.settings__body [data-name^="appletv_agnative_duplicate_visual_"]')).filter(e=>e.getClientRects().length&&!e.classList.contains('hide')).map(e=>e.dataset.name)""")
  expected=[prefix+prof+'_'+s for s in (('card_motion','ui_motion','focus_zoom') if no_filter else ('material','card_motion','ui_motion','focus_zoom'))];assert seen==expected,(prof,seen,expected)
 def change(k,value,label):
  row=p.locator('.settings--open [data-name="'+k+'"]:visible').first;row.evaluate("e=>$(e).trigger('hover:enter')");p.wait_for_selector('.selectbox--open .selectbox-item')
  item=p.locator('.selectbox-item').filter(has_text=label).first;item.evaluate("e=>$(e).trigger('hover:enter')")
  p.wait_for_function("([k,v])=>String(Lampa.Storage.get(k,''))===v",arg=[k,value],timeout=4000)
  p.wait_for_timeout(150)
 def style():
  p.evaluate("Lampa.Controller.toggle('content')");p.keyboard.press('ArrowRight');p.wait_for_timeout(400)
  return p.evaluate("""()=>{let card=document.querySelector('.activity--active .card.focus');if(!card)return null;let v=card.querySelector('.card__view'),c=getComputedStyle(v),q=getComputedStyle(v,'::after');return {id:card.card_data?.id,scale:c.transform==='none'?1:new DOMMatrix(c.transform).a,anim:c.animationName,transition:c.transitionDuration,marker:q.content,outline:q.borderTopWidth,classes:document.body.className,mat:document.body.classList.contains('tvd-glass')}}""")
 def check(s,zoom,motion,marker,mat):
  assert s and abs(s['scale']-zoom)<.01 and s['anim']==motion and s['marker']==marker and s['mat']==mat,s
 p.evaluate("Lampa.Controller.toggle('content')");p.wait_for_timeout(250)
 init=style();check(init,1.10,'tvd-poster-lift','none',not no_filter);print('standard default',init,flush=True)
 open_settings();rows('standard');change(profile,'weak','Слабый');rows('weak')
 change(prefix+'weak_card_motion','off','Выключено');leave_settings();s=style();check(s,1.10,'none','none',not no_filter);print('weak motion off retains zoom',s,flush=True)
 open_settings();change(prefix+'weak_focus_zoom','off','Выключено');change(prefix+'weak_ui_motion','off','Выключено')
 if not no_filter:change(prefix+'weak_material','flat','Матовое')
 leave_settings();s=style();check(s,1,'none','""',False);assert s['outline']=='0px',s;print('weak all off retains matte marker',s,flush=True)
 p.evaluate("Lampa.Controller.toggle('menu')");p.wait_for_timeout(180)
 m=p.evaluate("""()=>({menu:getComputedStyle(document.querySelector('.wrap__left')).transitionDuration,scroll:getComputedStyle(document.querySelector('.wrap__left .scroll__body')).transitionTimingFunction})""");assert m['menu']=='0s' and 'step' in m['scroll'],m
 for i in range(10):p.keyboard.press('ArrowDown');p.wait_for_timeout(70)
 p.wait_for_timeout(400);m=p.evaluate("""()=>{let f=document.querySelector('.wrap__left .menu__item.focus'),b=document.querySelector('.wrap__left').getBoundingClientRect();return [f?.getBoundingClientRect().top,f?.getBoundingClientRect().bottom,b.top,b.bottom]}""");assert m[0] is not None and m[0]<m[3] and m[1]>m[2],m
 p.keyboard.press('Escape');p.wait_for_timeout(200)
 open_settings();rows('weak');change(profile,'standard','Стандартный');rows('standard');leave_settings();check(style(),1.10,'tvd-poster-lift','none',not no_filter)
 open_settings();change(profile,'weak','Слабый');rows('weak');leave_settings();check(style(),1,'none','""',False)
 open_settings();change(prefix+'weak_card_motion','on','Включено');leave_settings();check(style(),1,'tvd-poster-rise-only','""',False)
 p.emulate_media(reduced_motion='reduce');s=style();check(s,1,'none','""',False)
 assert not errors,errors
 print('PASS native controls, profile isolation, separately gated card scale/motion, focus marker, menu navigation, reduced motion; no filter:',no_filter,flush=True)
run(test)

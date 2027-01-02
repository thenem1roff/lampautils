"""Offline native Lampa drawer test; no user account, content or real API."""
from native import *
import os
def read(p,s):
 return p.evaluate("""sel=>{let e=document.querySelector(sel);if(!e)return null;let c=getComputedStyle(e),r=e.getBoundingClientRect();return {size:[r.x,r.y,r.width,r.height].map(Math.round),vis:c.visibility,bf:c.backdropFilter||c.webkitBackdropFilter||'none',opacity:c.opacity,bg:c.backgroundColor,font:c.fontSize,scroll:e.scrollHeight,client:e.clientHeight}}""",s)
def test(p):
 errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
 if os.getenv('SIM_NOFILTER')=='1':p.evaluate("()=>{const fn=CSS.supports;CSS.supports=function(k,v){if(String(k).indexOf('backdrop-filter')>=0)return false;return fn.apply(CSS,arguments)}}")
 p.evaluate("()=>Lampa.Storage.set('tvos_clean_material','glass')");p.add_script_tag(path=str(R/'lampa-tv-os-glass-duplicate.js'));p.wait_for_timeout(350)
 s=p.evaluate("()=>({activity:Lampa.Activity.active().component,c:Lampa.Controller.enabled().name,b:document.body.className})")
 assert 'tvd-theme' in s['b'],s
 expected='none' if os.getenv('SIM_NOFILTER') else 'blur(22px)'
 prev=p.evaluate("()=>Lampa.Controller.enabled().name")
 assert read(p,'.settings__content')['bf']=='none'
 p.evaluate("()=>Lampa.Controller.toggle('menu')");p.wait_for_timeout(350)
 left=read(p,'.wrap__left');print('left',left,read(p,'.wrap__left>.scroll'),read(p,'.wrap__left>.scroll>.scroll__content'))
 assert expected in left['bf'] and left['size'][0]>=0 and left['size'][1]>=0 and left['size'][3]>100,left
 p.screenshot(path='/tmp/tvd-left-native.png')
 for i in range(10):p.keyboard.press('ArrowDown');p.wait_for_timeout(45)
 m=p.evaluate("()=>{let f=document.querySelector('.wrap__left .menu__item.focus'); if(!f)return null;let r=f.getBoundingClientRect(),a=document.querySelector('.wrap__left').getBoundingClientRect();return [f.getAttribute('data-action'),r.top,r.bottom,a.top,a.bottom]}")
 print('left focus',m);assert m and m[1]<m[4] and m[2]>m[3],m
 p.keyboard.press('Escape');p.wait_for_timeout(350)
 assert 'menu--open' not in p.evaluate('document.body.className')
 assert read(p,'.wrap__left')['bf']=='none'
 p.evaluate("()=>Lampa.Controller.toggle('settings')");p.wait_for_timeout(350)
 settings=read(p,'.settings__content');print('settings',settings,read(p,'.settings__body'));assert expected in settings['bf'] and settings['size'][1]>0 and settings['size'][2]>200,settings
 assert read(p,'.settings__layer')['bf']=='none'
 expected_top='none' if os.getenv('SIM_NOFILTER') else 'blur(18px)'
 assert expected_top in read(p,'.tvd-home-nav')['bf'] and expected_top in read(p,'.tvd-head-dock')['bf']
 p.screenshot(path='/tmp/tvd-settings-native.png')
 for i in range(12):
  p.keyboard.press('ArrowDown');p.wait_for_timeout(55)
 p.wait_for_timeout(300)
 sf=p.evaluate("()=>{let f=document.querySelector('.settings__body .selector.focus');if(!f)return null;let r=f.getBoundingClientRect(),a=document.querySelector('.settings__body').getBoundingClientRect();return [r.top,r.bottom,a.top,a.bottom]}")
 print('settings focus',sf);assert sf and sf[0]<sf[3] and sf[1]>sf[2],sf
 p.evaluate("""()=>Lampa.Select.show({title:'Контрольный выбор',items:[{title:'Один',selected:true},{title:'Два'}],onBack:()=>Lampa.Controller.toggle('settings'),onSelect:()=>Lampa.Controller.toggle('settings')})""");p.wait_for_timeout(350)
 sel=read(p,'.selectbox__content');print('select',sel);assert sel['bf']=='none' and sel['bg']=='rgba(0, 0, 0, 0)'
 assert expected in read(p,'.settings__content')['bf'] and read(p,'.settings__body')['vis']=='hidden'
 assert expected_top in read(p,'.tvd-home-nav')['bf'] and expected_top in read(p,'.tvd-head-dock')['bf']
 assert read(p,'.selectbox__layer')['bf']=='none'
 p.screenshot(path='/tmp/tvd-select-native.png')
 p.keyboard.press('ArrowDown');p.keyboard.press('Enter');p.wait_for_timeout(350)
 assert 'settings--open' in p.evaluate('document.body.className') and 'selectbox--open' not in p.evaluate('document.body.className')
 p.keyboard.press('Escape');p.wait_for_timeout(400);assert 'settings--open' not in p.evaluate('document.body.className')
 assert read(p,'.settings__content')['bf']=='none'
 assert not errors,errors
 print('PASS native drawers and focus')
run(test,settings={'appletv_agnative_duplicate_perf_mode':'max'})

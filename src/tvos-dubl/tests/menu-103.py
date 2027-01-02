"""Lampa 3.5.3 native settings/notification integration; no real user data, servers or account."""
from native import *
import native
import os
mode=os.getenv('MENU_CASE','glass')
def work(p):
 print('opened Lampa', p.evaluate('Lampa.Manifest.app_version'),flush=True)
 errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
 p.evaluate("""mode=>{
   Lampa.Storage.set('tvos_clean_material',mode==='matte'?'flat':'glass');
   const main=Lampa.Settings.main().render();
   window.initialAccount=main.find('[data-component=account]')[0];
   window.initialPlugins=main.find('[data-component=plugins]')[0];
   // Model a stale row and a missing row in THIS native initial settings tree.
   main.find('[data-component=parser]').addClass('hide');
   main.find('[data-component=server]').remove();
   if(mode==='restricted') window.lampa_settings.torrents_use=false;
   window.beforeTorrents=window.lampa_settings.torrents_use;
   window.beforeParser=localStorage.getItem('parser_use');
   window.beforeServer=localStorage.getItem('torrserver_url');
   if(mode==='unsupported'){const old=CSS.supports.bind(CSS);CSS.supports=function(k,v){return String(k).indexOf('backdrop-filter')<0 && old(k,v);};}
 }""",mode)
 p.add_script_tag(path=str(R/'lampa-tv-os-glass-duplicate.js'));p.wait_for_selector('body.tvd-theme',state='attached')
 p.evaluate("""()=>{const n=$('.tvd-home-nav [data-tvd-action=settings],.tvd-home-nav [data-action=settings]');if(n.length)Lampa.Utils.trigger(n[0],'hover:enter');else Lampa.Utils.trigger($('.head__actions .open--settings')[0],'hover:enter');}""")
 p.wait_for_selector('body.settings--open',state='attached')
 p.wait_for_timeout(450)
 icon=p.evaluate("""()=>Array.from(document.querySelectorAll('.settings__body .settings-folder:not(.hide) .settings-folder__icon')).map(slot=>{const c=slot.firstElementChild, a=slot.getBoundingClientRect(),b=c.getBoundingClientRect();
 return {name:slot.parentNode.dataset.component,w:a.width,h:a.height,cw:b.width,ch:b.height,dx:b.left-a.left,dy:b.top-a.top,err:c.tagName.toLowerCase()==='img'&&(!c.complete||!c.naturalWidth)};})""")
 for z in icon: assert not z['err'] and abs(z['w']-z['cw'])<.2 and abs(z['h']-z['ch'])<.2 and abs(z['dx'])<.2 and abs(z['dy'])<.2,z
 print('icons in real Settings:',[(z['name'],round(z['w'],1),round(z['cw'],1)) for z in icon])
 p.evaluate("()=>{window.getstyle=(sel)=>{let x=document.querySelector(sel);if(!x)return null;let s=getComputedStyle(x);return {blur:s.backdropFilter||s.webkitBackdropFilter||'none',color:s.backgroundColor,rect:[x.offsetWidth,x.offsetHeight],show:s.visibility}}}")
 s=p.evaluate("""()=>({parser:$('.settings__body [data-component=parser]:visible').length,server:$('.settings__body [data-component=server]:visible').length,unchanged:window.beforeTorrents===window.lampa_settings.torrents_use&&window.beforeParser===localStorage.getItem('parser_use')&&window.beforeServer===localStorage.getItem('torrserver_url')&&document.querySelector('.settings__body [data-component=account]')===initialAccount&&document.querySelector('.settings__body [data-component=plugins]')===initialPlugins})""");assert s['unchanged'],s
 if mode=='restricted': assert not s['parser'] and not s['server'],s;print('PASS: native restricted host left intact');return
 assert s['parser']==s['server']==1,s
 for name in ['parser','server']:
  p.evaluate("""id=>Lampa.Utils.trigger(document.querySelector('.settings__body [data-component='+id+']'),'hover:enter')""",name)
  assert p.evaluate("Lampa.Controller.enabled().name")== 'settings_component'
  assert p.locator('.settings__body [data-name]').count()>0
  p.keyboard.press('Escape');p.wait_for_timeout(150)
 p.keyboard.press('Escape');p.wait_for_timeout(180)
 expected='blur' if mode=='glass' else 'none'
 def mat(sel):
  o=p.evaluate('(sel)=>getstyle(sel)',sel);assert o and expected in o['blur'],(sel,o,mode);return o
 def flat(sel):
  o=p.evaluate('(sel)=>getstyle(sel)',sel);assert o and o['blur']=='none',(sel,o)
 # The same control the user opens, not a recreated notification inbox.
 p.evaluate("""()=>Lampa.Utils.trigger($('.notice--icon:visible')[0],'hover:enter')""");p.wait_for_selector('.modal .navigation-tabs')
 p.wait_for_timeout(350);flat('.modal');mat('.modal>.modal__content');flat('.modal .navigation-tabs__button')
 before=p.evaluate("getstyle('.modal .navigation-tabs__button.focus')");assert before and before['color']=='rgba(255, 255, 255, 0.16)',before
 p.keyboard.press('ArrowRight');p.keyboard.press('Enter');p.wait_for_timeout(80);assert p.locator('.modal .navigation-tabs').count()==1
 p.keyboard.press('Escape');p.wait_for_timeout(80);assert p.locator('.modal').count()==0
 # Native confirmation buttons and a nested modal/Back, then the native toast.
 p.evaluate("""()=>Lampa.Modal.open({title:'Контроль',html:$('<div>Продолжить?</div>'),buttons:[{name:'Да',onSelect:()=>{window.chosen=true;Lampa.Modal.close()}}],onBack:()=>Lampa.Modal.close()})""")
 p.wait_for_selector('.modal__button');mat('.modal>.modal__content')
 p.evaluate("""()=>Lampa.Modal.open({title:'Дочернее окно',html:$('<div>Текст</div>'),onBack:()=>Lampa.Modal.close()})""");assert p.locator('.modal.hide').count()==1;flat('.modal.hide>.modal__content');mat('.modal:not(.hide)>.modal__content')
 p.keyboard.press('Escape');p.wait_for_timeout(150);assert p.locator('.modal:not(.hide) .modal__button').count()==1
 p.evaluate("()=>Lampa.Utils.trigger($('.modal__button')[0],'hover:enter')");assert p.evaluate('window.chosen')
 p.evaluate("()=>Lampa.Noty.show('Проверка',{time:500})");mat('.noty.noty--visible')
 p.wait_for_timeout(620);flat('.noty')
 p.evaluate("()=>Lampa.Input.edit({title:'Ввод',value:'Тест',keyboard:'lampa'},function(){})");p.wait_for_selector('.settings-input')
 mat('.settings-input__content');flat('.settings-input');p.keyboard.press('Escape')
 print('PASS native Settings, two native components, bell inbox/native tab switch & Back, nested modals/confirmation, toast, keyboard. mode:',mode,'errors:',errors)
 assert not errors,errors
run(work)

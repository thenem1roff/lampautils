"""Real native TV OS duplicate root/submenus, controls, Back and optional diagnostics."""
from native import *
import native
MODE=os.getenv('MENU_GROUP_INPUT','remote');DIAG=os.getenv('MENU_GROUP_DIAG','none')
SIZE=tuple(map(int,os.getenv('VIEWPORT','1280x720').split('x')))
native.fx+="\nlocalStorage.setItem('navigation_type',"+json.dumps(MODE)+");localStorage.setItem('input_type',"+json.dumps('keyboard' if MODE=='remote' else MODE)+");"
prefix='appletv_agnative_duplicate_';prof=prefix+'performance_profile'
appear='agnative_open_appearance';perf='agnative_open_performance'
def go(p):
 errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
 p.evaluate("()=>{window.__groupsEvents=[];Lampa.Settings.listener.follow('open',e=>__groupsEvents.push(e.name))}")
 # Actual diagnostic plugin runtime in either load order, without data collection.
 if DIAG=='before':p.add_script_tag(path=str(R.parents[1]/'diagnostics.js'))
 p.add_script_tag(path=str(R/'lampa-tv-os-glass-duplicate.js'));p.wait_for_selector('body.tvd-theme',state='attached')
 if DIAG=='after':p.add_script_tag(path=str(R.parents[1]/'diagnostics.js'))
 p.wait_for_timeout(200)
 def snap():
  return p.evaluate("""()=>{let pane=document.querySelector('.settings__body');return Array.from(pane.querySelectorAll('.settings-param,.settings-param-title')).filter(x=>x.getClientRects().length&&getComputedStyle(x).visibility==='visible').map(e=>({name:e.dataset.name||'',label:(e.querySelector('.settings-param__name')||e).textContent.trim(),desc:e.querySelector('.settings-param__descr')?.textContent.trim()||'',value:e.querySelector('.settings-param__value')?.textContent.trim()||'',focus:e.classList.contains('focus')}))}""")
 def open_row(k):
  q=p.locator('.settings__body [data-name="'+k+'"]:visible').first
  assert q.count()==1,k
  if MODE=='remote':
   for i in range(25):
    if 'focus' in (q.get_attribute('class') or '').split():break
    p.keyboard.press('ArrowDown');p.wait_for_timeout(55)
   if 'focus' not in (q.get_attribute('class') or '').split():
    for i in range(25):
     if 'focus' in (q.get_attribute('class') or '').split():break
     p.keyboard.press('ArrowUp');p.wait_for_timeout(55)
   assert 'focus' in (q.get_attribute('class') or '').split(),(k,snap())
   p.keyboard.press('Enter')
  else:
   p.wait_for_timeout(450)
   for attempt in range(10):
    box=q.bounding_box();x=box['x']+box['width']/2;y=box['y']+box['height']/2
    pane=p.locator('.settings__body>.scroll').first.bounding_box()
    head=p.locator('.settings__head').first.bounding_box()
    top=max(pane['y'],head['y']+head['height']);bottom=min(pane['y']+pane['height'],SIZE[1])
    if top+2<=y<=bottom-2:break
    direction=-1 if y<top else 1
    sx=pane['x']+pane['width']/2
    if MODE=='mouse':p.mouse.move(sx,(top+bottom)/2);p.mouse.wheel(0,400*direction)
    else:
     cdp=p.context.new_cdp_session(p)
     y1=top+(bottom-top)*(.25 if direction<0 else .78);y2=top+(bottom-top)*(.78 if direction<0 else .25)
     for i in range(11):
      cdp.send('Input.dispatchTouchEvent',{'type':'touchStart' if not i else 'touchMove','touchPoints':[{'x':sx,'y':y1+(y2-y1)*i/10}]});p.wait_for_timeout(22)
     cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});cdp.detach()
    p.wait_for_timeout(400)
   assert top+2<=y<=bottom-2,(k,box,pane,head)
   before=p.evaluate('__groupsEvents.length')
   if MODE=='touch':q.tap(timeout=6500)
   else:p.mouse.move(x-4,y);p.mouse.move(x,y);p.wait_for_timeout(150);q.click(timeout=6500)
   p.wait_for_timeout(180)
   if q.count() and p.evaluate('__groupsEvents.length')==before and not p.locator('.selectbox--open').count():
    if MODE=='touch':q.tap(timeout=6500)
    else:q.click(timeout=6500)
  p.wait_for_timeout(200)
 def choose(k,label,value):
  open_row(k);p.wait_for_selector('.selectbox--open .selectbox-item')
  target=p.locator('.selectbox-item').filter(has_text=label).first
  target.evaluate("e=>$(e).trigger('hover:enter')")
  p.wait_for_function("([k,v])=>String(Lampa.Storage.get(k,''))===v",arg=[k,value])
  p.wait_for_timeout(200)
 def back(expected=None):
  if MODE=='remote':p.keyboard.press('Escape')
  elif MODE=='touch':p.touchscreen.tap(30,SIZE[1]/2)
  else:p.mouse.move(30,SIZE[1]/2);p.mouse.click(30,SIZE[1]/2)
  p.wait_for_timeout(240)
  if expected:assert p.evaluate('__groupsEvents[__groupsEvents.length-1]')==expected,(expected,p.evaluate('__groupsEvents'))
 def check_root():
  x=snap()
  assert [z['label'] for z in x]==['ТВ ОС дубль','Включение плагина','Оформление','Производительность'],x
  assert x[0]['desc'].startswith('Версия'),x
  assert x[2]['name']==appear and x[3]['name']==perf
  return x
 p.evaluate("()=>Lampa.Utils.trigger(document.querySelector('.tvd-home-nav [data-tvd-action=settings],.tvd-home-nav [data-action=settings],.head__actions .open--settings'),'hover:enter')")
 p.wait_for_selector('.settings--open .settings-folder[data-component="agnative"]')
 assert p.locator('.settings__body [data-component=agnative_appearance],.settings__body [data-component=agnative_performance]').count()==0
 p.locator('.settings-folder[data-component=agnative]').first.evaluate("e=>$(e).trigger('hover:enter')")
 check_root();open_row(appear)
 x=snap();labels=[z['label'] for z in x]
 assert labels[:7]==['Карточки и навигация','Масштаб верхней панели','Масштаб карточек на главной','Масштаб блока информации','Прогресс на постерах','Перелистывание мышью','Плеер'],x
 assert labels[7]=='Внешний вид плеера' and labels[8]=='Масштаб плеера'
 assert labels[9]=='Списки торрентов и файлов' and labels[10]=='Масштаб списка торрентов'
 assert labels[11]=='Масштаб списка файлов' and labels[12]=='Сворачивать сезоны'
 assert labels[13:15]==['Дополнительно','О сборке'],x
 assert all('visual_' not in z['name'] for z in x),x
 for k in ('scale_header','scale_home_cards','scale_info'):
  data=p.evaluate("k=>{let a=Lampa.SettingsApi.getParam('agnative_appearance').find(x=>x.param.name===k);return {values:Object.keys(a.param.values),default:a.param.default}}",prefix+k)
  assert data=={'values':['80','90','100','110','120','130','140'],'default':'100'},(k,data)
 if MODE=='remote':
  choose(prefix+'scale_header','120%','120');choose(prefix+'scale_home_cards','90%','90');choose(prefix+'scale_info','110%','110')
 if DIAG!='none':
  assert labels[-1]=='Диагностика' and labels.count('Диагностика')==1,x
  p.locator('.settings__body [data-name=agnative_open_diagnostics]').first.evaluate("e=>$(e).trigger('hover:enter')")
  p.wait_for_function("__groupsEvents[__groupsEvents.length-1]==='lampautils_diagnostics'")
  back('agnative_appearance');assert snap()[-1]['label']=='Диагностика'
 back('agnative');assert MODE!='remote' or check_root()[2]['focus']
 open_row(perf);x=snap()
 assert len(set(z['name'] for z in x))==len(x),x
 assert x[0]['label']=='Профиль производительности' and not any(z['label'] in labels[:13] for z in x),x
 choose(prof,'Стандартный','standard');x=snap();assert not any(z['name']==prefix+'home_card_limit' for z in x)
 choose(prof,'Слабый','weak');x=snap();assert any(z['name']==prefix+'home_card_limit' for z in x),x
 choose(prefix+'home_card_limit','16','16')
 choose(prefix+'visual_weak_card_motion','Выключено','off')
 choose(prof,'Стандартный','standard')
 assert p.evaluate("Lampa.Storage.get('"+prefix+"visual_weak_card_motion')")== 'off'
 back('agnative');assert MODE!='remote' or check_root()[3]['focus']
 choose('tvos_clean_enabled','Выключено','off');assert not p.locator('body.tvd-theme').count();check_root()
 # The settings remain reachable even after the visual runtime stops.
 open_row(perf);assert snap()[0]['label']=='Профиль производительности';back('agnative')
 choose('tvos_clean_enabled','Включено','on');p.wait_for_selector('body.tvd-theme',state='attached');check_root()
 back('main')
 assert not errors,errors
 print('PASS native root/Appearance/Performance, Back, profile controls, disable/re-enable, diagnostics',p.evaluate('Lampa.Manifest.app_version'),MODE,DIAG, SIZE,flush=True)
run(go,viewport=SIZE,touch=MODE=='touch')

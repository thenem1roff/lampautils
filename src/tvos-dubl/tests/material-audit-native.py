"""Offline material audit through real settings, nested dialogs, Full and player. Only media/API responses are fixtures."""
from native import *
import native,sys
native.fx+="\nlocalStorage.setItem('navigation_type','remote');localStorage.setItem('tvos_clean_material','glass');localStorage.setItem('appletv_agnative_duplicate_performance_profile','standard');"
BASELINE=os.getenv('MATERIAL_BASELINE')=='1'
def runit(p):
 logs={};errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
 def js(s,arg=None):return p.evaluate(s,arg)
 def trigger(s):p.locator(s).first.evaluate("e=>$(e).trigger('hover:enter')")
 p.add_script_tag(path=str(R/'lampa-tv-os-glass-duplicate.js'));p.wait_for_selector('.activity--active .tvd-home-shelf');p.wait_for_timeout(250)
 js("""()=>{window.__audit=()=>{let filters={},visible={};
 for(let e of document.body.querySelectorAll('*')){let s=getComputedStyle(e),v=s.backdropFilter||s.webkitBackdropFilter||'none';if(!v||v==='none')continue;let key=e.classList[0]||e.tagName;filters[key]=v;let b=e.getBoundingClientRect();if(b.width&&b.height&&b.bottom>0&&b.top<innerHeight&&b.right>0&&b.left<innerWidth&&s.visibility==='visible'&&Number(s.opacity)>0)visible[key]=v;}
 return {all:filters,visible:visible,theme:document.body.classList.contains('tvd-theme'),glass:document.body.classList.contains('tvd-glass'),stock:document.body.classList.contains('glass--style')}}}""")
 pref='appletv_agnative_duplicate_'; prof=pref+'performance_profile'
 def snap(label):
  result=js('()=>__audit()');logs[label]=result
  print(label, json.dumps(result,ensure_ascii=False),flush=True)
 def setopt(k,value,label):
  trigger('.settings--open [data-name="'+k+'"]:not(.hide)');p.wait_for_selector('.selectbox--open .selectbox-item')
  target=p.locator('.selectbox-item').filter(has_text=label).first
  target.evaluate("e=>$(e).trigger('hover:enter')")
  p.wait_for_function("([k,v])=>String(Lampa.Storage.get(k,''))===v",arg=[k,value],timeout=4000);p.wait_for_timeout(200)
 def enter():
  js("()=>Lampa.Controller.toggle('settings')");p.wait_for_selector('.settings--open .settings-folder[data-component="agnative"]',state='attached')
  trigger('.settings-folder[data-component="agnative"]')
  trigger('.settings__body [data-name=agnative_open_performance]')
 def leave():
  p.keyboard.press('Escape');p.wait_for_timeout(120);p.keyboard.press('Escape');p.wait_for_timeout(120);p.keyboard.press('Escape');p.wait_for_timeout(180);p.wait_for_function("!document.body.classList.contains('settings--open')")
 def mat(pr,v):setopt(pref+'visual_'+pr+'_material',v,'Размытие' if v=='glass' else 'Матовое')
 def open_close_modes(mode):
  snap(mode+'.home')
  js("Lampa.Controller.toggle('menu')");p.wait_for_timeout(350);snap(mode+'.left');p.keyboard.press('Escape');p.wait_for_timeout(200)
  enter();snap(mode+'.settings');trigger('.settings--open [data-name="'+pref+'visual_standard_material"]:not(.hide)');p.wait_for_timeout(320);snap(mode+'.nested');p.keyboard.press('Escape');p.wait_for_timeout(200);leave()
  js("""()=>Lampa.Utils.trigger($('.notice--icon:visible')[0],'hover:enter')""");p.wait_for_selector('.modal .navigation-tabs');snap(mode+'.inbox');p.keyboard.press('Escape');p.wait_for_timeout(100)
  js("""()=>Lampa.Noty.show('Проверка',{time:450})""");snap(mode+'.toast');p.wait_for_timeout(600)
  js("""()=>Lampa.Input.edit({title:'Ввод',value:'Тест',keyboard:'lampa'},function(){})""");p.wait_for_selector('.settings-input');snap(mode+'.keyboard');p.keyboard.press('Escape');p.wait_for_timeout(100)
  js("""()=>{let m=__qaCard(0);Lampa.Activity.push({component:'full',method:'movie',source:'cub',id:m.id,card:m,title:m.title});}""");p.wait_for_selector('.activity--active .tvd-feature .full-start-new__buttons.tvd-material');p.wait_for_timeout(200);snap(mode+'.detail');p.keyboard.press('Escape');p.wait_for_timeout(400)
 open_close_modes('glass')
 enter();mat('standard','flat');snap('matte.live');leave();open_close_modes('matte')
 enter();setopt(prof,'weak','Слабый');snap('weak.other');mat('weak','flat');snap('weak.matte');mat('weak','glass');snap('weak.glass');setopt(prof,'standard','Стандартный');snap('standard.restored');leave()
 from subprocess import run,PIPE
 data=run(['ffmpeg','-nostdin','-loglevel','error','-f','lavfi','-i','color=c=black:s=96x64:r=5:d=45','-an','-c:v','libvpx','-b:v','10k','-f','webm','pipe:1'],check=True,stdout=PIPE).stdout
 p.route('**/material-qa.webm',lambda r:r.fulfill(content_type='video/webm',body=data))
 js("""()=>{Lampa.Player.play({title:'Тест',url:'http://lab.test/material-qa.webm',launch_player:'inner',card:__qaCard(0)});Lampa.Player.callback(()=>Lampa.Controller.toggle('content'))}""")
 p.wait_for_function("Lampa.Player.opened()&&document.querySelector('.player video').readyState>=2",timeout=12000);p.wait_for_function("document.querySelector('.player.tvd-native-player')");js("()=>{document.querySelector('.player video').pause();Lampa.Controller.toggle('player_panel')}");p.wait_for_timeout(350);snap('matte.player')
 # Do not impose duplicate settings on native/third-party player when its theme is disabled.
 k=pref+'player_appearance'
 js("""k=>{Lampa.Storage.set(k,'off');Lampa.SettingsApi.getParam('agnative_appearance').filter(x=>x.param.name===k)[0].onChange('off')}""",k);p.wait_for_function("!document.querySelector('.player.tvd-native-player')");snap('stock.player')
 js('()=>Lampa.Player.close()');p.wait_for_timeout(200)
 assert not errors,errors
 if os.environ.get('MATERIAL_OUTPUT'):Path(os.environ['MATERIAL_OUTPUT']).write_text(json.dumps(logs,ensure_ascii=False,indent=2))
 assert logs['matte.live']['stock'] and logs['weak.glass']['glass'] and not logs['standard.restored']['glass']
 if not BASELINE:
  for key,val in logs.items():
   if 'matte' in key or key=='standard.restored':
    bad=[x for x in val['all'] if x]
    assert not bad,(key,bad)
  for route,selector in {'home':'tvd-home-nav','left':'wrap__left','settings':'settings__content','nested':'settings__content','inbox':'modal__content','toast':'noty','keyboard':'settings-input__content','detail':'full-start-new__buttons'}.items():assert selector in logs['glass.'+route]['all'],(route,selector)
  assert logs['stock.player']['all'].get('playback-info')=='blur(6px)'  # native 3.5.3 and 3.5.8
 print('PASS native material transitions',js('()=>Lampa.Manifest.app_version'),flush=True)
run(runit)

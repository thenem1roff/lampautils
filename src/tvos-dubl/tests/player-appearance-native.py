"""Offline stock/custom HUD switch on an actual Lampa player, playing a local silent WebM."""
import subprocess, tempfile
from native import *
key='appletv_agnative_duplicate_player_appearance'
def test(p):
 errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
 def js(s,arg=None): return p.evaluate(s,arg)
 def trigger(s): p.locator(s).first.evaluate("e=>$(e).trigger('hover:enter')")
 with tempfile.TemporaryDirectory(dir=os.environ.get('QA_OUT') or R) as temp:
  clip=Path(temp)/'demo.webm'
  subprocess.run(['ffmpeg','-nostdin','-loglevel','error','-f','lavfi','-i','color=c=black:s=96x64:r=5:d=45','-an','-c:v','libvpx','-b:v','10k','-f','webm',str(clip)],check=True)
  video=clip.read_bytes()
 def serve(r):
  rg=re.fullmatch(r'bytes=(\d+)-(\d*)',r.request.headers.get('range',''))
  if rg:
   lo=int(rg[1]);hi=min(int(rg[2]) if rg[2] else len(video)-1,len(video)-1)
   return r.fulfill(status=206,content_type='video/webm',headers={'Accept-Ranges':'bytes','Content-Range':f'bytes {lo}-{hi}/{len(video)}'},body=video[lo:hi+1])
  return r.fulfill(content_type='video/webm',headers={'Accept-Ranges':'bytes'},body=video)
 p.route('**/player-style-check*.webm',serve)
 p.route('**/player-style-check.vtt',lambda r:r.fulfill(content_type='text/vtt',body='WEBVTT\n\n00:00:00.000 --> 00:00:16.000\nТест\n'))
 # Listen to actual actions without replacing native behavior.
 js("""()=>{window.__called=0;let fn=Lampa.PlayerVideo.playpause;Lampa.PlayerVideo.playpause=function(){__called++;return fn.apply(this,arguments)}}""")
 p.add_script_tag(path=str(R/'lampa-tv-os-glass-duplicate.js'));p.wait_for_timeout(250)
 js("""()=>{window.__pk='appletv_agnative_duplicate_player_appearance';window.__row=()=>Lampa.SettingsApi.getParam('agnative_appearance').filter(x=>x.param.name===__pk)[0];
 window.__live=(v)=>{Lampa.Storage.set(__pk,v);__row().onChange(v)};
 window.__movie=(id)=>({title:'Контрольный фильм '+id,url:'http://lab.test/player-style-check'+id+'.webm',launch_player:'inner',card:{id:id,title:'Контрольный фильм'},subtitles:[{label:'Русский',url:'http://lab.test/player-style-check.vtt'}]});
 window.__open=(n)=>{let a=__movie(n),b=__movie(n+1);Lampa.Player.play(a);Lampa.Player.playlist([a,b]);Lampa.Player.callback(()=>Lampa.Controller.toggle('content'))};}""")
 assert js("()=>__row().param.default")== 'on'
 js("()=>Lampa.Controller.toggle('settings')");p.wait_for_timeout(180)
 trigger('.settings-folder[data-component="agnative"]')
 trigger('.settings__body [data-name=agnative_open_appearance]')
 p.wait_for_selector('[data-name="'+key+'"]',state='attached')
 trigger('[data-name="'+key+'"]');pick=p.locator('.selectbox--open .selectbox-item').filter(has_text='Штатный');pick.first.evaluate("e=>$(e).trigger('hover:enter')")
 p.wait_for_function("Lampa.Storage.get(__pk)==='off'")
 p.keyboard.press('Escape');p.wait_for_timeout(180);p.keyboard.press('Escape');p.wait_for_timeout(180);p.keyboard.press('Escape');p.wait_for_timeout(180)
 js("()=>__open(401)");p.wait_for_function("Lampa.Player.opened()&&document.querySelector('.player video')&&document.querySelector('.player video').readyState>=2",timeout=12000)
 assert js("()=>!document.querySelector('.player.tvd-native-player')")
 js("""()=>{window.__vid=document.querySelector('.player video');__vid.pause();window.__work=Lampa.Player.playdata();
 window.__pl=Lampa.PlayerPlaylist.get?Lampa.PlayerPlaylist.get():null;
 window.__elm=[...document.querySelectorAll('.player-panel__timeline,.player-panel__subs,.player-panel__playlist,.player-panel__tracks,.player-panel__playpause')].map(e=>[e,e.parentElement,e.nextSibling]);
 window.__hooks=[Lampa.Player.listener.send,Lampa.PlayerPanel.setTracks,Lampa.Loading.start,Lampa.Modal.update,window.lampaMkvSubtitles];
 window.__subs=__work.subtitles;
 window.__pref=()=>['appletv_agnative_duplicate_player_audio_prefs_v1','appletv_agnative_duplicate_player_audio_remember','appletv_agnative_duplicate_player_subtitle_prefs_v1','appletv_agnative_duplicate_scale_player','glass_duplicate_mkv_subtitles','file_view','favorite'].map(k=>localStorage.getItem(k));
 window.__before=__pref();window.__preserved=()=>__vid===document.querySelector('.player video')&&__work===Lampa.Player.playdata()&&__work.subtitles===__subs&&__vid.currentSrc.indexOf('401.webm')>=0&&__hooks.every((fn,i)=>fn===[Lampa.Player.listener.send,Lampa.PlayerPanel.setTracks,Lampa.Loading.start,Lampa.Modal.update,window.lampaMkvSubtitles][i])&&JSON.stringify(__pref())===JSON.stringify(__before);
 }""")
 assert js('()=>__elm.length>=4 && __hooks[4]===true')
 # Live reconfiguration uses exactly the callback registered by the native menu.
 for i in range(3):
  js("()=>__live('on')");p.wait_for_function("document.querySelector('.player.tvd-native-player .glass-player-heading')!==null")
  assert js("()=>__preserved()&&document.querySelectorAll('.glass-player-heading').length===1")
  js("()=>Lampa.Controller.toggle('player_panel')");p.keyboard.press('ArrowRight')
  js("()=>__live('off')");p.wait_for_function("!document.querySelector('.player.tvd-native-player')")
  lost=js("()=>__elm.filter(([e,p,n])=>!e.isConnected||e.parentElement!==p||e.nextSibling!==n).map(([e,p,n])=>[e.className,e.parentElement.className,n&&n.className,e.nextSibling&&e.nextSibling.className])")
  assert not lost,lost
  assert js("()=>__preserved()&&!document.querySelector('.glass-player-heading,.glass-player-transport,.glass-player-details')&&Lampa.Controller.enabled().name==='player_panel'")
  js("()=>Lampa.Controller.toggle('player')");before=js("()=>__called");p.keyboard.press('Space');p.wait_for_timeout(100)
  assert js("()=>__called")==before+1,(i,before,js("()=>__called"))
 js("()=>__live('on')");p.wait_for_timeout(200)
 js("()=>Lampa.Controller.toggle('player_panel')");p.keyboard.press('ArrowRight')
 ctl=js("()=>Lampa.Controller.enabled().name");assert ctl=='player_panel',ctl
 # A real custom Next action invokes the original native playlist; switching
 # to stock also leaves the stock button and native playlist operational.
 trigger('.glass-player-next');p.wait_for_function("Lampa.Player.playdata().title.endsWith('402')")
 js("()=>__live('off')");assert js("()=>!document.querySelector('.player.tvd-native-player')&&Lampa.PlayerPlaylist.position()===1")
 js("()=>Lampa.PlayerPlaylist.prev()");p.wait_for_function("Lampa.Player.playdata().title.endsWith('401')")
 trigger('.player-panel__next');p.wait_for_function("Lampa.Player.playdata().title.endsWith('402')")
 assert js("()=>Lampa.Player.playdata().subtitles[0].label==='Русский'")
 p.keyboard.press('Escape');p.wait_for_timeout(220)
 if js("()=>Lampa.Player.opened()"):js("()=>Lampa.Player.close()")
 p.wait_for_function("!Lampa.Player.opened()")
 js("()=>__live('off')");assert js("()=>!Lampa.Player.opened()")
 js("()=>__open(403)");p.wait_for_function("Lampa.Player.opened()&&Lampa.Player.playdata().title.endsWith('403')");assert js("()=>!document.querySelector('.player.tvd-native-player')")
 js("()=>Lampa.Player.close()");p.wait_for_function("!Lampa.Player.opened()")
 assert not errors,errors
 print('PASS native Settings picker → stock player; three live reversible cycles; original controls/order/video/subtitles/hooks; one Space action/press; native HUD/Back and reopen',js('()=>Lampa.Manifest.app_version'))
run(test)

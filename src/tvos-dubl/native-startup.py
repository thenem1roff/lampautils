"""Offline test of the actual Lampa plugin loader, not a late script injection.
Usage: python3 native-startup.py /path/to/QA-fixture-and-real-Lampa-directory
Uses only a temporary browser context, mock movie catalogue and local intercepted requests.
"""
import json,mimetypes,sys,urllib.parse,time
from pathlib import Path
from playwright.sync_api import sync_playwright
here=Path(__file__).resolve().parent
qa=Path(sys.argv[1]).resolve(); lampa=qa/'lampa'
stable='https://thenem1roff.github.io/lampautils/lampa-tv-os-glass.js'
duplicate=stable.replace('-glass.js','-glass-duplicate.js')
fixtures=(qa/'fixture.js').read_text()
runtime=(here/'lampa-tv-os-glass-duplicate.js').read_bytes()
result=[]
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=str(qa/'chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-background-networking'])
 mainroot=Path(sys.argv[2]).resolve() if len(sys.argv)>2 else here.parent.parent
 stableJs=(mainroot/'lampa-tv-os-glass.js').read_bytes()
 diagnosticJs=(mainroot/'diagnostics.js').read_bytes()
 import hashlib
 assert hashlib.sha256(stableJs).hexdigest()=='2abadec00f0e289038ebb183e14c72603982c268acea511bcec4446123c77eb5'
 diag=stable.replace('lampa-tv-os-glass.js','diagnostics.js')
 for tag,en,on,blur in [('fresh',True,True,True),('legacy-off',True,False,True),('legacy-no-blur',True,True,False),('native-only',False,True,True),('dual-stable-first',True,True,True),('dual-duplicate-first',True,True,True),('diag-before',True,True,True),('diag-after',True,True,True)]:
  ctx=br.new_context(viewport={'width':1280,'height':720})
  pg=ctx.new_page();req=[];err=[]
  regs=[{'url':stable,'status':0},{'url':duplicate,'status':1 if en else 0}]
  dual=tag.startswith('dual-'); hasdiag=tag.startswith('diag-')
  if dual:
   regs[0]['status']=1
   if tag.endswith('duplicate-first'):regs.reverse()
  if hasdiag:
   rec={'url':diag,'status':1}
   if tag=='diag-before':regs.insert(0,rec)
   else:regs.append(rec)
  custom={"plugins":json.dumps(regs),"appletv_agnative_duplicate_topnav_enabled":'on' if on else 'off',"appletv_agnative_duplicate_perf_mode":"max",
    "appletv_agnative_duplicate_unused_guard_probe":"preserve-me","tvd_legacy_example_not_real":"unmodified"}
  if tag=='legacy-no-blur':custom['tvos_clean_material']='glass'
  override=';'+'Object.entries('+json.dumps(custom)+').forEach(([k,v])=>localStorage.setItem(k,v));'
  if not blur:override+=";const orig=CSS.supports.bind(CSS); CSS.supports=(...x)=>x.join(' ').includes('backdrop-filter')?false:orig(...x);"
  ctx.add_init_script(script=fixtures+override)
  def route(r):
   u=urllib.parse.urlsplit(r.request.url)
   def ret(ct,b,status=200):return r.fulfill(status=status,content_type=ct,body=b,headers={'Access-Control-Allow-Origin':'*'})
   if u.hostname=='thenem1roff.github.io' and u.path.endswith('/lampa-tv-os-glass-duplicate.js'):
    req.append('duplicate');return ret('text/javascript',runtime)
   if u.hostname=='thenem1roff.github.io' and u.path.endswith('/lampa-tv-os-glass.js'):
    req.append('stable');return ret('text/javascript',stableJs)
   if u.hostname=='thenem1roff.github.io' and u.path.endswith('/diagnostics.js'):
    req.append('diagnostics');return ret('text/javascript',diagnosticJs)
   if u.hostname=='lampa.test':
    f=(lampa/(u.path.lstrip('/') or 'index.html')).resolve()
    if f.is_relative_to(lampa) and f.is_file():return ret(mimetypes.guess_type(str(f))[0] or 'application/octet-stream',f.read_bytes())
   return ret('application/json','[]',200 if 'blacklist' in u.path or 'black_list' in u.path else 404)
  ctx.route('**/*',route);pg.on('pageerror',lambda e:err.append(str(e)))
  pg.goto('http://lampa.test/',wait_until='domcontentloaded')
  pg.wait_for_function('window.appready===true',timeout=20000)
  pg.wait_for_timeout(650)
  state=pg.evaluate("""()=>({guard:window.__LAMPAGLASS_TEST_TOPNAV__===true,diagRows:(Lampa.SettingsApi.getParam('agnative')||[]).concat(Lampa.SettingsApi.getParam('agnative_appearance')||[]).filter(x=>x.param.name==='agnative_open_diagnostics').length,running:window.__LAMPAGLASS_ACTIVE_CHANNEL__||null,home:!!document.querySelector('.tvd-home-scene'),live:document.body.classList.contains('tvd-glass'),styles:document.querySelectorAll('#tvd-stage-one').length,settings:!!Lampa.SettingsApi.getParam('agnative'),native:Lampa.Activity.active()?.component,old:localStorage.getItem('appletv_agnative_duplicate_unused_guard_probe'),queued:Lampa.Plugins.awaits().map(x=>x.split('/').pop()),loaded:Lampa.Plugins.loaded().map(x=>x.split('/').pop())})""")
  result.append([tag,req,state,err]);print(json.dumps(result[-1],ensure_ascii=False),flush=True)
  assert (('stable' in req)==dual and ('duplicate' in req)==en),tag
  assert (not hasdiag or state['diagRows']==1),tag
  assert state['guard']==en,tag
  assert state['running']==('duplicate' if en and not dual else None) and state['styles']==int(en and not dual),tag
  assert state['native']=='main' and state['old']=='preserve-me',tag
  assert state['home']==(en and on and not dual),tag
  assert state['live'] is False,tag # migrated legacy profile alone no longer implies blur
  assert not err,tag
  ctx.close()
 br.close()
print('8 native loader scenarios passed')

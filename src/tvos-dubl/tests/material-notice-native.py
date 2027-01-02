"""Real duplicate plugin install/loader/reload and guarded material warning."""
from native import *
from pathlib import Path
case=os.environ.get('MATERIAL_NOTICE_CASE','accept')
marker='appletv_agnative_duplicate_material_notice_v1'
prof='appletv_agnative_duplicate_performance_profile'
std='appletv_agnative_duplicate_visual_standard_material'
weak='appletv_agnative_duplicate_visual_weak_material'
url='https://thenem1roff.github.io/lampautils/lampa-tv-os-glass-duplicate.js'
boot=case!='late'
cxscript=fx.replace("['appletv_agnative_',pref]", "['appletv_agnative_']").replace("navigation_type:'head'","navigation_type:'remote'")
# Add duplicate settings only once, unlike the movie fixtures; do not
# overwrite legitimate changes in the same context at subsequent reload.
seed={}
if case=='old':seed[prof]='standard'
if case=='old-legacy':seed['appletv_agnative_duplicate_topnav_enabled']='on'
if case=='explicit':seed[std]='glass'
if case=='disabled':seed['tvos_clean_enabled']='off'
if case=='parental':seed['parental_control']='true'
if case=='child':seed['account']=json.dumps({'profile':{'child':True}})
if case=='unsupported':cxscript+="""
const original=CSS.supports.bind(CSS);CSS.supports=(...x)=>x.join(' ').includes('backdrop-filter')?false:original(...x);
"""
if case=='webkit-only':cxscript+="""
const original=CSS.supports.bind(CSS);CSS.supports=(k,v)=>k==='backdrop-filter'?false:original(k==='-webkit-backdrop-filter'?'backdrop-filter':k,v);
"""
# Plugin present in the real native Plugins list for restart-only installations.
if case=='weak-first':cxscript+="\nObject.defineProperty(navigator,'hardwareConcurrency',{value:2});"
if boot: seed['plugins']=json.dumps([{'url':url,'status':1}])
cxscript+='\nif(!localStorage.getItem("test_seed_once")){Object.entries('+json.dumps(seed)+').forEach(([k,v])=>localStorage.setItem(k,v));localStorage.setItem("test_seed_once","yes");}'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox','--disable-dev-shm-usage','--disable-background-networking'])
 c=b.new_context(viewport={'width':1280,'height':720})
 requests=[];errors=[]
 def serve(ro):
  u=urllib.parse.urlsplit(ro.request.url)
  def ret(content,body,status=200):return ro.fulfill(content_type=content,body=body,status=status,headers={'Access-Control-Allow-Origin':'*'})
  if u.hostname=='thenem1roff.github.io' and u.path.endswith('/lampa-tv-os-glass-duplicate.js'):
   requests.append(u.path);return ret('text/javascript',(R/'lampa-tv-os-glass-duplicate.js').read_bytes())
  if any(k in u.path for k in ['poster-','back-','/pics/','logo-']):
   return ret('image/svg+xml','<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><rect width="100%" height="100%" fill="#567894"/></svg>')
  f=(APP/(u.path.lstrip('/') or 'index.html')).resolve()
  if u.hostname=='lab.test' and APP in f.parents and f.is_file():return ret(mimetypes.guess_type(str(f))[0] or 'application/octet-stream',f.read_bytes())
  return ret('application/json','[]',200 if 'blacklist' in u.path or 'black_list' in u.path else 404)
 c.route('**/*',serve);c.add_init_script(cxscript);p=c.new_page();p.on('pageerror',lambda e:errors.append(str(e)))
 def js(s,arg=None):return p.evaluate(s,arg)
 def state():
  return js("""keys=>({version:Lampa.Manifest.app_version,ctrl:Lampa.Controller.enabled().name,notice:$('.modal__title').filter((i,e)=>e.textContent==='Размытие интерфейса').length,pending:localStorage.getItem(keys[0]),prof:Lampa.Storage.value(keys[1],''),s:Lampa.Storage.value(keys[2],''),w:Lampa.Storage.value(keys[3],''),live:document.body.classList.contains('tvd-glass'),theme:document.body.classList.contains('tvd-theme'),active:!!document.querySelector('.activity--active'),welcome:!!document.querySelector('.welcome'),nativePermit:Lampa.Storage.field('parental_control')})""",[marker,prof,std,weak])
 def load(reload=False):
  if reload:p.reload(wait_until='domcontentloaded')
  else:p.goto('http://lab.test/',wait_until='domcontentloaded')
  p.wait_for_function('window.appready===true',timeout=20000);p.wait_for_function("document.querySelector('.activity--active')!==null",timeout=12000);p.wait_for_timeout(450)
 def expect_notice():
  if os.getenv('NOTICE_DEBUG'):
   print('pre',state(),'request',requests,'errors',errors,flush=True);p.wait_for_timeout(1200);print('after',state(),js("()=>({show:window.show_app,modal:Lampa.Modal.opened(),plugins:localStorage.getItem('plugins'),prefs:Object.keys(localStorage).filter(k=>k.includes('duplicate')||k.includes('tvos_clean')),sel:Lampa.Select.opened(),blocked:document.querySelector('.welcome,.activity--active.activity--load,.settings-input,.modal:not(.hide)')?.className})"),flush=True)
  p.wait_for_selector('.modal__title:text-is("Размытие интерфейса")',timeout=15000)
  q=state();print(case,'notice',q,flush=True)
  if os.getenv('NOTICE_SCREENSHOT'):
   p.wait_for_timeout(500);p.screenshot(path=os.getenv('NOTICE_SCREENSHOT'))
  assert q['notice']==1 and q['pending']=='done' and q['theme'] and not q['live'] and not q['s'] and not q['w'],q
  text=p.locator('.modal .modal__body').inner_text();assert 'слабых телевизоров и ТВ-приставок' in text and 'значительно снизить производительность' in text and 'Производительность → Стекло панелей и меню' in text,text
  assert p.locator('.modal__button.focus').inner_text()=='Оставить матовое'
 def ensure_no_notice():
  p.wait_for_timeout(1650);q=state()
  assert not q['notice'],q
  print(case,'no notice',q,flush=True)
 load()
 if not boot:
  q=state();assert not q['theme'],q
  js("url=>Lampa.Plugins.add({url,status:1,name:'ТВ ОС дубль'})",url);p.wait_for_function("document.body.classList.contains('tvd-theme')")
  ensure_no_notice()
  q=state();assert q['pending']=='pending' and not q['live'],q
  load(True);expect_notice()
 elif case in ('accept','decline','back','webkit-only','weak-first'):
  expect_notice()
 else:
  ensure_no_notice();q=state()
  assert q['pending']=='done',q
  assert q['live']==(case=='explicit'),q
  assert not errors,errors
  load(True);ensure_no_notice();assert state()['pending']=='done'
  print('PASS',case,state(),flush=True);b.close();raise SystemExit(0)
 before=state()
 if case in ('accept','webkit-only','weak-first'):
  p.locator('.modal__button').filter(has_text='Включить размытие').click()
  p.wait_for_function("document.body.classList.contains('tvd-glass')")
 elif case=='decline':p.locator('.modal__button').filter(has_text='Оставить матовое').click()
 else:p.keyboard.press('Escape')
 p.wait_for_selector('.modal__title:text-is("Размытие интерфейса")',state='detached')
 q=state();assert q['ctrl'] in ('content','items_line') and q['notice']==0,q
 expected=case in ('accept','webkit-only','weak-first')
 if case=='weak-first':assert q['prof']=='weak',q
 assert q['live']==expected,q
 assert (q['s']=='glass' if q['prof']=='standard' else q['w']=='glass')==expected,q
 assert (q['w'] if q['prof']=='standard' else q['s'])=='',q
 load(True);ensure_no_notice();q=state();assert q['live']==expected and q['pending']=='done',q
 assert not errors,errors
 print('PASS',case,q,'native loads:',len(requests),flush=True);b.close()

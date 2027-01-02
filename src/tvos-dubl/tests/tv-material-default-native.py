"""Actual Lampa Settings profile/material selection on synthetic physical TV
identities; no physical-TV claims, no network/accounts/media. Device detection
uses the real native Platform implementation and its original app/UA logic."""
from native import *
import native
case=os.getenv('TV_MATERIAL_CASE','tv-fresh')
prefix='appletv_agnative_duplicate_'
profile=prefix+'performance_profile'
std=prefix+'visual_standard_material';weak=prefix+'visual_weak_material'
is_tv=not case.startswith(('desktop','mobile'))
unsupported=case=='tv-unsupported'
ua=('Mozilla/5.0 (Linux; Android 12; Xiaomi MiTV) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Android TV' if case=='tv-android'
 else 'Mozilla/5.0 (SMART-TV; Linux; Tizen 5.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/63.0.3239.84 Safari/537.36' if is_tv
 else 'Mozilla/5.0 (Linux; Android 12) AppleWebKit/537.36 Chrome/141.0.0.0 Mobile Safari/537.36' if case=='mobile' else 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/141.0.0.0 Safari/537.36')
native.fx+="\nObject.defineProperty(navigator,'userAgent',{configurable:true,value:"+json.dumps(ua)+"});\n"
native.fx+="localStorage.setItem('navigation_type','remote');localStorage.setItem('"+prefix+"perf_mode','common');localStorage.setItem('"+profile+"','standard');"
def go(p):
 errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
 if case in ('tv-explicit','tv-unsupported'):
  p.evaluate("([s,w])=>{Lampa.Storage.set(s,'glass');Lampa.Storage.set(w,'flat')}",[std,weak]);expected=['glass','flat']
 elif case=='tv-legacy':
  p.evaluate("()=>Lampa.Storage.set('tvos_clean_material','glass')");expected=['glass','glass']
 else:expected=['flat']*2
 if unsupported:p.evaluate("()=>{const fn=CSS.supports.bind(CSS);CSS.supports=(k,v)=>!String(k).includes('backdrop-filter')&&fn(k,v)}")
 assert p.evaluate("Lampa.Platform.tv()")==is_tv
 def saved():return p.evaluate("([s,w])=>[localStorage.getItem(s),localStorage.getItem(w),localStorage.getItem('tvos_clean_material')]",[std,weak])
 before=saved()
 p.add_script_tag(path=str(R/'lampa-tv-os-glass-duplicate.js'));p.wait_for_selector('body.tvd-theme',state='attached')
 def check(which,expect):
  live=p.evaluate("document.body.classList.contains('tvd-glass')")
  assert live==(expect=='glass' and not unsupported),(case,which,expect,live)
  key=std if which=='standard' else weak
  row=p.locator('.settings__body [data-name="'+key+'"]:visible')
  if unsupported:assert row.count()==0
  else:
   assert row.count()==1
   assert row.locator('.settings-param__value').inner_text().strip()==('Размытие' if expect=='glass' else 'Матовое'),(case,which,expect,row.inner_text())
 def trigger(sel):
  p.locator(sel).first.evaluate("e=>$(e).trigger('hover:enter')")
 def select(k,val,txt):
  trigger('.settings--open [data-name="'+k+'"]:visible')
  p.wait_for_selector('.selectbox--open .selectbox-item')
  p.locator('.selectbox-item').filter(has_text=txt).first.evaluate("e=>$(e).trigger('hover:enter')")
  p.wait_for_function("([k,v])=>String(Lampa.Storage.get(k,''))===v",arg=[k,val])
  p.wait_for_timeout(220)
 p.evaluate("()=>Lampa.Utils.trigger(document.querySelector('.tvd-home-nav [data-tvd-action=settings],.tvd-home-nav [data-action=settings],.head__actions .open--settings'),'hover:enter')")
 p.wait_for_selector('.settings--open .settings-folder[data-component="agnative"]',state='attached')
 trigger('.settings-folder[data-component="agnative"]')
 trigger('.settings__body [data-name=agnative_open_performance]')
 p.wait_for_selector('.settings--open [data-name="'+profile+'"]')
 check('standard',expected[0]);select(profile,'weak','Слабый');check('weak',expected[1]);select(profile,'standard','Стандартный');check('standard',expected[0])
 assert saved()==before,(case,saved(),before)
 if not unsupported:
  new='flat' if expected[0]=='glass' else 'glass'
  select(std,new,'Матовое' if new=='flat' else 'Размытие');check('standard',new);select(profile,'weak','Слабый');check('weak',expected[1]);select(profile,'standard','Стандартный');check('standard',new)
  assert saved()==[new,before[1],before[2]]
 assert not errors,errors
 print('PASS native TV material defaults/individual profile choice:',case,'Lampa',p.evaluate('Lampa.Manifest.app_version'), 'actual native Platform.tv:',p.evaluate('Lampa.Platform.tv()'), 'before',before,'after',saved(),flush=True)
run(go,touch=case=='mobile')

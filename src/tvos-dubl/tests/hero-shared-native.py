"""Real 3.5.3/3.5.8 native home -> full; synthetic local images and metadata only."""
from native import *
from pathlib import Path
import os,json
OUT=Path(os.getenv('HERO_EVIDENCE','/tmp'));LABEL=os.getenv('LABEL','hero-shared')
def go(p):
 errs=[];assets=[];p.on('pageerror',lambda e:errs.append(str(e)));p.on('request',lambda r:assets.append(r.url) if '/back-' in r.url or '/logo-' in r.url else None)
 p.evaluate("""()=>{const f=Lampa.Api.full;Lampa.Api.full=(o,yes,no)=>f(o,data=>setTimeout(()=>yes(data),800),no);Lampa.Storage.set('tvos_clean_material','glass')}""")
 p.add_script_tag(path=str(R/'lampa-tv-os-glass-duplicate.js'))
 p.wait_for_selector('.activity--active .tvd-home-scene[data-tvd-state=ready] .tvd-home-backdrop:not([hidden])')
 p.wait_for_timeout(450)
 def state():
  return p.evaluate("""()=>{const h=document.querySelector('.activity--active .tvd-home-info'),a=document.querySelector('.activity--active .tvd-home-backdrop:not([hidden])'),rect=e=>e?[e.getBoundingClientRect().x,e.getBoundingClientRect().y,e.getBoundingClientRect().width,e.getBoundingClientRect().height].map(n=>Math.round(n*10)/10):null,st=e=>{let s=getComputedStyle(e);return [s.fontSize,s.lineHeight,s.fontWeight,s.visibility]};return {kind:Lampa.Activity.active().component,hero:h&&rect(h),body:h&&st(h),items:h&&Array.from(h.children).map(e=>[e.className,e.innerText,st(e),rect(e)]),bg:a&&a.getAttribute('src'),bgRect:rect(a),mode:document.querySelector('.activity--active').className,carried:!!document.querySelector('.activity--active .tvd-handoff-layer'),nativeBg:document.querySelector('.activity--active .full-start__background')?.getAttribute('src'),feature:rect(document.querySelector('.activity--active .tvd-feature')),actions:rect(document.querySelector('.activity--active .full-start-new__buttons')),logo:h&&h.querySelector('img')?.getAttribute('src')};}""")
 def check_full_anchor(full):
  feature, info, actions = full['feature'], full['hero'], full['actions']
  assert abs(info[0] - feature[0] - 1280 * .028) < 2, full
  assert abs(actions[1] + actions[3] - feature[1] - feature[3] + 720 * .045) < 2, full
  assert actions[1] >= info[1] + info[3] - 2, full
 before=state();print('HOME',json.dumps(before,ensure_ascii=False),flush=True);assert before['body'] and before['bg']
 p.evaluate("""()=>{window.heroBack=document.querySelector('.activity--active .tvd-home-backdrop');window.heroLogo=document.querySelector('.activity--active .tvd-home-logo');window.heroFrames=[];let record=()=>{let a=Lampa.Activity.active(),b=document.querySelector('.activity--active .tvd-handoff-layer>.tvd-home-backdrop'),c=document.querySelector('.activity--active .tvd-home-backdrop[hidden]');if(a.component==='full')heroFrames.push({same:b===heroBack,found:!!b,visible:b&&b.getBoundingClientRect().height>0,load:document.querySelector('.activity--active').classList.contains('activity--load')});if(heroFrames.length<300)requestAnimationFrame(record)};requestAnimationFrame(record);}""")
 old=list(assets)
 p.keyboard.press('Enter');p.wait_for_function("Lampa.Activity.active().component==='full'")
 p.wait_for_timeout(450);print('PENDING',state(),flush=True)
 p.wait_for_selector('.activity--active .tvd-feature:not(.tvd-detail-pending) .tvd-detail-info',timeout=8000)
 p.wait_for_timeout(400)
 full=state();print('FULL',json.dumps(full,ensure_ascii=False),flush=True);new=assets[len(old):];print('RESOURCES',json.dumps(new,ensure_ascii=False),flush=True)
 print('FRAMES',p.evaluate("JSON.stringify(heroFrames.slice(0,4).concat(heroFrames.slice(-4)))"),flush=True)
 p.screenshot(path=str(OUT/(LABEL+'-full.png')))
 assert before['body'][:3]==full['body'][:3] and before['hero'][2]==full['hero'][2],(before,full)
 assert [x[1] for x in before['items']]==[x[1] for x in full['items']],(before,full)
 assert all(x[2][:3]==y[2][:3] and abs(x[3][2]-y[3][2])<2 for x,y in zip(before['items'],full['items'])),(before,full)
 assert full['carried'] and full['bg']==before['bg'] and full['nativeBg'] is None,full
 assert p.evaluate("window.heroBack===document.querySelector('.activity--active .tvd-handoff-layer>img') && heroLogo===document.querySelector('.activity--active .tvd-detail-info .tvd-home-logo')")
 assert not any(x.split('back-0-0.png')[0]!=x for x in new) and before['logo'] not in new,new
 check_full_anchor(full)
 assert p.evaluate("heroFrames.filter(f=>f.load).every(f=>f.same && f.visible)"),p.evaluate("heroFrames.slice(0,20)")
 assert not errs,errs
 p.keyboard.press('Escape');p.wait_for_function("Lampa.Activity.active().component==='main'");p.wait_for_timeout(300)
 assert p.evaluate("heroBack===document.querySelector('.activity--active .tvd-home-backdrop') && heroLogo===document.querySelector('.activity--active .tvd-home-logo')")
 for n in [80,140,100]:
  # Callback reserved for settings transport; mount also reads same key.
  p.evaluate("n=>Lampa.Storage.set('appletv_agnative_duplicate_scale_info',String(n))",n)
  p.set_viewport_size({'width':1281,'height':720});p.wait_for_timeout(300);p.set_viewport_size({'width':1280,'height':720});p.wait_for_timeout(500);p.wait_for_selector('.activity--active .tvd-home-scene[data-tvd-state=ready] .tvd-home-backdrop:not([hidden])')
  b1=state()
  p.keyboard.press('Enter');p.wait_for_selector('.activity--active .tvd-feature:not(.tvd-detail-pending) .tvd-detail-info',timeout=9000);p.wait_for_timeout(350)
  b2=state();print('SCALE',n,b1['hero'],b2['hero'],b1['body'],b2['body'],flush=True)
  assert abs(float(b1['body'][0][:-2])-720*2.08*n/10000)<.1 and b1['body'][:3]==b2['body'][:3]
  assert b1['hero'][1]>=45 and b2['hero'][1]>=45 and b2['actions'][1]>=b2['hero'][1]+b2['hero'][3]-2
  check_full_anchor(b2)
  if n==140:p.screenshot(path=str(OUT/(LABEL+'-scale140.png')))
  p.keyboard.press('Escape');p.wait_for_function("Lampa.Activity.active().component==='main'");p.wait_for_timeout(350)
 print('PASS',LABEL,'version',p.evaluate('Lampa.Manifest.app_version'),flush=True)
run(go)

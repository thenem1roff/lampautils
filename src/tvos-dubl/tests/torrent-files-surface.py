"""Native full/Torrent/result -> Files/Back. Only the data source is a local synthetic fixture."""
from native import *
import os, json, io
from PIL import Image,ImageStat
from pathlib import Path
C=os.environ.get('CASE','glass'); D=Path(os.environ.get('EVIDENCE','/tmp'))
OLD=os.environ.get('BASELINE'); KIND=os.environ.get('TORRENT_KIND','series')
def go(p):
 errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
 p.evaluate("""([mat,kind])=>{
  Lampa.Storage.set('parser_use',true);Lampa.Storage.set('tvos_clean_material',mat==='flat'?'flat':'glass');Lampa.Storage.set('appletv_agnative_duplicate_performance_profile','standard');Lampa.Storage.set('torrserver_tracktimecode',false);
  if(mat==='unsupported'){const orig=CSS.supports.bind(CSS);CSS.supports=(k,v)=>String(k).includes('backdrop-filter')?false:orig(k,v);}
  window.__test={played:0,files:0,opens:0,search:0};Lampa.Parser.get=(o,yes)=>{__test.search++;setTimeout(()=>yes({Results:Array.from({length:25},(_,i)=>({Title:'Тестовая раздача '+(i+1)+' WEB-DL 1080p',Size:6*1024**3,Seeders:99-i,Peers:i+3,Tracker:'Синтетический источник',PublishDate:'2026-12-24T12:00:00Z',hash:(i+1).toString(16).padStart(40,'0')}))}),5)};
  Lampa.Torserver.url=Lampa.Torserver.ip=()=>'http://lab.test/local-fixture-only';Lampa.Torserver.connected=(yes)=>yes();Lampa.Torserver.gstCheck=Lampa.Torserver.clear=Lampa.Torserver.drop=()=>{};
  Lampa.Torserver.hash=(o,yes)=>{__test.opens++;yes({hash:'0000000000000000000000000000000000001234'})};Lampa.Torserver.files=(h,yes)=>{__test.files++;yes({file_stats:Array.from({length:12},(_,i)=>({id:i+1,path:kind==='series'?'Train/S01E'+String(i+1).padStart(2,'0')+'.mkv':'Movie/Part '+(i+1)+'.mkv',length:(i+1)*1024**3}))})};Lampa.Api.seasons=(movie,seasons,yes)=>yes({1:{episodes:Array.from({length:12},(_,i)=>({episode_number:i+1,name:'Тестовая серия '+(i+1),runtime:50,air_date:'2026-03-01'}))}});Lampa.Torserver.viewed=(h,yes)=>yes([]);Lampa.Player.play=()=>__test.played++;
 }""",[C,KIND])
 p.add_script_tag(path=str(R/'lampa-tv-os-glass-duplicate.js'));p.wait_for_timeout(300)
 p.evaluate("""kind=>{let m=__qaCard(kind==='series'?1:0);Lampa.Activity.push({component:'full',method:kind==='series'?'tv':'movie',source:'cub',id:m.id,card:m,title:m.title||m.name});}""",KIND)
 p.wait_for_selector('.activity--active:not(.activity--load) .full-start-new',state='attached',timeout=8000);p.wait_for_timeout(400)
 p.evaluate("""()=>{let a=document.querySelector('.activity--active .tvd-source[aria-label="Торрент"],.activity--active .view--torrent');Lampa.Utils.trigger(a,'hover:enter')}""")
 p.wait_for_selector('.activity--active:not(.activity--load) .torrent-item',timeout=8000);p.wait_for_timeout(450)
 p.evaluate("""()=>{window.triggerRow=document.querySelectorAll('.activity--active .torrent-item')[8];Lampa.Controller.collectionFocus(triggerRow,document.querySelector('.activity--active .torrent-list'));}""");p.wait_for_timeout(450)
 # Software WebKit can schedule this focus animation later under CPU load.
 # Record the baseline only after the row is actually on-screen and stationary.
 p.wait_for_function("""()=>{const r=triggerRow.getBoundingClientRect(),now=performance.now();if(r.top<0||r.bottom>innerHeight||!triggerRow.classList.contains('focus')){window.__qaRowStationary=null;return false}const b=window.__qaRowStationary;if(!b||Math.abs(r.top-b.top)>.25){window.__qaRowStationary={top:r.top,since:now};return false}return now-b.since>180}""",timeout=6000)
 y0=p.evaluate("triggerRow.getBoundingClientRect().y")
 if os.getenv('INPUT')=='mouse':p.locator('.activity--active .torrent-item').nth(8).click()
 elif os.getenv('INPUT')=='touch':
  row=p.locator('.activity--active .torrent-item').nth(8);row.tap()
  if not p.locator('.modal').count():
   p.wait_for_timeout(160)
   if not p.locator('.modal').count():row.tap()
 else:p.keyboard.press('Enter')
 p.wait_for_selector('.modal .torrent-files .selector',timeout=8000);p.wait_for_timeout(450)
 def state():
  return p.evaluate("""()=>{let modal=document.querySelector('.modal .torrent-files').closest('.modal'),box=modal.querySelector('.modal__content'),old=document.querySelector('.activity--active .explorer__files'),one=box.querySelector('.torrent-serial,.torrent-file'),f=e=>{let s=getComputedStyle(e);return {bg:s.backgroundColor,blur:s.getPropertyValue('backdrop-filter')||s.getPropertyValue('-webkit-backdrop-filter')||'none',opacity:s.opacity,visibility:s.visibility,filter:s.filter,transform:s.transform,animation:s.animationName,cls:e.className}};return {version:Lampa.Manifest.app_version,body:document.body.className,wrap:f(modal),panel:f(box),row:f(one),under:f(old),active:Lampa.Controller.enabled().name,title:modal.querySelector('.modal__title').innerText,rows:box.querySelectorAll('.torrent-serial,.torrent-file').length,stack:[modal,...modal.querySelectorAll('*')].filter(e=>f(e).blur!=='none').map(e=>e.className),counts:__test}}""")
 a=state();print('MODAL',json.dumps(a,ensure_ascii=False),flush=True)
 label=os.environ.get('LABEL',C);p.screenshot(path=str(D/('files-'+label+'.png')))
 if not OLD:
  assert p.evaluate("getComputedStyle(triggerRow.querySelector('.torrent-item__title')).visibility==='hidden' && getComputedStyle(document.querySelector('.head')).visibility==='hidden'")
  assert a['active']=='modal' and a['under']['visibility']=='hidden' and a['rows']==12
  assert a['row']['blur']=='none' and ('blur(' in a['panel']['blur'] if C=='glass' else a['panel']['blur']=='none')
  assert len(a['stack'])==(1 if C=='glass' else 0),a['stack']
  assert a['counts']['opens']==1 and a['counts']['files']==1 and not a['counts']['played']
  p.keyboard.press('ArrowDown');p.wait_for_timeout(100)
  assert p.evaluate("!!document.querySelector('.modal .torrent-files .selector.focus')")
  # Measure real composited blur, not just CSS.supports/computed style. The
  # temporary diagnostic pattern lives below this one modal, never in the app.
  if C=='glass':
   p.evaluate("""()=>{let n=document.createElement('div');n.id='tvd-test-pattern';n.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:49;background:repeating-linear-gradient(90deg,black 0px,black 4px,white 4px,white 8px)';document.body.appendChild(n);}""");p.wait_for_timeout(150)
   area=p.locator('.modal .modal__head').bounding_box();x=int(area['x']+area['width']*.45);y=int(area['y']+area['height']*.48)
   def sigma():
    pic=Image.open(io.BytesIO(p.screenshot())).convert('L');return round(ImageStat.Stat(pic.crop((x,y,x+96,y+3))).stddev[0],3)
   live=sigma()
   p.evaluate("""()=>{let e=document.querySelector('.modal__content');for(let prop of ['backdrop-filter','-webkit-backdrop-filter'])e.style.setProperty(prop,'none','important');}""");p.wait_for_timeout(120)
   disabled=sigma();print('RASTER live filter vs off (luma deviation):',live,disabled,flush=True)
   p.evaluate("""()=>{let e=document.querySelector('.modal__content');for(let prop of ['backdrop-filter','-webkit-backdrop-filter'])e.style.removeProperty(prop);document.querySelector('#tvd-test-pattern').remove();}""")
   assert disabled>12,(live,disabled)
   if live>=disabled*.45:
    # Some headless software WebKit compositors advertise both filter names
    # without rasterizing backdrop-filter at all. Distinguish such engines from
    # a real regression where ordinary backdrop filtering works but Files does not.
    ref=p.context.new_page()
    try:
     ref.set_content('<style>body{margin:0;background:repeating-linear-gradient(90deg,black 0px,black 4px,white 4px,white 8px)}#probe{position:fixed;inset:30px;background:rgba(22,24,30,.5);-webkit-backdrop-filter:blur(22px);backdrop-filter:blur(22px)}</style><div id="probe"></div>');ref.wait_for_timeout(120)
     def reference_sigma():
      im=Image.open(io.BytesIO(ref.screenshot())).convert('L');return round(ImageStat.Stat(im.crop((180,180,360,185))).stddev[0],3)
     regular=reference_sigma();ref.locator('#probe').evaluate("e=>{e.style.setProperty('backdrop-filter','none');e.style.setProperty('-webkit-backdrop-filter','none')}");ref.wait_for_timeout(120);off=reference_sigma()
     print('INDEPENDENT unthemed filter vs off (luma deviation):',regular,off,flush=True)
     assert off>12 and regular>=off*.85,('blur works in this engine but not in Files',regular,off,live,disabled)
     print('NATIVE_RENDERER_WITHOUT_PIXEL_BACKDROP: fallback readability only; do not claim visual blur on this renderer.',flush=True)
    finally:ref.close()

  # A separate native modal may temporarily be above Files, including on Back.
  p.evaluate("""()=>Lampa.Modal.open({title:'Контрольное окно',size:'small',html:$('<div class="selector">Закрыть</div>'),onBack:()=>Lampa.Modal.close()})""");p.wait_for_timeout(100)
  assert p.evaluate("!!document.querySelector('.modal.hide .torrent-files') && getComputedStyle(triggerRow).visibility==='hidden'")
  p.keyboard.press('Escape');p.wait_for_timeout(130)
  assert p.evaluate("!!document.querySelector('.modal:not(.hide) .torrent-files') && getComputedStyle(triggerRow).visibility==='hidden'")
 p.keyboard.press('Escape');p.wait_for_timeout(500)
 back=p.evaluate("""()=>({route:Lampa.Activity.active().component,c:Lampa.Controller.enabled().name,restored:getComputedStyle(document.querySelector('.activity--active .explorer__files')).visibility,focus:triggerRow.classList.contains('focus'),y:triggerRow.getBoundingClientRect().y,modal:!!document.querySelector('.modal .torrent-files')})""")
 print('BACK',y0,back,'errors',errors,flush=True)
 assert back['route']=='torrents' and back['c']=='content' and back['restored']=='visible' and not back['modal'] and back['focus'] and abs(back['y']-y0)<2 and not errors
 p.keyboard.press('Escape');p.wait_for_timeout(350)
 assert p.evaluate("Lampa.Activity.active().component==='full' && !document.body.classList.contains('tvd-torrent-files-open')")
 print('PASS',label,'engine',p.context.browser.browser_type.name,'version',p.context.browser.version,flush=True)
run(go,viewport=(1280,720),touch=os.getenv('INPUT')=='touch',engine=os.getenv('BLUR_TEST_ENGINE','chromium'))

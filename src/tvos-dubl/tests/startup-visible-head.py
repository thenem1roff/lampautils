"""Frame-level native boot: observe header *before* active page as well as native card layout.
This uses the native plugin load path, fixture catalogue and optional Electron UA only;
it does not alter application startup or delay the startup loader."""
from native import *
import native
def run_case(source,start,viewport):
 url='https://thenem1roff.github.io/lampautils/lampa-tv-os-glass-duplicate.js'
 runtime=Path(os.environ.get('PLUGIN',str(R/'lampa-tv-os-glass-duplicate.js'))).read_bytes()
 art='<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900"><rect width="100%" height="100%" fill="#567894"/></svg>'
 seed=native.fx.replace("const source='cub'","const source='"+source+"'")
 if start=='last':seed+='\nlocalStorage.setItem("start_page","last");localStorage.setItem("activity",JSON.stringify({component:"main",source:'+json.dumps(source)+',page:1}));'
 seed+='\nlocalStorage.setItem("plugins",'+json.dumps(json.dumps([{'url':url,'status':1}]))+');'
 if start=='nonmain':seed+='\nlocalStorage.setItem("start_page","mytorrents");'
 if start=='catalog':seed+='\nlocalStorage.setItem("start_page","favorite@history");'
 seed+="""
 window.__rec=[],__go=true;
 function tick(){
  if(!__go)return;
  const vis=e=>e&&e.checkVisibility({opacityProperty:true,visibilityProperty:true})&&e.getBoundingClientRect().width>0;
  let a=document.querySelector('.activity--active'),card=a?.querySelector('.items-line .card:not(.hide)'),loader=a?.querySelector('.activity__loader'),welcome=document.querySelector('.welcome'),head=document.querySelector('.head .head__body');
  let uncover=!vis(welcome)||+getComputedStyle(welcome).opacity<.05,mode=window.Lampa?.Activity?.active()?.component||'';
  __rec.push({t:performance.now(),w:innerWidth,h:innerHeight,ready:!!window.appready,version:window.__LAMPAGLASS_ACTIVE_VERSION__||null,mode,uncover,loader:!!vis(loader),header:!!vis(head),oldHeader:!!vis(head)&&!head.classList.contains('tvd-home-head'),visibleCard:!!vis(card),oldCard:!!vis(card)&&!a.querySelector('.tvd-home-stage'),stage:!!a?.querySelector('.tvd-home-stage'),hit:document.elementFromPoint(innerWidth/2,innerHeight/2)?.className?.toString()||''});
  requestAnimationFrame(tick);
 }requestAnimationFrame(tick);
 """
 with sync_playwright() as pw:
  br=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox','--disable-dev-shm-usage','--disable-background-networking'])
  ctx=br.new_context(viewport=dict(zip(('width','height'),viewport)),user_agent='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36 Electron/38.0.0')
  def route(ro):
   u=urllib.parse.urlsplit(ro.request.url)
   def ret(ct,b,status=200):return ro.fulfill(content_type=ct,body=b,status=status,headers={'Access-Control-Allow-Origin':'*'})
   if ro.request.url.startswith(url):return ret('text/javascript',runtime)
   if 'poster-' in u.path or 'back-' in u.path or 'logo-' in u.path or '/pics/' in u.path:return ret('image/svg+xml',art)
   f=(APP/(u.path.lstrip('/') or 'index.html')).resolve()
   if u.hostname=='lab.test' and APP in f.parents and f.is_file():return ret(mimetypes.guess_type(str(f))[0] or 'application/octet-stream',f.read_bytes())
   return ret('application/json','[]' if 'blacklist' in u.path or 'black_list' in u.path else '{}',404)
  ctx.route('**/*',route);ctx.add_init_script(seed);pg=ctx.new_page();err=[];pg.on('pageerror',lambda e:err.append(str(e)))
  shots=[]
  if os.environ.get('SCREENCAST'):
   cdp=ctx.new_cdp_session(pg)
   def image_frame(ev):
    shots.append((ev['metadata'].get('timestamp',0),ev['data']))
    cdp.send('Page.screencastFrameAck',{'sessionId':ev['sessionId']})
   cdp.on('Page.screencastFrame',image_frame)
   cdp.send('Page.startScreencast',{'format':'jpeg','quality':82,'maxWidth':1280,'maxHeight':720,'everyNthFrame':1})
  pg.goto('http://lab.test/' ,wait_until='domcontentloaded');pg.wait_for_function('window.appready===true',timeout=20000)
  if start in ('nonmain','catalog'):
   pg.wait_for_function("Lampa.Activity.active()?.component==="+json.dumps('mytorrents' if start=='nonmain' else 'favorite'));pg.wait_for_timeout(650)
  else:
   pg.wait_for_selector('.activity--active .items-line .card',timeout=12000);pg.wait_for_timeout(650)
  pg.wait_for_function("()=>{let e=document.querySelector('.welcome');return !e||!e.checkVisibility({opacityProperty:true,visibilityProperty:true})||parseFloat(getComputedStyle(e).opacity)<.05}",timeout=12000)
  pg.wait_for_timeout(250)
  if start=='resize':
   pg.set_viewport_size({'width':1280,'height':720});pg.wait_for_timeout(600)
  rec=pg.evaluate("()=>{__go=false;return __rec}")
  assert not err,err
  exposed=[f for f in rec if f['uncover'] and f['w']>=768 and f['w']>f['h']]
  # Native home might not yet be selected; then the display is still booting.
  own=[f for f in exposed if f['version']]
  bad=[f for f in own if f['oldHeader'] and f['mode'] in ('','main')]
  badcard=[f for f in own if f['oldCard'] and not f['loader'] and f['mode']=='main']
  metrics={'source':source,'start':start,'viewport':viewport,'frames':len(rec),'own':len(own),'badHeader':len(bad),'badCards':len(badcard),'noActiveHeader':sum(f['mode']=='' for f in bad),'nativeFinal':rec[-1]['mode'],'themeFinal':rec[-1]['stage']}
  print(metrics,flush=True);assert own,metrics
  out=os.environ.get('STARTUP_OUT')
  if out:
   o=Path(out);o.mkdir(exist_ok=True,parents=True);name=source+'-'+start;(o/(name+'.json')).write_text(json.dumps(rec));pg.screenshot(path=str(o/(name+'.png')))
   if shots:
    import base64
    origin=pg.evaluate('performance.timeOrigin')
    cdp.send('Page.stopScreencast')
    target=(bad[len(bad)//2] if bad else next((f for f in own if f['header'] and f['uncover']),own[0]))['t']
    near=min(shots,key=lambda x:abs(x[0]*1000-origin-target))
    (o/(name+'-boot-frame.jpg')).write_bytes(base64.b64decode(near[1]))
    print('screencast matched',round(near[0]*1000-origin-target,1),'ms',len(shots),'frames',flush=True)
  if start=='nonmain':assert rec[-1]['mode']=='mytorrents' and not rec[-1]['stage'] and rec[-1]['oldHeader']
  elif start=='catalog':assert rec[-1]['mode']=='favorite' and not rec[-1]['stage'] and not rec[-1]['oldHeader'] and not bad,metrics
  else:
   assert rec[-1]['stage'],metrics
   if not os.environ.get('REPORT_ONLY'):assert not bad and not badcard,metrics
  br.close()
if __name__=='__main__':
 import sys
 for src,start,v in [('cub','main',(1280,720)),('tmdb','main',(1280,720)),('cub','last',(3440,1440)),('cub','nonmain',(1280,720)),('cub','catalog',(1280,720)),('cub','resize',(640,480))]:
  if not sys.argv[1:] or start in sys.argv[1:]:run_case(src,start,v)

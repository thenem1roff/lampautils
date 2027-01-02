"""Actual native loader, delayed catalogue, first visible frame and reload."""
from pathlib import Path
from native import *
import native
def test(delay):
 url='https://thenem1roff.github.io/lampautils/lampa-tv-os-glass-duplicate.js'
 runtime=Path(os.environ.get('PLUGIN',str(R/'lampa-tv-os-glass-duplicate.js'))).read_bytes()
 art='<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><rect width="100%" height="100%" fill="#567894"/></svg>'
 seed=native.fx.replace('later(ok,rows());',f'setTimeout(()=>ok(rows()),{delay});')+'\nlocalStorage.setItem("plugins",'+json.dumps(json.dumps([{'url':url,'status':1}]))+');'
 seed+="""
 window.__rec=[],__go=true;
 function tick(){
  if(!__go)return;
  let a=document.querySelector('.activity--active'),body=a?.querySelector('.activity__body'),card=a?.querySelector('.items-line .card:not(.hide)'),welcome=document.querySelector('.welcome');
  let loading=a?.classList.contains('activity--load'),head=document.querySelector('.head .head__body');
  let uncovered=!welcome||getComputedStyle(welcome).display==='none'||getComputedStyle(welcome).visibility==='hidden'||+getComputedStyle(welcome).opacity<.05;
  if(window.appready&&a){
   let visible=!!card&&body&&+getComputedStyle(body).opacity>.02&&!loading;
   __rec.push({t:performance.now(),loading,visible,uncovered,old:visible&&!a.querySelector('.tvd-home-stage'),headerOld:!!head&&!head.classList.contains('tvd-home-head'),mode:Lampa.Activity.active()?.component});
  }requestAnimationFrame(tick);
 }requestAnimationFrame(tick);
 """
 with sync_playwright() as pw:
  br=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox','--disable-dev-shm-usage','--disable-background-networking'])
  ctx=br.new_context(viewport={'width':1280,'height':720})
  def route(ro):
   u=urllib.parse.urlsplit(ro.request.url)
   def ret(ct,b,status=200):return ro.fulfill(content_type=ct,body=b,status=status,headers={'Access-Control-Allow-Origin':'*'})
   if ro.request.url.startswith(url):return ret('text/javascript',runtime)
   if 'poster-' in u.path or 'back-' in u.path or 'logo-' in u.path or '/pics/' in u.path:return ret('image/svg+xml',art)
   f=(APP/(u.path.lstrip('/') or 'index.html')).resolve()
   if u.hostname=='lab.test' and APP in f.parents and f.is_file():return ret(mimetypes.guess_type(str(f))[0] or 'application/octet-stream',f.read_bytes())
   return ret('application/json','{}',404)
  ctx.route('**/*',route);ctx.add_init_script(seed);pg=ctx.new_page();err=[];pg.on('pageerror',lambda e:err.append(str(e)))
  pg.goto('http://lab.test/',wait_until='domcontentloaded');pg.wait_for_function('window.appready===true',timeout=20000)
  pg.wait_for_selector('.activity--active:not(.activity--load) .tvd-home-scene',timeout=15000)
  pg.wait_for_timeout(650)
  # A genuine main replacement must keep its native loading state until the
  # first complete custom frame, rather than a stale preceding activity.
  pg.evaluate("()=>{let a=Lampa.Activity.active();Lampa.Activity.replace({component:'main',source:'cub',title:a.title,page:1})}")
  pg.wait_for_selector('.activity--active:not(.activity--load) .tvd-home-scene',timeout=15000);pg.wait_for_timeout(1100)
  rec=pg.evaluate("()=>{__go=false;return __rec}")
  assert not err,err
  stats={k:sum(bool(x[k]) for x in rec) for k in ('visible','old','loading','headerOld')};stats['uncoveredVisible']=sum(bool(x['visible'] and x['uncovered']) for x in rec)
  print(delay,stats,'frames',len(rec),'first',rec[:3],'last',rec[-3:],flush=True)
  assert stats['visible'] and stats['uncoveredVisible'] and not stats['old'] and not stats['headerOld'],stats
  assert rec[-1]['mode']=='main'
  br.close()
if __name__=='__main__':test(2000)

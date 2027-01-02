from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re,os,mimetypes,urllib.parse,time
R=Path(__file__).resolve().parents[1]
APP=Path(os.environ['LAMPA_ROOT']).resolve()
fx=(R/'fixture.js').read_text()
def run(fn,viewport=(1280,720),settings={},touch=False,engine="chromium"):
 with sync_playwright() as pw:
  b=pw.webkit.launch(executable_path=os.getenv('WEBKIT_HEADLESS')) if engine=='webkit' else pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'), args=['--no-sandbox','--disable-dev-shm-usage'])
  ctx=b.new_context(viewport=dict(zip(('width','height'),viewport)),has_touch=touch)
  def route(ro):
   u=urllib.parse.urlsplit(ro.request.url)
   if 'poster-' in u.path or 'back-' in u.path or '/pics/' in u.path or 'logo-' in u.path:
    return ro.fulfill(content_type='image/svg+xml',body='<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><rect width="100%" height="100%" fill="#567894"/></svg>')
   f=(APP/(u.path.lstrip('/') or 'index.html')).resolve()
   if u.hostname=='lab.test' and (APP) in f.parents and f.is_file():return ro.fulfill(content_type=mimetypes.guess_type(str(f))[0] or 'application/octet-stream',body=f.read_bytes())
   return ro.fulfill(status=404,content_type='application/json',body='{}',headers={'Access-Control-Allow-Origin':'*'})
  ctx.route('**/*',route);pg=ctx.new_page()
  pg.add_init_script('Object.entries('+json.dumps(settings)+').forEach(([k,v])=>localStorage.setItem(k,v));\n'+fx)
  pg.goto('http://lab.test/',wait_until='domcontentloaded');pg.wait_for_function('window.appready===true',timeout=20000);pg.wait_for_selector('.items-line .card:not(.hide)',state='attached',timeout=10000);pg.wait_for_timeout(500);fn(pg);b.close()
if __name__=='__main__':
 run(lambda p:print(p.evaluate("""()=>{let a=Lampa.Activity.active(),host=document.querySelector('.activity--active'),card=host.querySelector('.card'); let h=[];for(let n=card;n&&n!==document.body;n=n.parentNode){let r=n.getBoundingClientRect();h.push([n.className,r.y,r.height, n.scrollTop])};return {version:Lampa.Manifest.app_version,a:Object.keys(a),ctrl:Lampa.Controller.enabled().name,head:document.querySelector('.head__body').innerHTML.slice(0,4800),actions:[...document.querySelectorAll('.menu__item')].map(e=>[e.dataset.action,e.textContent.trim()]), hierarchy:h,child:host.outerHTML.slice(0,1100), img:Lampa.Api.img('/file.png','w1280'),apis:Object.keys(Lampa.Api.sources.cub)}}""")))

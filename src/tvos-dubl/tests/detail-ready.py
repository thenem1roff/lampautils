"""Native Full snapshot readiness. Local delayed assets and CUB results only."""
from native import R,APP,fx
from playwright.sync_api import sync_playwright
import mimetypes
import os,json,time,threading,urllib.parse
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer

class AssetServer(BaseHTTPRequestHandler):
 def do_GET(self):
  # The first visit is deliberately slow. All requests remain in localhost.
  delay=int(urllib.parse.urlsplit(self.path).path.split('/')[1]);time.sleep(delay/1000)
  data=b'<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450"><rect width="100%" height="100%" fill="#567894"/></svg>'
  try:
   self.send_response(200);self.send_header('Content-Type','image/svg+xml');self.send_header('Cache-Control','max-age=300');self.end_headers();self.wfile.write(data)
  except (ConnectionResetError,BrokenPipeError):pass
 def log_message(self,*a):pass

server=ThreadingHTTPServer(('127.0.0.1',0),AssetServer)
threading.Thread(target=server.serve_forever,daemon=True).start()
host='http://127.0.0.1:'+str(server.server_port)

def check(p):
 errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
 p.evaluate('''host=>{
  const api=Lampa.Api.sources.cub,list=api.list,full=Lampa.Api.full;
  window.__testHost=host;window.__rates=[];window.__assetFrames={};
  api.list=function(o,ok,no){if(o.url==='search/movie'){
   const title=decodeURIComponent(o.query||''),n=Number(title.split(' ').pop());
   if(n>=100&&n<=103){const req=performance.now(),data={id:900000+n,title,original_title:title,media_type:'movie',source:'cub',imdb_rating:8.1+n%2/10,kp_rating:8.7};__rates.push([n,'started',req]);
    setTimeout(()=>{__rates.push([n,'done',performance.now()]);ok({results:[data]})},n===102?6500:n===100?1500:700);return;}
  }return list.apply(this,arguments)};
  Lampa.Api.full=(o,ok,no)=>full(o,d=>{
    const n=d.movie.id-900000;if(n>=100&&n<=103){d.movie.source='tmdb';delete d.movie.imdb_rating;delete d.movie.kp_rating;const late=n===102;
      delete d.movie.backdrop_path;d.movie.background_image=host+'/'+(late?6500:350)+'/bg-'+n+'.svg';
      d.movie.logo_path=host+'/'+(late?6800:500)+'/logo-'+n+'.svg';d.movie.images={logos:[{iso_639_1:'ru',file_path:d.movie.logo_path}]};
      d.movie.genres=[{id:18,name:'драма'},{id:35,name:'комедия'}];d.movie.runtime=112;d.movie.overview='Описание тестовой карточки '+n;
    }ok(d)},no);
  function visible(el){return !!(el&&el.offsetWidth&&el.offsetHeight&&getComputedStyle(el).visibility!=='hidden'&&getComputedStyle(el).display!=='none')}
  function sample(){let a=Lampa.Activity.active(),page=document.querySelector('.activity--active:not(.activity--load)'),h=page?.querySelector('.full-start-new');if(!h||a.component!=='full')return null;
    let logo=h.querySelector('.tvd-detail-info .tvd-home-logo'),title=h.querySelector('.tvd-detail-info .tvd-home-title-text'),fact=h.querySelector('.tvd-detail-info .tvd-home-facts'),head=h.querySelector('.tvd-detail-info .tvd-home-date'),rate=h.querySelector('.tvd-detail-info .tvd-home-ratings'),overview=h.querySelector('.tvd-detail-info .tvd-home-overview'),bg=page.querySelector('.full-start__background'),bar=h.querySelector('.full-start-new__buttons');
    return {n:a.id-900000,feature:h.matches('.tvd-feature'),pending:h.matches('.tvd-detail-pending'),title:visible(title),logo:visible(logo),fact:visible(fact),head:visible(head),scores:visible(rate)?[...rate.querySelectorAll('.tvd-home-rate')].filter(visible).map(x=>x.textContent.trim()):[],overview:visible(overview),bg:visible(bg),buttons:[...bar?.querySelectorAll('.selector')||[]].filter(visible).length,focus:[...bar?.querySelectorAll('.focus')||[]].filter(visible).length,body:page.querySelector('.activity__body')?.style.opacity,t:performance.now()};
  }
  window.__sample=sample;
  function frame(){let s=sample();if(s&&s.n>=100&&s.n<=103){let key=String(s.n);(__assetFrames[key] ||= []).push(s)}requestAnimationFrame(frame)}requestAnimationFrame(frame);
  window.__open=n=>{let movie=Object.assign({},__qaCard(0),{id:900000+n,title:'Тест '+n,original_title:'Тест '+n,source:'tmdb'});delete movie.imdb_rating;delete movie.kp_rating;Lampa.Activity.push({component:'full',id:movie.id,method:'movie',source:'tmdb',card:movie,title:movie.title})};
 }''',host)
 p.add_script_tag(path=str(R/'lampa-tv-os-glass-duplicate.js'))
 p.wait_for_selector('.activity--active .tvd-home-shelf');p.wait_for_timeout(350)
 def open_card(n):
  p.evaluate('n=>{__assetFrames[String(n)]=[];__open(n)}',n)
  p.wait_for_selector('.activity--active:not(.activity--load) .tvd-feature',state='visible')
  p.wait_for_selector('.activity--active .tvd-feature.tvd-detail-pending',state='attached',timeout=2000)
 def finish(timeout=7000):
  p.wait_for_function("()=>{let s=__sample();return s&&!s.pending&&s.feature}",timeout=timeout)
  p.wait_for_timeout(100)
  return p.evaluate('__sample()')
 def verify(n):
  sequence=p.evaluate('n=>__assetFrames[String(n)]',n)
  early=[s for s in sequence if s['pending']]
  end=[s for s in sequence if not s['pending']]
  assert early and end and all(f['feature'] for f in sequence),sequence[:5]
  assert all(f['buttons']>=1 and not (f['title'] or f['logo'] or f['head'] or f['fact'] or f['overview'] or f['bg'] or f['scores']) for f in early),early[:3]
  assert all(f['buttons']>=1 and f['title']!=f['logo'] and f['head'] and f['fact'] and f['overview'] for f in end),end[:3]
  for field in ('title','logo','head','fact','scores','overview','bg'):
   assert all(f[field]==end[0][field] for f in end),(field,end[0],end[-1])
  return {'pendingFrames':len(early),'committedFrames':len(end),'waitMs':round(end[0]['t']-early[0]['t'],1),'final':end[-1]}
 def back():
  p.keyboard.press('Escape');p.wait_for_function("Lampa.Activity.active().component==='main'");p.wait_for_timeout(300)
 open_card(100);s=finish();assert len(s['scores'])==3 and s['logo'] and s['bg'],s
 report={'ready':verify(100)};back()
 # Real native Escape must navigate when visual readiness is outstanding.
 open_card(101);p.wait_for_function("__rates.some(r=>r[0]===101&&r[1]==='started')");pending=p.evaluate('__sample()');assert pending['pending'] and pending['buttons']>=1,pending
 back();assert p.locator('.activity--active .tvd-detail-loading').count()==0
 open_card(103);s=finish();assert len(s['scores'])==3 and s['logo'] and s['bg'],s
 p.wait_for_timeout(300);report['replaced']=verify(103);back()
 open_card(102);s=finish();assert len(s['scores'])==1 and s['title'] and not (s['logo'] or s['bg']),s
 # Delayed image, native background callback, and successful CUB result cannot
 # replace the already committed fallback while this Full remains active.
 p.wait_for_timeout(2100);report['deadline']=verify(102);back()
 assert not errors,errors
 print('PASS',json.dumps(report,ensure_ascii=False),flush=True)
def run():
 # Same-origin delay server avoids private-address CORS failure in current Chrome.
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.environ['CHROMIUM'],args=['--no-sandbox','--disable-dev-shm-usage'])
  ctx=b.new_context(viewport={'width':1280,'height':720})
  def route(ro):
   u=urllib.parse.urlsplit(ro.request.url)
   if str(u.netloc)==host.split('//')[1] and u.path.split('/')[1].isdigit():return ro.continue_()
   if any(x in u.path for x in ('poster-','back-','/pics/','logo-')):
    return ro.fulfill(content_type='image/svg+xml',body='<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><rect width="100%" height="100%" fill="#567894"/></svg>')
   f=(APP/(u.path.lstrip('/') or 'index.html')).resolve()
   if str(u.netloc)==host.split('//')[1] and APP in f.parents and f.is_file():return ro.fulfill(content_type=mimetypes.guess_type(str(f))[0] or 'application/octet-stream',body=f.read_bytes())
   return ro.fulfill(status=404,content_type='application/json',body='{}',headers={'Access-Control-Allow-Origin':'*'})
  ctx.route('**/*',route);p=ctx.new_page();p.add_init_script(fx)
  p.goto(host+'/',wait_until='domcontentloaded');p.wait_for_function('window.appready===true',timeout=20000);p.wait_for_selector('.items-line .card:not(.hide)',state='attached',timeout=10000);p.wait_for_timeout(500)
  check(p);b.close()
try:run()
finally:server.shutdown();server.server_close()

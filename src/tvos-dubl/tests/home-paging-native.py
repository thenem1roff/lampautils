"""Actual official native Lampa main -> append pages, local HTTP fixtures only.
Run with LAMPA_ROOT, CHROMIUM, PLUGIN_FILE; no real user profile or media."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
import json,re,os,mimetypes,urllib.parse,time,io
here=Path(__file__).parent.resolve()
app=Path(os.environ['LAMPA_ROOT']);ch=os.environ['CHROMIUM']
src=os.environ.get('SOURCE','tmdb');mode=os.environ.get('MODE','remote');stand=os.environ.get('STAND','desktop')
WIDTH,HEIGHT=map(int,os.environ.get('VIEW','1280x720').split('x'))
plugin=Path(os.environ['PLUGIN_FILE']).read_text()
if 'function createTVOSHomePaging(' not in plugin:
 needle='function createTVOSRatingEnrichment('
 plugin=plugin.replace(needle,(here/'home-paging.js' if (here/'home-paging.js').exists() else here.parent/'home-paging.js').read_text()+'\n'+needle,1)
 plugin=plugin.replace('modes.home = createTVOSHome(ctx);','ctx.homePaging=createTVOSHomePaging(ctx); modes.home = createTVOSHome(ctx);',1)
 plugin=plugin.replace('if (ctx.ratings) ctx.ratings.enable(on);','if(ctx.homePaging)ctx.homePaging.enable(on); if (ctx.ratings) ctx.ratings.enable(on);',1)
 assert 'ctx.homePaging=createTVOSHomePaging(ctx)' in plugin
stats={'calls':[],'errors':[]}
def card(i,kind='movie'):
 base={'id':770000+i,'media_type':kind,'overview':'Local synthetic metadata','vote_average':6.4,'vote_count':150,
 'popularity':42,'genre_ids':[18,35],'poster_path':'/qa-poster-'+str(i)+'.png','backdrop_path':'/qa-back-'+str(i)+'.png',
 'adult':False,'original_language':'en','logo_path':'/qa-logo-'+str(i)+'.png','genres':[{'id':18,'name':'драма'}],
 'production_countries':[{'iso_3166_1':'US','name':'США'}],'runtime':112,'production_companies':[]}
 if kind=='movie':base.update(title='Local movie '+str(i),original_title='Local movie '+str(i),release_date='2015-03-01')
 else:base.update(name='Local series '+str(i),original_name='Local series '+str(i),first_air_date='2015-03-01',number_of_seasons=2,number_of_episodes=12)
 return base
def batch(method,page,provider):
 kind='tv' if '/tv' in method or method.startswith('tv/') else 'movie'
 if page<1:page=1
 n=(page-1)*20
 salt=(sum(ord(x) for x in method)%500)*1000
 return {'page':page,'total_pages':40,'total_results':800,'results':[card(salt+i,kind) for i in range(n,n+20)]}
def image(p):
 im=Image.new('RGB',(320,480) if 'poster' in p else (800,400), (46,80,115))
 b=io.BytesIO();im.save(b,'PNG');return b.getvalue()
settings={'language':'ru','source':src,'platform':'browser','input_type':'keyboard','navigation_type':'head','start_page':'main','activity':'[]','glass_style':'true','glass_opacity':'easy','proxy_tmdb':'false','background':'true','light_version':'false','autoplay':'false','parser_use':'false','recomends_list':'[]','animation':'false'}
for pref in ['appletv_agnative_','appletv_agnative_duplicate_']:
 settings.update({pref+'perf_mode':'custom',pref+'perf_mode_setup':'external',pref+'perf_mode_seeded':'true',pref+'catalog_source_initialized':'true',pref+'graphics_base':'common',pref+'graphics_panel_blur':'low',pref+'home_mode':'cinema',pref+'topnav_enabled':'on'})
if mode=='mouse':settings['navigation_type']='mouse'
if stand=='tv':settings['platform']='tizen'
url='https://thenem1roff.github.io/lampautils/lampa-tv-os-glass-duplicate.js'
settings['plugins']=json.dumps([{'name':'QA theme','url':url,'status':1}])
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=ch,args=['--no-sandbox','--disable-dev-shm-usage','--disable-background-networking'])
 cx=br.new_context(viewport={'width':WIDTH,'height':HEIGHT},locale='ru-RU',has_touch=(mode=='touch'))
 pg=cx.new_page();pg.on('pageerror',lambda e:stats['errors'].append(str(e)))
 def route(ro,req):
  u=urllib.parse.urlsplit(req.url);p=urllib.parse.unquote(u.path);h=u.hostname or '';query=urllib.parse.parse_qs(u.query)
  def serve(body,ct='application/json',status=200):
   return ro.fulfill(status=status,content_type=ct,body=body if isinstance(body,(str,bytes)) else json.dumps(body,ensure_ascii=False),headers={'Access-Control-Allow-Origin':'*'})
  if req.url.startswith(url):return serve(plugin,'application/javascript')
  if any(k in p for k in ('qa-poster-','qa-back-','qa-logo-')):return serve(image(p),'image/png')
  f=(app/(p.lstrip('/') or 'index.html')).resolve()
  if h=='lampa.test' and f.is_relative_to(app.resolve()) and f.is_file():return serve(f.read_bytes(),mimetypes.guess_type(str(f))[0] or 'application/octet-stream')
  if 'blacklist' in p or 'black_list' in p:return serve([])
  if h.startswith('tmdb.') or 'themoviedb.org' in h:
   provider='tmdb' if 'themoviedb.org' in h else 'cub'
   method=p.strip('/');method=method[2:] if method.startswith('3/') else method
   num=int(query.get('page',['1'])[0])
   stats['calls'].append({'provider':provider,'method':method,'page':num,'sort':query.get('sort',[''])[0]})
   if method in ('blocked','lgbt.json'):return serve([])
   m=re.fullmatch(r'(movie|tv)/(\d+)',method)
   if m:
    k,i=m.groups();return serve(card(int(i)-770000,k))
   if re.fullmatch(r'(movie|tv)/\d+/(credits|similar|videos|reviews|recommendations)',method):return serve({'cast':[],'crew':[]} if method.endswith('credits') else {'results':[]})
   if method.startswith('genre/'):return serve({'genres':[{'id':18,'name':'драма'},{'id':35,'name':'комедия'}]})
   if method.startswith('search/'):return serve({'results':[],'page':1,'total_pages':1})
   if method.startswith('person/'):return serve({'results':[]})
   if method.startswith('configuration'):return serve({'images':{'secure_base_url':'http://lampa.test/'}})
   if num>1:time.sleep(.12)
   return serve(batch(method,num,provider))
  if '/api/' in p:return serve({'results':[],'result':[]})
  return serve({},status=404)
 cx.route('**/*',route);cx.add_init_script('Object.entries('+json.dumps(settings,ensure_ascii=False)+').forEach(([k,v])=>localStorage.setItem(k,v));')
 pg.goto('http://lampa.test/',wait_until='domcontentloaded');pg.wait_for_function('window.appready===true',timeout=20000)
 pg.wait_for_selector('.activity--active .tvd-home-shelf .card',timeout=15000)
 pg.wait_for_timeout(1200);pg.evaluate("Lampa.Controller.toggle('content')");pg.wait_for_timeout(500)
 pg.evaluate("""()=>{window.__pace=[];window.__watchPage=true;let now=performance.now(),previous=null;function watch(t){if(!__watchPage)return;let a=Lampa.Activity.active(),line=a?.activity?.component?.items?.[0],n=line?.items?.length||0;
 __pace.push([Math.round(t-now),n,line===previous&&a?.component==='main']);previous=line;now=t;requestAnimationFrame(watch)}requestAnimationFrame(watch);}""")
 def snap(label):
  x=pg.evaluate("""()=>{let a=Lampa.Activity.active(),line=a?.activity?.component?.items?.[0],f=line?.last;
 let pos=line?.scroll?.vieport(),items=line?.items||[],r=line?.html?.getBoundingClientRect(),native=line?.data;
 return {route:a?.component,source:a?.source,controller:Lampa.Controller.enabled()?.name,tv:line?.tv,title:native?.title,url:native?.url,active:line?.active,focus:f?.card_data?.id??null,lastClass:f?.className,view:pos,items:items.length,results:native?.results?.length,ids:native?.results?.map(x=>x.id),hasMore:!!line?.more,moreLast:items.at(-1)===line?.more,moreDomLast:line?.scroll?.body(true)?.lastElementChild===line?.more?.html,max:line?.__tvdHomePage106?.max,heap:performance.memory?.usedJSHeapSize,dom:line?.html?.querySelectorAll('*')?.length,images:line?.html?.querySelectorAll('img.card__img[src]')?.length}}""")
  x['requests']=[c for c in stats['calls'] if c['page']>1];print(label,{k:v for k,v in x.items() if k!='ids'},flush=True);return x
 initial=snap('initial');assert initial['results']==20
 def swipe():
  if mode=='mouse':
   pg.mouse.move(WIDTH*.85,HEIGHT*.85);pg.mouse.down()
   for i in range(1,17):pg.mouse.move(WIDTH*(.85-.74*i/16),HEIGHT*.85);pg.wait_for_timeout(16)
   pg.mouse.up()
  else:
   client=cx.new_cdp_session(pg)
   client.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':1100,'y':610}]})
   for i in range(1,13):
    client.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':1100-950*i/12,'y':610}]});pg.wait_for_timeout(25)
   client.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});client.detach()
 if mode=='remote':
  for i in range(int(os.environ.get('RIGHTS','45'))):
   pg.keyboard.press('ArrowRight');pg.wait_for_timeout(80)
   if i in (15,23,39,79,119,159):snap('right-'+str(i))
 else:
  for i in range(int(os.environ.get('SWIPES','11'))):swipe();pg.wait_for_timeout(220)
 pg.wait_for_timeout(800);end=snap('loaded-right')
 assert end['results']>=47,end
 assert len(set(end['ids']))==len(end['ids']),end
 assert end['moreLast'] and end['moreDomLast'],end
 for n in (2,3):assert sum(x['page']==n and x['method']==initial['url'].split('?')[0] for x in end['requests'])==1,(n,end)
 # Reverse still works; native full route retains selected exact card.
 if mode=='remote' and not os.environ.get('STRESS'):
  for i in range(5):pg.keyboard.press('ArrowLeft');pg.wait_for_timeout(90)
  before=snap('left')
  assert before['active']<end['active'],(before,end)
  pg.keyboard.press('Enter');pg.wait_for_function("Lampa.Activity.active()?.component==='full'",timeout=6000)
  assert pg.evaluate("Lampa.Activity.active().id")==before['focus']
  pg.keyboard.press('Escape');pg.wait_for_function("Lampa.Activity.active()?.component==='main'",timeout=6000);pg.wait_for_timeout(800)
  after=snap('back');assert after['results']==before['results'] and after['focus']==before['focus'],(before,after)
 pace=pg.evaluate("()=>{__watchPage=false;return __pace}")
 appends=[(dt,b[1]-a[1]) for a,b in zip(pace,pace[1:]) for dt in [b[0]] if b[1]>a[1] and b[2]]
 print('PACE',{'positiveGrowthFrames':len(appends),'maxGrowthPerFrame':max((n for dt,n in appends),default=0),'maxGrowthFrameMs':max((dt for dt,n in appends),default=0),'errors':stats['errors']},flush=True)
 if os.environ.get('WIDE_STRESS'):
  assert end['results']>=100 and abs(end['view']['position'])>30000 and end['max']>=240,end
  print('WIDE desktop native drag >30k physical offset PASS',flush=True)
 if os.environ.get('STRESS'):
  assert end['results']>=120,end
  # The native More remains an ordinary real fallback at the physical
  # scroll limit, with no synthetic replacement or wrong source.
  pg.wait_for_timeout(300)
  m=pg.locator('.activity--active .tvd-home-shelf .card-more').first
  m.evaluate("e=>Lampa.Utils.trigger(e,'hover:enter')")
  pg.wait_for_function("Lampa.Activity.active()?.component==='category_full'",timeout=6000)
  meta=pg.evaluate("()=>[Lampa.Activity.active().source,Lampa.Activity.active().url]")
  assert meta==[src,initial['url']],meta
  print('LIMIT NATIVE MORE PASS',meta,flush=True)
 assert not stats['errors'],stats['errors']
 br.close()

"""Native Lampa integration. Replay an anonymous public CUB search response with
CUB_PUBLIC_FIXTURE pointing to unmodified JSON for movie «Вне/себя» (238615);
other catalogue routes and images are local fixtures. Set CUB_PUBLIC_LIVE=1 to
fetch the fixed public search using its actual native query and no credentials.
No user/account access.
If CUB_PUBLIC_FIXTURE is unset, routing tests use synthetic search results."""
import os,sys,json,hashlib,time,re,mimetypes,urllib.parse,io,subprocess
from pathlib import Path
from PIL import Image,ImageDraw
from playwright.sync_api import sync_playwright
TESTS=Path(__file__).parent.resolve();REPO=TESTS.parents[2]
Q=Path(os.environ.get('QA_OUT','/tmp/tvos-ratings-native')).resolve();APP=Path(os.environ['LAMPA_ROOT']).resolve();CH=Path(os.environ['CHROMIUM']).resolve()
search_target=[0];source=os.environ.get('SOURCE','cub');channel=os.environ.get('CHANNEL','duplicate')
MODE=os.environ.get('MODE','base')
public_file=os.environ.get('CUB_PUBLIC_FIXTURE');public=json.loads(Path(public_file).read_bytes()) if public_file else None
public_movie=next(x for x in public['results'] if x.get('id')==238615) if public else None
file=REPO/('lampa-tv-os-glass-duplicate.js' if channel=='duplicate' else 'lampa-tv-os-glass.js')
file=Path(os.environ.get('PLUGIN_FILE',str(file)));payload=file.read_bytes();url='https://thenem1roff.github.io/lampautils/'+('lampa-tv-os-glass-duplicate.js' if channel=='duplicate' else 'lampa-tv-os-glass.js')
out=Q/(os.environ.get('LABEL',channel+'-'+source+'-'+MODE));out.mkdir(exist_ok=True,parents=True)
r={'binary':hashlib.sha256(payload).hexdigest(),'plugin':channel,'global':source,'testMode':MODE,'providerCalls':[],'errors':[],'states':{}}
def card(n=0,provider=None,detail=False,kind='movie',complete=True):
 s={'id':770000+n,'media_type':kind,'overview':'Синтетическое локальное описание. Не реальные данные о фильме.','vote_average':6.4,'vote_count':150,'popularity':42,'genre_ids':[18,35],
 'poster_path':'/qa-poster-'+str(n)+'.png','backdrop_path':'/qa-back-'+str(n)+'.png','img':'http://lampa.test/qa-poster-'+str(n)+'.png',
 'adult':False,'original_language':'en','production_companies':[],'spoken_languages':[]}
 if kind=='movie':s.update(title='QA фильм '+str(n),original_title='QA film '+str(n),release_date='2015-03-01')
 else:s.update(name='QA сериал '+str(n),original_name='QA series '+str(n),first_air_date='2015-03-01',number_of_seasons=2,number_of_episodes=12,seasons=[{'season_number':1,'episode_count':6},{'season_number':2,'episode_count':6}])
 if complete:
  s.update(logo_path='/qa-logo-'+str(n)+'.png',genres=[{'id':18,'name':'драма'},{'id':35,'name':'комедия'}],production_countries=[{'iso_3166_1':'US','name':'США'}],runtime=112 if kind=='movie' else None,images={'logos':[{'iso_639_1':'ru','file_path':'/qa-logo-'+str(n)+'.png','width':600,'height':140,'vote_count':12,'vote_average':8}],'backdrops':[],'posters':[]})
 if public and n==0 and kind=='movie':
  for k in ('id','title','original_title','release_date','vote_average'):s[k]=public_movie[k]
 # Native /3/ detail may serve plain TMDB even when accessed via CUB.
 # Never inject IMDb/KP into this detail fixture.
 return s
def batch(provider,kind='movie',recommend=False,search=False):
 # Recommendations come from TMDB. A single genuine selected ID makes the replay deterministic.
 if public and recommend:return {'page':1,'total_pages':1,'results':[card(0,provider,False,'movie',complete=MODE!='thin')]}
 return {'page':1,'total_pages':3,'total_results':60,'results':[card(i,provider,False,kind,complete=MODE!='thin') for i in range(12)]}
def image(p):
 w,h=(500,160) if 'logo' in p else (1280,720) if 'back' in p else (300,450)
 im=Image.new('RGB',(w,h),(46,80,115) if '0.' in p else (100,70,55));d=ImageDraw.Draw(im);d.text((20,h//2),'LOCAL QA',fill='white')
 b=io.BytesIO();im.save(b,'PNG');return b.getvalue()
settings={'language':'ru','source':source,'platform':'browser','input_type':'keyboard','navigation_type':'head','start_page':'main','activity':'[]','glass_style':'true','glass_opacity':'easy','proxy_tmdb':'false','background':'true','light_version':'false','autoplay':'false','parser_use':'false','plugins':json.dumps([{'name':'QA theme','url':url,'status':1}]),'recomends_list':'[]'}
for pref in ['appletv_agnative_','appletv_agnative_duplicate_']:
 settings.update({pref+'perf_mode':'custom',pref+'perf_mode_setup':'external',pref+'perf_mode_pending':'false',pref+'graphics_base':'common',pref+'graphics_panel_blur':'low',pref+'catalog_source_initialized':'true',pref+'home_mode':'cinema',pref+'topnav_enabled':'on',pref+'perf_mode_seeded':'true'})
# Real native Recommendations is seeded only AFTER TMDB.get() receives synthetic response; no direct source injection into card_data.
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=str(CH),args=['--no-sandbox','--disable-dev-shm-usage','--disable-background-networking'])
 cx=br.new_context(viewport={'width':1280,'height':720},locale='ru-RU');pg=cx.new_page();pg.on('pageerror',lambda e:r['errors'].append(str(e)))
 def route(ro,req):
  u=urllib.parse.urlsplit(req.url);p=urllib.parse.unquote(u.path);h=u.hostname or '';query=urllib.parse.parse_qs(u.query)
  def serve(body,ct='application/json',status=200):
   return ro.fulfill(status=status,content_type=ct,body=body if isinstance(body,(str,bytes)) else json.dumps(body,ensure_ascii=False),headers={'Access-Control-Allow-Origin':'*'})
  if req.url.startswith(url):return serve(payload,'application/javascript')
  if any(k in p for k in ('qa-poster-','qa-back-','qa-logo-')):return serve(image(p),'image/png')
  f=(APP/(p.lstrip('/') or 'index.html')).resolve()
  if h=='lampa.test' and f.is_relative_to(APP) and f.is_file():return serve(f.read_bytes(),mimetypes.guess_type(str(f))[0] or 'application/octet-stream')
  if 'blacklist' in p or 'black_list' in p:return serve([])
  if h.startswith('tmdb.') or 'themoviedb.org' in h:
   provider='tmdb' if 'themoviedb.org' in h else 'cub'
   method=p.strip('/');method=method[2:] if method.startswith('3/') else method
   r['providerCalls'].append({'provider':provider,'method':method,'append':query.get('append_to_response',[]),'sort':query.get('sort',[])})
   if method in ('blocked','lgbt.json'):return serve([])
   if re.fullmatch(r'(movie|tv)/(?:770\d\d\d|238615)/recommendations',method):
    k,_,_=method.split('/');return serve(batch(provider,k,recommend=True))
   m=re.fullmatch(r'(movie|tv)/(770\d\d\d|238615)',method)
   if m:
    k,i=m.groups();return serve(card(0 if i=='238615' else int(i)-770000,provider,True,k))
   if re.fullmatch(r'(movie|tv)/(770\d\d\d)/(credits|similar|videos|reviews|recommendations)',method):
    if method.endswith('credits'):return serve({'cast':[],'crew':[]})
    return serve({'results':[]})
   if '/season/' in method:return serve({'episodes':[],'name':'QA'})
   if '/images' in method:return serve({'logos':[],'posters':[],'backdrops':[]})
   if method.startswith('genre/'):return serve({'genres':[{'id':18,'name':'драма'},{'id':35,'name':'комедия'}]})
   if method.startswith('search/'):
    if 'anime' in method:return serve({'results':[],'page':1,'total_pages':1})
    query_text=query.get('query',[''])[0];kind='tv' if '/tv' in method else 'movie'
    if public and query_text==public_movie['title'] and kind=='movie' and provider=='cub':
     if os.environ.get('CUB_PUBLIC_LIVE')=='1':
      # Whitelist the one public title; do not forward the browser's account, URL, headers or keys.
      raw=subprocess.check_output(['curl','-fsSG','--max-time','15','https://tmdb.cub.best/search/movie',
        '--data-urlencode','query='+query_text,'--data-urlencode','email='])
      real=json.loads(raw);assert any(x.get('id')==238615 for x in real['results'])
      r['anonymousLiveSearches']=r.get('anonymousLiveSearches',0)+1
      return serve(real)
     return serve(public)
    target=re.search(r'(\d+)$',query_text);num=int(target.group(1)) if target else search_target[0]
    row=card(num,provider,False,kind,complete=True)
    if provider=='cub' and not public:row.update(imdb_rating=6.5 if kind=='movie' else 8.1,kp_rating=6.9 if kind=='movie' else 8.2)
    return serve({'page':1,'total_pages':1,'total_results':1,'results':[row]})
   if method.startswith('configuration'):return serve({'images':{'secure_base_url':'http://lampa.test/'}})
   if method.startswith('person/'):return serve({'results':[]})
   return serve(batch(provider,'tv' if 'tv' in method else 'movie'))
  if '/api/' in p:
   if '/reactions/' in p:return serve({'results':[],'result':[]})
   if 'metadata' in p:return serve({})
   if 'discuss' in p:return serve({'results':[],'result':[]})
   return serve({'results':[]})
  return serve({},status=404)
 cx.route('**/*',route);cx.add_init_script('Object.entries('+json.dumps(settings,ensure_ascii=False)+').forEach(([k,v])=>localStorage.setItem(k,v));')
 pg.goto('http://lampa.test/',wait_until='domcontentloaded');pg.wait_for_function('window.appready===true',timeout=20000)
 pg.wait_for_timeout(1600)
 ev=pg.evaluate;w=pg.wait_for_timeout;key=pg.keyboard.press
 pg.evaluate("()=>{window.__fullRaw=[];Lampa.Listener.follow('full', e=>{if(e.type==='complite'){let m=e.data?.movie || e.link?.object?.movie;let a=Lampa.Activity.active();window.__fullRaw.push({id:a?.id,source:a?.source,data:m&&[m.vote_average,m.imdb_rating,m.kp_rating]})}})}")
 def snap(k,shot=True):
  v=ev("""()=>{let a=document.querySelector('.activity--active'),f=a?.querySelector('.card.focus'),cd=f?.card_data,sel=document.querySelector('.selector.focus'),meta=Lampa.Activity.active();
   function visible(e){return !!(e&&e.offsetWidth&&e.offsetHeight&&e.checkVisibility({opacityProperty:true,visibilityProperty:true}))}
   let rates=[...(a||document).querySelectorAll('.tvd-home-ratings > *, .glass-home-ratings .full-start__rate,.full-start-new .full-start__rate')].filter(visible).map(x=>[x.className,x.innerText.trim(),x.querySelector('.tvd-rating-mark')?.getAttribute('aria-label')]);
   let full=a?.querySelector('.full-start-new'),row=f?.closest('.items-line');return {scene:meta?.component,activitySource:meta?.source,activityId:meta?.id,control:Lampa.Controller.enabled()?.name,focus:sel?.className,card:cd&&{id:cd.id,source:cd.source,media_type:cd.media_type,tmdb:cd.vote_average,imdb:cd.imdb_rating,kp:cd.kp_rating},row:row?.querySelector('.items-line__title')?.innerText,rates,fullRendered:!!visible(full),body:document.body.className,rows:[...(a||document).querySelectorAll('.items-line__title')].map(x=>x.innerText).slice(0,20)} }""")
  v['calls']=len(r['providerCalls']);r['states'][k]=v
  if shot:pg.screenshot(path=str(out/(k+'.png')))
  print(k,v['scene'],v['row'],v['card'],v['activitySource'],v['rates'],v['calls'],flush=True)
  (out/'results.json').write_text(json.dumps(r,ensure_ascii=False));return v
 def waitmain():pg.wait_for_function("Lampa.Activity.active()?.component==='main' && !!document.querySelector('.activity--active .card')",timeout=12000);w(850);ev("Lampa.Controller.toggle('content')");w(150)
 waitmain();snap('normal-row')
 # Native provider function marks the synthetic results TMDB just like the actual Recommendations scan.
 r['recoSeed']=ev("""()=>new Promise((resolve,reject)=>Lampa.Api.sources.tmdb.get('movie/770999/recommendations',{},data=>{Lampa.Storage.set('recomends_list',data.results);resolve({dataSource:data.source,first:data.results.slice(0,2).map(c=>[c.id,c.source,c.vote_average,c.imdb_rating,c.kp_rating])})},reject))""")
 ev("()=>Lampa.Activity.replace({component:'main',source:Lampa.Storage.field('source'),title:'Главная',page:1,url:''})");waitmain()
 for i in range(9):
  s=snap('walk'+str(i),False)
  if s['row']=='Рекомендуем посмотреть':break
  key('ArrowDown');w(750)
 # No fabricated focus state: actual row's first visible item receives existing hover:focus and Enter.
 if s['row']!='Рекомендуем посмотреть':
  print('Trying actual recommendation row',flush=True)
  r['recoFound']=ev("""()=>{let row=[...document.querySelectorAll('.activity--active .items-line')].find(x=>x.querySelector('.items-line__title')?.innerText==='Рекомендуем посмотреть');let c=row?.querySelector('.card');if(!c)return false;Lampa.Utils.trigger(c,'hover:focus');return true}""")
  w(1100)
 s=snap('recommend-home');
 search_target[0]=0 if s['card']['id']==238615 else s['card']['id']-770000
 ev("()=>Lampa.Utils.trigger(document.querySelector('.activity--active .card.focus'),'hover:enter')");w(1000);snap('recommend-enter',False)
 try:pg.wait_for_function("Lampa.Activity.active()?.component==='full' && !!document.querySelector('.activity--active .full-start-new')",timeout=12000)
 except Exception:
  print('FULL FAILED',r['errors'],r['providerCalls'][-16:],flush=True);snap('recommend-failed');raise
 w(750);snap('recommend-full')
 key('Escape');w(650);snap('back')
 # Actual original Search.open and current source discovery; user input is synthetic.
 pg.evaluate("q=>Lampa.Search.open({input:q})",public_movie['title'] if public else 'QA фильм');pg.wait_for_selector('.search .card',timeout=12000);w(500)
 r['searchSources']=ev("""()=>[...document.querySelectorAll('.search .search-source')].map(e=>[e.className,e.innerText])""")
 searchCard=ev("""()=>{let e=document.querySelector('.search .card');let c=e?.card_data;return c&&[c.id,c.source,c.vote_average,c.imdb_rating,c.kp_rating]}""");r['searchCard']=searchCard
 ev("()=>{let e=document.querySelector('.search .card');if(e)Lampa.Utils.trigger(e,'hover:enter')}");pg.wait_for_function("Lampa.Activity.active()?.component==='full' && !!document.querySelector('.activity--active .full-start-new')",timeout=15000);w(750);snap('search-full')
 (out/'results.json').write_text(json.dumps(r,ensure_ascii=False));print('DONE',r['errors'],flush=True);br.close()
 if os.environ.get('EXPECT_ENRICH')=='1':
  assert not r['errors'],r['errors']
  for n in ('normal-row','recommend-home','recommend-full','back','search-full'):
   assert len(r['states'][n]['rates'])==3,(n,r['states'][n]['rates'])
  assert r['states']['recommend-full']['activitySource']=='tmdb'
  for n in ('normal-row','recommend-home','back'):
   assert r['states'][n]['card']['imdb'] is None and r['states'][n]['card']['kp'] is None, (n,r['states'][n]['card'])
  if public:
   for n in ('normal-row','recommend-home','recommend-full','back','search-full'):
    texts=[x[1] for x in r['states'][n]['rates']]
    assert any(public_movie['imdb_rating'] in x and 'IMDb' in x for x in texts),(n,texts)
    assert any(public_movie['kp_rating'] in x and 'КП' in x for x in texts),(n,texts)
   assert r['states']['recommend-home']['card']['id']==238615
   if os.environ.get('CUB_PUBLIC_LIVE')=='1':assert r.get('anonymousLiveSearches',0)>=1
  queries=[c['method'] for c in r['providerCalls'] if c['provider']=='cub' and c['append']==['images']]
  assert len(queries)==len(set(queries)),queries

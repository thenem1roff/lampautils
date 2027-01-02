"""Independent QA: real native Lampa app and provider routing; offline synthetic data.
Real asynchronous delays (not sync wait in route callbacks). Native catalogue navigation.
"""
import asyncio, json, os, re, io, time, urllib.parse, mimetypes, hashlib, statistics
from pathlib import Path
from collections import Counter
from PIL import Image,ImageDraw
from playwright.async_api import async_playwright
HERE=Path(__file__).parent.resolve(); REPO=HERE.parents[2]; W=Path(os.environ.get('QA_ROOT',str(REPO.parent))).resolve(); Q=Path(os.environ.get('QA_OUT','/tmp/tvos-hero-atomic')).resolve()
APP=Path(os.environ.get('LAMPA_ROOT',str(W/'concept-native'))).resolve()
CH=os.environ.get('CHROMIUM',str(W/'qa-rating/browser/chrome-headless-shell-linux64/chrome-headless-shell'))
PLUGIN=Path(os.environ.get('PLUGIN_FILE',str(REPO/'lampa-tv-os-glass-duplicate.js')))
PAYLOAD=PLUGIN.read_bytes(); SHA=hashlib.sha256(PAYLOAD).hexdigest(); MODE=os.environ.get('MODE','base'); WEAK=os.environ.get('WEAK','0')=='1'; SOURCE=os.environ.get('SOURCE','tmdb'); LEGACY=os.environ.get('LEGACY','0')=='1'; WIDTH,HEIGHT=map(int,os.environ.get('VIEW','1280x720').split('x'))
OUT=Q/(SHA[:12]+'-'+str(json.loads((APP/'assembly.json').read_text())['app_version'])+'-'+SOURCE+'-'+MODE+'-'+(('legacy' if LEGACY else str(WIDTH))+('-weak' if WEAK else '')));OUT.mkdir(exist_ok=True,parents=True)
URL='https://thenem1roff.github.io/lampautils/lampa-tv-os-glass-duplicate.js'
# IDs distinguish both media type and provider-independent identity; episode and
# runtime counts start absent and genre text differs from the native fallback.
# 0-5 real IDs are not accessed: deliberately synthetic.
def card(n,kind='tv',detail=False,provider=None):
 c={'id':880000+n, 'media_type':kind, 'overview':'История '+str(n)+'. Длинное тестовое описание фильма, предоставленное каталогом, не реальная информация.', 'vote_average': 8.6 if n==1 else 6.0+n*.1, 'vote_count':150,'popularity':42,'genre_ids':[80,18,9648] if kind=='tv' else [18,35], 'poster_path':'/qa-poster-'+kind+'-'+str(n)+'.png','backdrop_path':'/qa-back-'+kind+'-'+str(n)+'.png','img':'http://lampa.test/qa-poster-'+kind+'-'+str(n)+'.png','adult':False,'original_language':'en','production_companies':[],'spoken_languages':[],'origin_country':['US']}
 if kind=='tv': c.update(name='QA сериал '+str(n),original_name='QA series '+str(n),first_air_date='2025-03-01')
 else: c.update(title='QA фильм '+str(n),original_title='QA film '+str(n),release_date='2025-03-01')
 if detail:
  c['genres']=[{'id':80,'name':'криминал'},{'id':18,'name':'драма'},{'id':9648,'name':'детектив'}] if kind=='tv' else [{'id':18,'name':'драма'},{'id':35,'name':'комедия'}]
  c['production_countries']=[{'iso_3166_1':'US','name':'США'}]
  if kind=='tv':c.update(number_of_seasons=2,number_of_episodes=20+n, seasons=[{'season_number':1,'episode_count':10},{'season_number':2,'episode_count':10+n}])
  else:c['runtime']=110+n
  if n!=3:
   c['images']={'logos':[{'iso_639_1':'ru','file_path':'/qa-logo-'+kind+'-'+str(n)+'.png','width':600,'height':140,'vote_count':12,'vote_average':8}],'backdrops':[],'posters':[]}
  else:c['images']={'logos':[],'backdrops':[],'posters':[]}
 if SOURCE=='cub' and provider=='cub' and not detail and n==0:c.update(imdb_rating=9,kp_rating=8.5)
 return c

def batch(provider,kind):return {'page':1,'total_pages':1,'total_results':18,'results':[card(n,kind,provider=provider) for n in range(18)]}
IMAGES={}
def image(p):
 if p in IMAGES:return IMAGES[p]
 w,h=(500,160) if 'logo' in p else (1280,720) if 'back' in p else (300,450)
 n=int(re.search(r'-(\d+)\.png',p).group(1));im=Image.new('RGB',(w,h),(40+n*7%190,80+n*5%140,115+n*7%100));d=ImageDraw.Draw(im);d.text((20,h//2),p[1:-4],fill='white');b=io.BytesIO();im.save(b,'PNG');IMAGES[p]=b.getvalue();return IMAGES[p]
PREF='appletv_agnative_duplicate_'; SETTINGS={'language':'ru','tmdb_lang':'ru','source':SOURCE,'platform':'browser','input_type':'keyboard','navigation_type':'head','start_page':'main','activity':'[]','glass_style':'true','glass_opacity':'easy','proxy_tmdb':'false','background':'true','light_version':'false','autoplay':'false','parser_use':'false','plugins':json.dumps([{'name':'QA theme','url':URL,'status':1}]),'recomends_list':'[]',PREF+'perf_mode':'custom',PREF+'perf_mode_setup':'external',PREF+'perf_mode_pending':'false',PREF+'graphics_base':'common',PREF+'graphics_panel_blur':'low',PREF+'catalog_source_initialized':'true',PREF+'home_mode':'cinema',PREF+'topnav_enabled':'on',PREF+'perf_mode_seeded':'true'}
if MODE=='restricted-cache':SETTINGS['adult_content_view']='false'
if LEGACY:SETTINGS.update({PREF+'perf_mode':'min',PREF+'graphics_panel_blur':'off'})
RECORD="""()=>{window.__heroFrames=[];window.__heroRecording=true;window.__heroTransitions=[];window.__lastKey='';var t=performance.now();
function isVis(n){return !!(n&&n.offsetWidth&&n.offsetHeight&&n.checkVisibility({opacityProperty:true,visibilityProperty:true}));}
function snapshot(){var s=document.querySelector('.activity--active .tvd-home-scene'), a=document.querySelector('.activity--active .card.focus');if(!s||!a)return null;
 var fields=s.querySelector('.tvd-home-info'),l=s.querySelector('.tvd-home-logo'),w=s.querySelector('.tvd-home-title-text'),b=s.querySelector('.tvd-home-backdrop'),rates=[];var cs=s.querySelectorAll('.tvd-home-rate');for(var i=0;i<cs.length;i++)if(isVis(cs[i]))rates.push(cs[i].innerText.trim());
 function v(k){var n=s.querySelector('.tvd-home-'+k);return isVis(n)?n.innerText:null;}
 return {id:a.card_data.id,type:a.card_data.media_type,src:a.card_data.source,state:s.getAttribute('data-tvd-state'),info:isVis(fields),word:isVis(w)?w.innerText:null,logo:isVis(l)?l.getAttribute('src'):null,bg:isVis(b)?b.getAttribute('src'):null,date:v('date'),rates:rates,overview:v('overview'),facts:v('facts')};}
 window.__snapHero=snapshot;
 function record(ts){if(!window.__heroRecording)return;var s=snapshot();if(s){s.ts=ts-t;window.__heroFrames.push(s);var k=JSON.stringify([s.id,s.type,s.src,s.state,s.word,s.logo,s.bg,s.date,s.rates,s.overview,s.facts,s.info]);if(k!==window.__lastKey){window.__lastKey=k;window.__heroTransitions.push(s);}}requestAnimationFrame(record)}requestAnimationFrame(record)}"""
async def main():
 data={'binary':SHA,'source':SOURCE,'mode':MODE,'legacy':LEGACY,'viewport':[WIDTH,HEIGHT],'calls':[],'errors':[],'snapshots':{},'performance':{},'checks':{}}; t0=time.monotonic(); active=Counter(); peaks=Counter(); active_keys=Counter(); hard_delay_item=10 if MODE.startswith('starvation') else None
 def check(name,p,detail=None):
  data['checks'][name]={'passed':bool(p),'detail':detail};print('OK' if p else 'FAIL',name,detail if not p else '',flush=True)
 async with async_playwright() as pw:
  b=await pw.chromium.launch(executable_path=CH,args=['--no-sandbox','--disable-dev-shm-usage','--disable-background-networking','--js-flags=--expose-gc'])
  cx=await b.new_context(viewport={'width':WIDTH,'height':HEIGHT},locale='ru-RU');pg=await cx.new_page();pg.on('pageerror',lambda e:data['errors'].append(str(e)))
  async def route(ro):
   req=ro.request;u=urllib.parse.urlsplit(req.url);p=urllib.parse.unquote(u.path);h=u.hostname or '';query=urllib.parse.parse_qs(u.query)
   async def serve(body,ct='application/json',status=200):
    try:await ro.fulfill(status=status,content_type=ct,body=body if isinstance(body,(str,bytes)) else json.dumps(body,ensure_ascii=False),headers={'Access-Control-Allow-Origin':'*','Cache-Control':'no-store'})
    except Exception:pass
   async def delayed(category,n,kind,provider,m,body,delay,status=200,ct='application/json'):
    active[category]+=1;active_keys[(category,kind,n)]+=1;peaks[category]=max(peaks[category],active[category]);peaks[category+'Unique']=max(peaks[category+'Unique'],len([k for k,v in active_keys.items() if k[0]==category and v>0]));rec={'at_ms':round((time.monotonic()-t0)*1000),'cat':category,'n':n,'kind':kind,'provider':provider,'method':m,'delay':delay};data['calls'].append(rec)
    try:await asyncio.sleep(delay);await serve(body,ct,status);rec['end_ms']=round((time.monotonic()-t0)*1000)
    finally:active[category]-=1;active_keys[(category,kind,n)]-=1
   if req.url.startswith(URL):return await serve(PAYLOAD,'application/javascript')
   art=re.search(r'/qa-(poster|back|logo)-(movie|tv)-(\d+)\.png',p)
   if art:
    cat,kind,n=art.groups();n=int(n);delay=.18 if cat=='logo' else .04
    if cat=='logo' and n==4:delay=2.8
    if cat=='logo' and n==5:return await delayed(cat,n,kind,'img',p,b'',.2,404,'image/png')
    return await delayed(cat,n,kind,'img',p,image(p),delay,200,'image/png')
   f=(APP/(p.lstrip('/') or 'index.html')).resolve()
   if h=='lampa.test' and f.is_relative_to(APP) and f.is_file():return await serve(f.read_bytes(),mimetypes.guess_type(str(f))[0] or 'application/octet-stream')
   if 'blacklist' in p or 'black_list' in p:return await serve([])
   if h.startswith('tmdb.') or 'themoviedb.org' in h:
    provider='tmdb' if 'themoviedb.org' in h else 'cub';method=p.strip('/');method=method[2:] if method.startswith('3/') else method
    if method in ('blocked','lgbt.json'):return await serve([])
    m=re.fullmatch(r'(movie|tv)/(880\d\d\d)',method)
    if m:
     kind,i=m.groups();n=int(i)-880000;row=card(n,kind,True,provider);delay=13.0 if n==hard_delay_item else .32 if n!=6 else 3.6
     if n==7:return await delayed('detail',n,kind,provider,method,{},.7,503)
     return await delayed('detail',n,kind,provider,method,row,delay)
    if '/images' in method:return await serve({'logos':[],'posters':[],'backdrops':[]})
    if '/season/' in method:return await serve({'episodes':[],'name':'QA'})
    if method.endswith('/credits'):return await serve({'cast':[],'crew':[]})
    if method.endswith(('/similar','/videos','/reviews','/recommendations')):return await serve({'results':[]})
    if method.startswith('genre/'):return await serve({'genres':[{'id':80,'name':'Криминал'},{'id':18,'name':'Драма'},{'id':9648,'name':'Детектив'},{'id':35,'name':'Комедия'}]})
    if method.startswith('search/'):
     if 'anime' in method:return await serve({'results':[],'page':1,'total_pages':1})
     q=query.get('query',[''])[0];target=re.search(r'(\d+)$',q);n=int(target.group(1)) if target else 1;kind='tv' if '/tv' in method else 'movie';row=card(n,kind,True,provider)
     if provider=='cub' and n not in (2,7):row.update(imdb_rating=9 if n==1 else 7.0+n*.1,kp_rating=8.5 if n==1 else 6.0+n*.1)
     if n==2:row.update(imdb_rating=7.2) # genuine missing KP
     if n==7:return await delayed('score',n,kind,provider,method,{},.8,503)
     if n==8 and MODE!='starvation-valid':row['id']=880099 # wrong identity
     return await delayed('score',n,kind,provider,method,{'page':1,'total_pages':1,'total_results':1,'results':[row]},13.0 if n==hard_delay_item else .62 if n!=6 else 3.6)
    if method.startswith('configuration'):return await serve({'images':{'secure_base_url':'http://lampa.test/'}})
    if method.startswith('person/'):return await serve({'results':[]})
    data['calls'].append({'at_ms':round((time.monotonic()-t0)*1000),'cat':'native','method':method,'provider':provider})
    return await serve(batch(provider,'tv'))
   if '/api/' in p:return await serve({'results':[],'result':[]})
   return await serve({},status=404)
  await cx.route('**/*',route);await cx.add_init_script('Object.entries('+json.dumps(SETTINGS,ensure_ascii=False)+').forEach(([k,v])=>localStorage.setItem(k,v));'+('CSS.supports=(function(old){return function(p,v){if(String(p).indexOf("backdrop-filter")!==-1)return false;return old.call(CSS,p,v);};})(CSS.supports);' if LEGACY else ''))
  await pg.goto('http://lampa.test/',wait_until='domcontentloaded');await pg.wait_for_function("window.appready===true && !!document.querySelector('.activity--active .tvd-home-shelf .card')",timeout=20000)
  if WEAK:await pg.evaluate("()=>{var orig=Lampa.Platform.is;Lampa.Platform.is=function(k){return k==='tizen'||orig.apply(this,arguments);};}")
  await pg.evaluate("Lampa.Controller.toggle('content')");await pg.wait_for_function("!!document.querySelector('.activity--active .card.focus')",timeout=10000);await pg.wait_for_timeout(1600)
  await pg.evaluate(RECORD)
  async def snap(label,shot=False):
   v=await pg.evaluate('window.__snapHero()'); data['snapshots'][label]=v;print(label,json.dumps(v,ensure_ascii=False),flush=True)
   if shot:await pg.screenshot(path=str(OUT/(label+'.png')))
   return v
  await snap('initial-settled')
  if MODE=='restricted-cache':
   await pg.wait_for_timeout(4000);pre={c['n'] for c in data['calls'] if c['cat'] in ('detail','score')};check('neighbors prepared before native flags change',{1,2}<=pre,sorted(pre))
   for n,flag in ((1,'adult'),(2,'blocked')):
    await pg.evaluate("([n,flag])=>{let row=document.querySelector('.activity--active .card.focus').closest('.items-line');let c=[...row.querySelectorAll('.card')].find(x=>x.card_data.id===880000+n);c.card_data[flag]=true;}",[n,flag]); before=len(data['calls']);await pg.keyboard.press('ArrowRight');await pg.wait_for_timeout(850);s=await snap('new-'+flag,True);check('reclassified '+flag+' cannot reveal prepared logo/backdrop/rating overlay',s and s['id']==880000+n and not s['logo'] and not s['bg'] and len(s['rates'])<=1,s);check('reclassified '+flag+' no network detail/rating starts',not [x for x in data['calls'][before:] if x['cat'] in ('detail','score') and x.get('n')==n],data['calls'][before:])
   data['peaks']=dict(peaks);check('no JS page errors',not data['errors'],data['errors']);await pg.evaluate('__heroRecording=false'); await cx.close();await b.close();(OUT/'results.json').write_text(json.dumps(data,ensure_ascii=False,indent=2));print('DONE',OUT,flush=True)
   if any(not x['passed'] for x in data['checks'].values()):raise SystemExit(1)
   return
  if MODE=='prefetch':
   await pg.wait_for_timeout(4000);before=len(data['calls']);neighbors={c['n'] for c in data['calls'] if c['cat'] in ('detail','score') and c.get('n')!=0};check('bounded idle neighbors',len(neighbors)==(1 if WEAK else 2) and neighbors<={1,2},sorted(neighbors))
   await pg.keyboard.press('ArrowRight');await pg.wait_for_timeout(35);s=await snap('prefetched-first',True);check('preloaded neighbor is instant complete',s and s['id']==880001 and s['state']=='ready' and len(s['rates'])==3 and s['logo'],s)
   await pg.keyboard.press('ArrowLeft');await pg.wait_for_timeout(1500 if WEAK else 35);s=await snap('cached-previous',True);check('previous complete card returns '+('boundedly on weak TV' if WEAK else 'instantly'),s and s['id']==880000 and s['state']=='ready' and s['logo'],s)
   await pg.evaluate("Lampa.Storage.set('background',false)");await pg.wait_for_timeout(1500);s=await snap('background-off');check('background off respected with cache',s and s['state']=='ready' and not s['bg'],s)
   await pg.evaluate("Lampa.Storage.set('background',true)");await pg.wait_for_timeout(1500);s=await snap('background-on');check('background restored for same selection',s and s['state']=='ready' and s['bg'],s)
   data['peaks']=dict(peaks);check('no JS page errors',not data['errors'],data['errors']);await pg.evaluate('__heroRecording=false'); await cx.close();await b.close();(OUT/'results.json').write_text(json.dumps(data,ensure_ascii=False,indent=2));print('DONE',OUT,flush=True)
   if any(not x['passed'] for x in data['checks'].values()):raise SystemExit(1)
   return
  if MODE=='full':
   # Enter a cold title while motion still owns native focus. Full must never
   # block navigation waiting for Home, nor progressively resize its hero.
   await pg.evaluate("""()=>{window.__fullFrames=[];window.__fullRecording=true;function vis(e){return !!(e&&e.offsetWidth&&e.offsetHeight&&e.checkVisibility({opacityProperty:true,visibilityProperty:true}));}function read(){let a=document.querySelector('.activity--active'),f=a&&a.querySelector('.full-start-new'),h=f&&f.querySelector('.full-start-new__right');if(!f||!h||!vis(f))return null;let l=h.querySelector('.tvd-detail-info .tvd-home-logo'),t=h.querySelector('.tvd-detail-info .tvd-home-title-text'),r=[...h.querySelectorAll('.tvd-detail-info .tvd-home-rate')].filter(vis).map(e=>e.innerText),o=h.querySelector('.tvd-detail-info .tvd-home-overview'),b=f.querySelector('.full-start-new__buttons'),d=h.querySelector('.tvd-detail-info .tvd-home-facts');return {id:Lampa.Activity.active().id,pending:f.classList.contains('tvd-detail-pending'),styled:f.classList.contains('tvd-feature'),word:vis(t)?t.innerText:null,logo:vis(l)?l.getAttribute('src'):null,rates:r,overview:vis(o)?o.innerText:null,details:vis(d)?d.innerText:null,buttons:vis(b)};}window.__snapFull=read;function loop(ts){if(!__fullRecording)return;let r=read();if(r){r.ts=ts;__fullFrames.push(r);}requestAnimationFrame(loop);}requestAnimationFrame(loop);}""")
   for _ in range(3):await pg.keyboard.press('ArrowRight');await pg.wait_for_timeout(70)
   start=time.monotonic();await pg.keyboard.press('Enter');await pg.wait_for_function("Lampa.Activity.active()?.component==='full'",timeout=5000);check('native Enter immediately opens Full',time.monotonic()-start<1.5,round(time.monotonic()-start,2));await pg.wait_for_function("!!document.querySelector('.activity--active .tvd-feature')",timeout=10000);await pg.wait_for_function("document.querySelector('.activity--active .tvd-feature:not(.tvd-detail-pending)')?.checkVisibility()",timeout=12000);await pg.wait_for_timeout(250);full=await pg.evaluate('__snapFull()');await pg.screenshot(path=str(OUT/'full-ready.png'));frames=await pg.evaluate('__fullRecording=false;__fullFrames');data['fullFrames']=frames;data['snapshots']['full']=full
   check('full native action and complete visual',full and full['styled'] and full['buttons'] and full['word'] and len(full['rates'])==3,full)
   pending=[f for f in frames if f['pending']];leak=[f for f in pending if f['word'] or f['logo'] or f['rates'] or f['overview'] or f['details']]
   check('no partial decorative Full while pending',not leak,leak[:2]);check('Full has native actions available pending',not pending or all(f['buttons'] for f in pending),pending[:2]);check('no unthemed Full observable',not [f for f in frames if not f['styled']], [f for f in frames if not f['styled']][:3])
   await pg.keyboard.press('Escape');await pg.wait_for_function("Lampa.Activity.active()?.component==='main'",timeout=5000);await pg.wait_for_timeout(1800);s=await snap('full-back');check('Full native Back restores same selection',s and s['id']==880003,s)
   data['peaks']=dict(peaks);check('no JS page errors',not data['errors'],data['errors']);await pg.evaluate('__heroRecording=false'); await cx.close();await b.close();(OUT/'results.json').write_text(json.dumps(data,ensure_ascii=False,indent=2));print('DONE',OUT,flush=True)
   if any(not x['passed'] for x in data['checks'].values()):raise SystemExit(1)
   return
  await pg.keyboard.press('ArrowRight');await pg.wait_for_timeout(175);early=await snap('after-175',True)
  await pg.wait_for_timeout(320);await snap('after-495',True);await pg.wait_for_timeout(1200);later=await snap('after-1695',True)
  check('native focus moved to second',early and early['id']==880001,early)
  check('settled logo and all scores',later and len(later['rates'])==3 and later['logo'] and '1.png' in later['logo'] and '2 сезона' in later['facts'],later)
  def signature(s):return [s['word'],s['logo'],s['bg'],s['date'],s['rates'],s['overview'],s['facts']]
  def visible(s):return s['word'] or s['logo'] or s['bg'] or s['date'] or s['rates'] or s['overview'] or s['facts']
  frames=await pg.evaluate('__heroFrames'); transitions=await pg.evaluate('__heroTransitions');data['focusFrames']=frames;data['focusTransitions']=transitions
  partial=[f for f in frames if f['id']==880001 and ('История 1.' in (f['overview'] or '') or '1.png' in (f['logo'] or '') or 'QA сериал 1' in (f['word'] or '') or 'tv-1.png' in (f['bg'] or '')) and visible(f) and signature(f)!=signature(later)]
  data['partialVisibleAtFocus']={'frame_count':len(partial),'first':partial[0] if partial else None,'last':partial[-1] if partial else None}
  check('no partial metadata visual commits',not partial,data['partialVisibleAtFocus'])
  if MODE not in ('base','perf-base'):
   stale=[f for f in frames if f['id']==880001 and visible(f) and signature(f)!=signature(later)]
   check('no previous hero content displayed for new selected card',not stale,stale[:3]);check('native genre normalization after details',later and later['facts'].endswith('Криминал, Драма, Детектив'),later)
  if MODE in ('base','perf-base'):check('baseline defect reproduced',len(partial)>0,data['partialVisibleAtFocus'])
  # Rapid scroll: no mixed assets, no stale commits from network; native focus
  # moves with every key. No one-request-per-focus flood or native list pages.
  await pg.evaluate("__heroFrames=[];__heroTransitions=[];__lastKey=''")
  count0=len(data['calls']);cdp=await cx.new_cdp_session(pg);await cdp.send('Performance.enable');
  if MODE.startswith('perf'):await cdp.send('HeapProfiler.collectGarbage')
  before={x['name']:x['value'] for x in (await cdp.send('Performance.getMetrics'))['metrics']};heapbefore=await cdp.send('Runtime.getHeapUsage');burst=[];st=time.monotonic()
  for i in range(8):
   await pg.keyboard.press('ArrowRight');await pg.wait_for_timeout(95);s=await pg.evaluate('__snapHero()');burst.append(s and s['id']);
  elapsed=time.monotonic()-st;await pg.wait_for_timeout(2200);end=await snap('burst-settled',True);after={x['name']:x['value'] for x in (await cdp.send('Performance.getMetrics'))['metrics']};
  if MODE.startswith('perf'):await cdp.send('HeapProfiler.collectGarbage')
  heapafter=await cdp.send('Runtime.getHeapUsage')
  bframes=await pg.evaluate('__heroFrames');btrans=await pg.evaluate('__heroTransitions');bcalls=data['calls'][count0:];deltas=[bframes[i]['ts']-bframes[i-1]['ts'] for i in range(1,len(bframes))];deltas.sort()
  counts={c:len([x for x in bcalls if x['cat']==c]) for c in ('detail','score','logo','back','poster','native')}
  data['performance']={'burstSeconds':elapsed,'focusIDs':burst,'duringBurst':len([c for c in bcalls if c['cat'] in ('detail','score') and c['at_ms'] < round((st-t0+elapsed)*1000)]),'providerRequests':counts,'cpuMicroseconds':{k:round((after[k]-before.get(k,0))*1e6) for k in ('TaskDuration','ScriptDuration','LayoutDuration','RecalcStyleDuration') if k in after},'frameMilliseconds':{'p50':round(statistics.median(deltas),3),'p95':round(deltas[int(.95*(len(deltas)-1))],3),'max':round(max(deltas),3)} if deltas else {},'heapUsedDelta':heapafter['usedSize']-heapbefore['usedSize'],'retainedDomNodesDelta':after.get('Nodes',0)-before.get('Nodes',0)};data['burstTransitions']=btrans
  print('PERF',json.dumps(data['performance']),flush=True)
  check('rapid native focus every input',burst==list(range(880002,880010)),burst)
  check('rapid metadata requests bounded',counts['detail']+counts['score']<=6,counts)
  if MODE not in ('base','perf-base'):
   check('only one normal and at most one obsolete speculative call outstanding per kind',peaks['detailUnique']<=2 and peaks['scoreUnique']<=2,dict(peaks))
   bad=[f for f in bframes if visible(f) and f.get('state')=='loading'];check('never draw a partial bundle during loading',not bad,bad[:3])
  check('rapid no native pagination loads',counts['native']==0,counts)
  check('burst current title/score not stale',end and end['id']==880009 and ('9.png' in (end['logo'] or '') or 'QA сериал 9' in (end['word'] or '')) and 'История 9' in (end['overview'] or ''),end)
  mixed=[]
  for f in bframes:
   o=re.search(r'История (\d+)\.',f['overview'] or ''); l=re.search(r'-(\d+)\.png',f['logo'] or '');w=re.search(r' (\d+)$',f['word'] or '')
   if o and l and o[1]!=l[1] or o and w and o[1]!=w[1]:mixed.append(f)
  check('rapid no mixed old/new hero logo/title/overview',not mixed,mixed[:4]);data['burstMixedCount']=len(mixed)
  if MODE.startswith('perf'):
   data['peaks']=dict(peaks);await pg.evaluate('__heroRecording=false'); await cx.close();await b.close();(OUT/'results.json').write_text(json.dumps(data,ensure_ascii=False,indent=2));print('DONE',OUT,flush=True);return
  # Select slow/failing/missing-logo or score via native focus by stepping back.
  for n in (8,) if MODE.startswith('starvation') else (8,7,6,5,4,3,2):
   await pg.evaluate("__heroFrames=[];__heroTransitions=[];__lastKey=''");await pg.keyboard.press('ArrowLeft');await pg.wait_for_timeout(2500 if n in (6,7,4) else 1750);s=await snap('case-'+str(n));check('case_'+str(n)+'_identity',s and s['id']==880000+n,s)
   if n==6:await pg.wait_for_timeout(4400 if MODE!='base' else 2200);s=await snap('case-6-late')
   if n==4:await pg.wait_for_timeout(1600);s=await snap('case-4-late')
   tr=await pg.evaluate('__heroTransitions');data['snapshots']['case-'+str(n)+'-transitions']=tr
   if MODE not in ('base','perf-base'):
    bad=[f for f in tr if f['id']==880000+n and visible(f) and signature(f)!=signature(s)]
    check('case_'+str(n)+'_one_complete_commit',not bad,bad[:3])
   if n==2:check('missing score not invented',s and len(s['rates'])==2,s)
   if n in (3,5):check('missing or failed logo falls back text '+str(n),s and s['word'] and not s['logo'],s)
   if n==8 and MODE!='starvation-valid':check('wrong exact ID scores never used',s and len(s['rates'])==1,s)
   if n==8 and MODE=='starvation-valid':check('valid foreground CUB score not starved',s and len(s['rates'])==3 and '7.8IMDb' in s['rates'] and '6.8КП' in s['rates'],s)
   if MODE.startswith('starvation'):check('selected fast card never waits 10s for slow speculative previous neighbor',s and s['state']=='ready' and s['logo'] and '8.png' in s['logo'],s)
   if n==7:check('network failure shows bounded native fallback',s and s['word'] and s['overview'] and len(s['rates'])==1,s)
  if MODE=='starvation-valid':
   ready=s;await pg.wait_for_timeout(14500);late=await snap('after-slow-background-late',True);check('slow old prefetch must not replace selected committed fields',signature(ready)==signature(late),[ready,late])
  if MODE=='deadline':
   hard_delay_item=15
   # Reach a previously untouched item 15 with normal navigation while a 13s response is pending.
   for _ in range(13): await pg.keyboard.press('ArrowRight');await pg.wait_for_timeout(95)
   await pg.evaluate("__heroFrames=[];__heroTransitions=[];__lastKey=''");await pg.wait_for_timeout(10500);fallback=await snap('deadline-fallback',True)
   check('cold fallback visible by 10.5s',fallback and fallback['id']==880015 and fallback['word'] and fallback['overview'] and len(fallback['rates'])>=1,fallback)
   await pg.wait_for_timeout(4500);final=await snap('deadline-late',True);check('late network cannot replace fallback',signature(fallback)==signature(final),[fallback,final]); data['deadlineTransitions']=await pg.evaluate('__heroTransitions')
  if MODE=='source':
   async def act(q):
    await pg.locator(q).first.wait_for(state='visible'); await pg.evaluate("q=>Lampa.Utils.trigger(document.querySelector(q),'hover:enter')",q); await pg.wait_for_timeout(280)
   await act('.tvd-home-command[data-tvd-action="settings"]');await act('.settings [data-component="more"]');await act('.settings [data-name="source"]');await act('.selectbox .selectbox-item:nth-child('+('2' if SOURCE=='tmdb' else '1')+')');await pg.keyboard.press('Escape');await pg.wait_for_timeout(350);await pg.keyboard.press('Escape');await pg.wait_for_timeout(2000);
   new='cub' if SOURCE=='tmdb' else 'tmdb';await pg.wait_for_function("Lampa.Activity.active().source==="+json.dumps(new));s=await snap('source-switched',True);check('native source switch and new source metadata',s and s['src']==new,s)
  data['peaks']=dict(peaks);check('no JS page errors',not data['errors'],data['errors']);await pg.evaluate('__heroRecording=false'); await cx.close();await b.close()
 (OUT/'results.json').write_text(json.dumps(data,ensure_ascii=False,indent=2));print('DONE',OUT,flush=True)
 if MODE!='base' and any(not x['passed'] for x in data['checks'].values()):raise SystemExit(1)
asyncio.run(main())

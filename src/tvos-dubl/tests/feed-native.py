"""Actual native Lampa Feed, not a second feed or external account.
Entry: left menu -> Feed. Test every type, native next and native Watch/Back.
No external API: /api/feed/all is the only feed request; local art fixture.
"""
from native import R,run
import native,os,json
MODE=os.getenv('FEED_INPUT','keyboard')
VIEW=tuple(int(x) for x in os.getenv('FEED_VIEW','1280x720').split('x'))
TYPES=['now','episode','trailer','uhd','top','popular','now_playing']
rows=[]
for i in range(27):
 t=TYPES[i%len(TYPES)];n=770000+i;kind='tv' if t=='episode' else 'movie'
 title=('%02d ТиХиЙ берег — сезон ' if kind=='tv' else '%02d Северный Экспресс — фильм ')%i
 c={'id':n,'source':'tmdb','media_type':kind,'title':title,'original_title':title,'overview':'Исходное ОПИСАНИЕ: Никакой замены содержимого. '+('Длинное описание для проверки читаемости. '*18),'poster_path':'/poster-feed-%d.svg'%i,'backdrop_path':'/back-feed-%d.svg'%i,'countries':['Россия','США'],'production_countries':[],'production_companies':[],'spoken_languages':[],'genres':['Драма','Детектив','фАнТаСтИкА'],'imdb_rating':'7.10','kp_rating':'8,5','vote_average':6.9,'release_date':'2024-02-11'}
 if i==3:del c['kp_rating']
 if i==4:del c['imdb_rating'];del c['kp_rating']
 if kind=='tv':c.update(name=title,original_name=title,first_air_date=c.pop('release_date'),number_of_seasons=2,number_of_episodes=12,seasons=[{'season_number':1,'episode_count':6},{'season_number':2,'episode_count':6}],episode={'still_path':'/back-feed-episode-%d.svg'%i})
 rows.append({'type':t,'card_type':kind,'card_id':n,'hash':'s2;e4','data':c})
if MODE=='mouse':native.fx+="\nlocalStorage.setItem('navigation_type','mouse');localStorage.setItem('input_type','mouse');"
if MODE=='touch':native.fx+="\nlocalStorage.setItem('navigation_type','touch');localStorage.setItem('input_type','touch');"

def check(p):
 errs=[];p.on('pageerror',lambda e:errs.append(str(e)));calls=[]
 p.route('**/api/feed/all*',lambda ro:(calls.append(ro.request.url),ro.fulfill(content_type='application/json',body=json.dumps({'result':rows},ensure_ascii=False),headers={'Access-Control-Allow-Origin':'*'})))
 p.evaluate("""mode=>{
  if(mode==='keyboard'){let screen=Lampa.Platform.screen;Lampa.Platform.screen=function(k){return k==='tv'?true:screen.apply(this,arguments)}}
  // The actual Full uses native TMDB object genres, whereas the Feed's
  // native endpoint uses its own string genre fields. Route remains native.
  let full=Lampa.Api.full;Lampa.Api.full=(o,ok,no)=>full(o,d=>{if(Array.isArray(d.movie.genres))d.movie.genres=d.movie.genres.map((x,i)=>typeof x==='string'?{id:18+i,name:x}:x);ok(d)},no);
 }""",MODE)
 p.add_script_tag(path=str(R/'lampa-tv-os-glass-duplicate.js'));p.wait_for_selector('.activity--active .tvd-home-shelf');p.wait_for_timeout(350)
 def wait():p.wait_for_timeout(400)
 def mode():return p.evaluate('Lampa.Activity.active().component')
 # Real native left-menu entry.
 p.evaluate("Lampa.Controller.toggle('menu')");wait();p.evaluate("()=>Lampa.Utils.trigger(document.querySelector('.wrap__left .menu__item[data-action=feed]'),'hover:enter')")
 p.wait_for_selector('.activity--active .tvd-feed-row:last-child',timeout=8000);wait();assert mode()=='feed'
 assert len(calls)==1,calls
 def state():
  return p.evaluate("""()=>{let a=document.querySelector('.activity--active'),f=a.querySelector('.feed'),scroll=f.querySelector('.scroll__body');
   function rect(e){let z=e.getBoundingClientRect();return [Math.round(z.x),Math.round(z.y),Math.round(z.width),Math.round(z.height)]}
   return {route:Lampa.Activity.active().component,rows:[...f.querySelectorAll('.feed-item')].map(e=>{let b=e.querySelector('.simple-button'),body=e.querySelector('.feed-item__body'),art=e.querySelector('.feed-item__right'),r=rect(e),br=rect(b),ar=rect(art),tr=rect(body);return {row:e.className,title:e.querySelector('.feed-item__title').textContent,description:e.querySelector('.feed-item__descr').textContent,label:e.querySelector('.feed-item__label').textContent,tags:e.querySelector('.feed-item__tags').textContent,rate:[...e.querySelectorAll('.tvd-feed-rate')].map(s=>[s.querySelector('b').textContent,s.querySelector('.tvd-rating-mark').textContent]),nativeInfo:e.querySelector('.tvd-feed-native-info')?.textContent,focus:b.classList.contains('focus')||b.classList.contains('hover'),selected:e.classList.contains('tvd-feed-selected'),buttonText:b.textContent,buttonNative:b.classList.contains('selector')&&b.bind_events,correctParents:body.parentElement===e&&e.querySelector('.feed-item__head').parentElement===body&&e.querySelector('.feed-item__buttons').parentElement===e&&e.querySelector('.feed-item__title').parentElement===body,r,br,ar,tr,filter:getComputedStyle(e).backdropFilter,style:getComputedStyle(e).backgroundColor,info:e.querySelector('.feed-item__info').textContent}}),transform:scroll.style.transform,query:Lampa.Activity.active().page}
  }""")
 def verify(s):
  assert all(x['row'].find('tvd-feed-row')>=0 and x['buttonNative'] and x['correctParents'] and x['buttonText']=='Смотреть' and x['filter']=='none' for x in s['rows']),s['rows'][0]
  for i,x in enumerate(s['rows']):
   row=rows[i];d=row['data'];assert x['title']==d['title'] and x['description']==d['overview'],(i,x)
   assert x['nativeInfo']=='2024 - Россия, США' or not x['rate'],(i,x)
   expected=[['7.10','IMDb'],['8,5','КП']] if i not in (3,4) else [['7.10','IMDb']] if i==3 else []
   assert x['rate']==expected,(i,x['rate'],expected)
   assert x['tags']==('Сезон - 2 / Серия - 4' if row['type']=='episode' else ', '.join(d['genres'])),(i,x['tags'])
   assert x['focus']==x['selected'],(i,x['focus'],x['selected'])
   r,br,ar,tr=x['r'],x['br'],x['ar'],x['tr']
   assert r[0]<=ar[0] and ar[0]+ar[2]<=tr[0]+2 and tr[0]+tr[2]<=br[0]+2 and br[0]+br[2]<=r[0]+r[2]+2,(i,r,ar,tr,br)
 verify(state());assert len(state()['rows'])==20
 # Native Feed.next/pagination keeps the original query and real buttons.
 p.evaluate("Lampa.Activity.active().activity.component.next()");wait();s=state();verify(s);assert len(s['rows'])==27 and len(calls)==1
 focus_index=6
 if MODE=='keyboard':
  p.evaluate("Lampa.Controller.toggle('content')");wait()
  # Native Down through the feed-head and each actual selector.
  for _ in range(focus_index+1):p.keyboard.press('ArrowDown');p.wait_for_timeout(145)
 elif MODE=='mouse':
  focus_index=1;p.locator('.activity--active .feed-item .simple-button').nth(focus_index).hover();wait()
 else:
  focus_index=1
 wait();before=state();verify(before)
 if MODE!='touch':assert before['rows'][focus_index]['selected'],[(i,x['selected']) for i,x in enumerate(before['rows'])]
 old_top=before['rows'][focus_index]['r'][1]
 p.evaluate("i=>window.__feedBtn=document.querySelectorAll('.activity--active .feed-item .simple-button')[i]",focus_index)
 if MODE=='keyboard':p.keyboard.press('Enter')
 elif MODE=='mouse':p.locator('.activity--active .feed-item .simple-button').nth(focus_index).click()
 else:p.locator('.activity--active .feed-item .simple-button').nth(focus_index).tap()
 p.wait_for_function("Lampa.Activity.active().component==='full'",timeout=5000);wait();assert p.evaluate('Lampa.Activity.active().id')==rows[focus_index]['card_id'];assert p.evaluate('Lampa.Activity.active().source')=='tmdb'
 # Preserve the retained Feed node and scroll selection through native Back.
 p.keyboard.press('Escape');p.wait_for_function("Lampa.Activity.active().component==='feed'");wait();after=state();verify(after)
 if MODE=='keyboard':assert after['rows'][focus_index]['selected'] and abs(after['rows'][focus_index]['r'][1]-old_top)<=4,(old_top,after['rows'][focus_index])
 assert p.evaluate("i=>window.__feedBtn===document.querySelectorAll('.activity--active .feed-item .simple-button')[i]",focus_index), 'native Watch replaced'
 assert len(calls)==1,calls
 # Toggle the theme from its actual SettingsApi callback (no reload) and
 # confirm native text and all original parents are restored exactly.
 if os.getenv('FEED_DISABLE_ARCHIVED')=='1':
  p.evaluate("i=>Lampa.Utils.trigger(document.querySelectorAll('.activity--active .feed-item .simple-button')[i],'hover:enter')",focus_index);p.wait_for_function("Lampa.Activity.active().component==='full'");wait()
 p.evaluate("""()=>{Lampa.Storage.set('tvos_clean_enabled','off');let item=Lampa.SettingsApi.getParam('agnative').find(a=>a.param.name==='tvos_clean_enabled');item.onChange('off')}""");wait()
 if os.getenv('FEED_DISABLE_ARCHIVED')=='1':
  p.keyboard.press('Escape');p.wait_for_function("Lampa.Activity.active().component==='feed'");wait()
 q=p.evaluate("""()=>{let r=document.querySelector('.activity--active .feed-item'),r2=document.querySelectorAll('.activity--active .feed-item')[1];return {compact:document.querySelectorAll('.activity--active .tvd-feed-row').length,header:r.querySelector('.feed-item__head').parentElement===r,buttons:r.querySelector('.feed-item__buttons').parentElement===r.querySelector('.feed-item__body'),info:r.querySelector('.feed-item__info').textContent,mini:r2.querySelector('.feed-item__title').parentElement===r2.querySelector('.feed-item__minicard > div:first-child'),rating:r.querySelectorAll('.tvd-feed-rate').length}}""")
 assert q=={'compact':0,'header':True,'buttons':True,'info':'2024 - Россия, США / IMDB 7.10 / KP 8,5','mini':True,'rating':0},q
 assert not errs,errs
 print('PASS',json.dumps({'input':MODE,'viewport':VIEW,'nativeFeedCalls':len(calls),'rows':len(s['rows']),'focusedIndex':focus_index,'positionBefore':old_top,'positionAfter':after['rows'][focus_index]['r'][1],'restored':q},ensure_ascii=False),flush=True)
run(check,viewport=VIEW,touch=MODE=='touch')

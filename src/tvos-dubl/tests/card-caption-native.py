"""Both native Watched callbacks and existing TV OS progress, one caption.
Native catalogue, native Full recommendations and native Back; no real user data.
"""
from native import R,run
import native,os,json
MODE=os.getenv('CAPTION_INPUT','keyboard'); VIEW=tuple(int(x) for x in os.getenv('CAPTION_VIEW','1280x720').split('x'))
LEGACY=os.getenv('CAPTION_NOFILTER')=='1'
if MODE=='mouse':native.fx+="\nlocalStorage.setItem('navigation_type','mouse');localStorage.setItem('input_type','mouse');"
if MODE=='touch':native.fx+="\nlocalStorage.setItem('navigation_type','touch');localStorage.setItem('input_type','touch');"
native.fx+="\nlocalStorage.setItem('tvos_clean_material','glass');"
# This synthetic row deliberately has no pageable native continuation, so
# the original More opens its real category_full route for the caption test.
native.fx=native.fx.replace("url:'?sort=now_playing'","url:'qa-no-native-next'")
# Synthetic bright poster exercises contrast on white; no real posters.
if LEGACY:native.fx+="\n{const cs=CSS.supports.bind(CSS);CSS.supports=(...args)=>String(args[0]).includes('backdrop-filter')?false:cs(...args)}"

def checks(p):
 errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
 p.route('**/poster-*.png',lambda ro:ro.fulfill(content_type='image/svg+xml',body='<svg xmlns="http://www.w3.org/2000/svg" width="400" height="600"><rect width="100%" height="100%" fill="#efe4cb"/><path fill="#d5ba95" d="M0 400L400 170V600H0Z"/></svg>'))
 p.evaluate("""mode=>{
  if(mode==='keyboard'){let screen=Lampa.Platform.screen;Lampa.Platform.screen=function(k){return k==='tv'?true:screen.apply(this,arguments)}}
  const hash=Lampa.Utils.hash,t=Lampa.Timeline,tv=__qaCard(1),movie=__qaCard(0);
  t.update(Object.assign({hash:hash('12'+tv.original_name),time:880,duration:2000,percent:44,received:true,updated:Date.now()},t.link(tv,1,2)));
  t.update(Object.assign({hash:hash(movie.original_title),time:1800,duration:5400,percent:33,received:true,updated:Date.now()},t.link(movie)));
  const old=Date.now()-3*86400000,tomorrow=Date.now()+86400000;
  const episodes=[{season_number:1,episode_number:1,name:'Первая серия',air_date:new Date(old).toISOString().slice(0,10)},{season_number:1,episode_number:2,name:'НЕ менять имя',air_date:new Date(old).toISOString().slice(0,10)},{season_number:1,episode_number:3,name:'Будущая серия',air_date:new Date(tomorrow).toISOString().slice(0,10)}];
  window.__watchEpisodes=episodes;window.__watchCallbacks=[];
  const table=Lampa.TimeTable; if(!table||!table.get)throw Error('Missing native TimeTable');const get=table.get;
  table.get=function(c,cb){if(c.original_name){__watchCallbacks.push(c.id);setTimeout(()=>cb(episodes,false),180);return;}return get.apply(this,arguments)};
  let full=Lampa.Api.full;Lampa.Api.full=(o,ok,no)=>full(o,d=>{d.recomend={results:[__qaCard(0),__qaCard(1),__qaCard(2)]};ok(d)},no);
  window.__watchRaw=localStorage.getItem('file_view');window.__captionFull=null;Lampa.Listener.follow('full',e=>{if(e.type==='complite')__captionFull=e.link});
 }""",MODE)
 p.add_script_tag(path=str(R/'lampa-tv-os-glass-duplicate.js'))
 p.wait_for_selector('.activity--active .tvd-home-shelf');p.wait_for_timeout(900)
 def wait():p.wait_for_timeout(250)
 def state():
  return p.evaluate("""()=>{function visible(el){if(!el||!el.offsetWidth||!el.offsetHeight)return false;for(let p=el;p&&p!==document.body;p=p.parentElement){let s=getComputedStyle(p);if(s.display==='none'||s.visibility==='hidden')return false}return true}
   let active=document.querySelector('.activity--active'),cards=[...active.querySelectorAll('.card,.card-episode')];let caps=[...active.querySelectorAll('.tvd-card-caption')].filter(visible);return {route:Lampa.Activity.active().component,caps:caps.map(c=>{let v=c.parentElement,card=v.closest('.card,.card-episode'),b=c.getBoundingClientRect(),r=v.getBoundingClientRect(),bar=v.querySelector('.tvd-home-progress')||v.querySelector('.card-watched .time-line'),br=visible(bar)?bar.getBoundingClientRect():null;return {id:card?.card_data?.id,text:[...c.children].map(x=>x.textContent),bounds:[b.left-r.left,r.right-b.right,r.bottom-b.bottom,b.width,r.width],barGap:br&&br.top-b.bottom,blur:getComputedStyle(c).backdropFilter,background:getComputedStyle(c).backgroundColor,center:getComputedStyle(c).textAlign,raw:[...v.querySelectorAll('.card-watched__item > span')].map(x=>[x.textContent,visible(x)]),nativeHolder:v.querySelector('.card-watched')&&getComputedStyle(v.querySelector('.card-watched')).backdropFilter,custom:v.querySelector('.tvd-home-progress-label')&&visible(v.querySelector('.tvd-home-progress-label'))};}),cards:cards.slice(0,7).map(c=>{let v=c.querySelector('.card__view,.full-episode__img');return {id:c.card_data?.id,focus:c.matches('.focus,.hover'),bar:visible(v?.querySelector('.tvd-home-progress')||v?.querySelector('.card-watched .time-line')),custom:v?.querySelector('.tvd-home-progress-label')?.textContent,native:[...v?.querySelectorAll('.card-watched__item > span')||[]].map(x=>x.textContent),hasCaption:!!v?.querySelector('.tvd-card-caption')} }),calls:__watchCallbacks.slice(),storage:__watchRaw===localStorage.getItem('file_view')};}""")
 def verify(texts,ctx=None):
  s=state();print(ctx or 'verify',json.dumps(s,ensure_ascii=False),flush=True)
  assert len(s['caps'])==1,s
  c=s['caps'][0];assert c['text']==texts,(c,texts)
  assert c['center']=='center' and min(c['bounds'][:3])>=-2 and (c['barGap'] is None or c['barGap']>=-2),c
  assert not any(v for _,v in c['raw']),c
  assert c['nativeHolder'] in ('none',None),c
  if LEGACY:assert c['blur']=='none',c
  else:assert 'blur(' in c['blur'],c
  return s
 def select(i):
  # Native keyboard focus; pointer mode actual hover on shown poster. Touch
  # keeps native touch navigation: focus the selected visible Card via native
  # Controller (a real tap normally opens Full).
  if MODE=='mouse':p.locator('.activity--active .tvd-home-shelf .card').nth(i).hover()
  else:
   p.evaluate("i=>{let r=document.querySelector('.activity--active .tvd-home-shelf');let c=r.querySelectorAll('.card')[i];Lampa.Controller.collectionFocus(c,r)}",i)
  wait()
 if MODE=='touch':
  # Native touch on an iPad has no hover-focus class. Do not invent a
  # caption during a swipe or tap; progress still exists on its posters.
  s=state();assert not s['caps'] and s['cards'][0]['bar'] and s['cards'][1]['bar'],s
  p.locator('.activity--active .tvd-home-shelf .card').nth(1).tap();p.wait_for_function("Lampa.Activity.active().component==='full'");wait();assert not p.locator('.activity--active .tvd-card-caption').count()
  p.evaluate('Lampa.Activity.backward()');p.wait_for_function("Lampa.Activity.active().component==='main'");p.wait_for_timeout(500);s=state();assert s['cards'][0]['bar'] and s['cards'][1]['bar'] and not s['caps'],s
  assert not errors,errors;print('PASS native touch tap, no false hover capsule, progress retained and Back',MODE,VIEW,flush=True);return
 select(0);p.wait_for_function("document.querySelector('.activity--active .tvd-card-caption .tvd-home-progress-label')?.textContent==='Осталось 1 ч'",timeout=7000);s=verify(['Осталось 1 ч'],'only-progress');assert s['cards'][0]['bar'] and s['cards'][1]['bar']
 select(1);p.wait_for_function("document.querySelector('.activity--active .tvd-card-caption .tvd-caption-upcoming')?.textContent==='Серия 3 · Остался 1 день'",timeout=7000);s=verify(['Серия 3 · Остался 1 день','Сезон 1 · Серия 2'],'native-both');assert s['cards'][0]['bar'] and s['cards'][1]['bar'] and s['storage']
 # The integrated preference is owned by runtime, not the caption module.
 has_switch=p.evaluate("Lampa.SettingsApi.getParam('agnative_appearance').some(a=>a.param.name==='appletv_agnative_duplicate_home_poster_progress')")
 if has_switch:
  def pref(show):
   p.evaluate("v=>{let k='appletv_agnative_duplicate_home_poster_progress';Lampa.Storage.set(k,v?'true':'false');Lampa.SettingsApi.getParam('agnative_appearance').find(a=>a.param.name===k).onChange(v?'true':'false')}",show);wait()
  pref(False);s=verify(['Серия 3 · Остался 1 день'],'progress-off');assert not any(c['bar'] for c in s['cards']),s
  pref(True);p.wait_for_function("document.querySelector('.activity--active .tvd-card-caption .tvd-home-progress-label')?.textContent==='Сезон 1 · Серия 2'");verify(['Серия 3 · Остался 1 день','Сезон 1 · Серия 2'],'progress-on')
 # The old selected label returns to its original poster and the persistent bar stays.
 select(2);wait();s=state();assert not s['caps'] and s['cards'][0]['bar'] and s['cards'][1]['bar'] and not s['cards'][1]['hasCaption'],s
 # A native-shaped future-only item on an otherwise unviewed card exercises
 # the separate label-only case (the normal native Watched requires a viewed
 # episode before emitting its native holder). No progress data is invented.
 p.evaluate("""()=>{let card=document.querySelectorAll('.activity--active .tvd-home-shelf .card')[2],v=card.querySelector('.card__view'),w=Lampa.Template.js('card_watched',{}),item=document.createElement('div'),span=document.createElement('span');item.className='card-watched__item';span.textContent='21 - Осталось дней: 21';item.appendChild(span);w.querySelector('.card-watched__body').appendChild(item);v.insertBefore(w,v.firstChild)}""");wait()
 s=verify(['Серия 21 · Остался 21 день'],'future-only');assert not s['cards'][2]['bar']
 # Removal and replacement of late native content updates only the one capsule.
 p.evaluate("()=>document.querySelector('.activity--active .card.focus .card-watched__item > span').textContent='22 - Осталось дней: 22'");wait();verify(['Серия 22 · Осталось 22 дня'],'late-native-change')
 p.evaluate("()=>document.querySelector('.activity--active .card.focus .card-watched__item > span').textContent='123456 - Осталось дней: 123456'");wait();verify(['Серия 123456 · Осталось 123456 дней'],'long-native');dims=p.evaluate("()=>{let e=document.querySelector('.activity--active .tvd-caption-upcoming'),s=getComputedStyle(e);return [e.scrollWidth,e.clientWidth,e.scrollHeight,e.clientHeight,s.fontSize,s.lineHeight,s.whiteSpace,s.maxHeight]}");print('long-dims',dims,flush=True);assert dims[0]<=dims[1]+1 and dims[2]<=dims[3]+1,dims
 p.evaluate("()=>document.querySelector('.activity--active .card.focus .card-watched__item > span').textContent='22 - Осталось дней: 22'");wait()
 # Saturation must follow the actual glass setting. Menus must not keep a
 # second live poster filter behind native popup material.
 if not LEGACY:
  p.evaluate("document.body.setAttribute('data-tvd-saturation','100')");wait();assert verify(['Серия 22 · Осталось 22 дня'],'saturation100')['caps'][0]['blur']=='blur(18px)'
  p.evaluate("document.body.classList.add('settings--open')");wait();assert not state()['caps'];p.evaluate("document.body.classList.remove('settings--open')")
 select(1);wait();verify(['Серия 3 · Остался 1 день','Сезон 1 · Серия 2'],'back-on-tv')
 # Native full recommendations reuse ordinary Card components, without the
 # TV OS home progress. The original Lampa timeline stays visible after blur.
 p.evaluate("()=>Lampa.Utils.trigger(document.querySelectorAll('.activity--active .tvd-home-shelf .card')[0],'hover:enter')")
 p.wait_for_function("Lampa.Activity.active().component==='full'");p.wait_for_selector('.activity--active .tvd-feature');p.wait_for_timeout(450)
 p.evaluate("()=>{let f=__captionFull;for(let i=0;f&&i<f.rows.length+1;i++){let item=f.items[f.active],el=item&&item.render(true);if(el&&el.querySelector&&el.querySelector('.card'))break;f.emit('down')}}");p.wait_for_selector('.activity--active .items-line .card',state='attached',timeout=8000);p.wait_for_timeout(350)
 rec=p.locator('.activity--active .items-line .card');assert rec.count()>=3
 if MODE=='mouse':rec.nth(1).hover()
 else:p.evaluate("()=>{let row=[...document.querySelectorAll('.activity--active .items-line')].find(x=>x.querySelectorAll('.card').length>=3);let c=row.querySelectorAll('.card')[1];Lampa.Controller.collectionSet(row);Lampa.Controller.collectionFocus(c,row)}")
 p.wait_for_function("document.querySelector('.activity--active .tvd-card-caption .tvd-caption-upcoming')?.textContent==='Серия 3 · Остался 1 день'",timeout=6000)
 s=state();print('full-recommend',json.dumps(s,ensure_ascii=False),flush=True);assert len(s['caps'])==1 and s['cards'][1]['bar'] and not s['caps'][0]['custom']
 if MODE=='mouse':rec.nth(2).hover()
 else:p.evaluate("()=>{let row=[...document.querySelectorAll('.activity--active .items-line')].find(x=>x.querySelectorAll('.card').length>=3);Lampa.Controller.collectionFocus(row.querySelectorAll('.card')[2],row)}")
 wait();s=state();assert s['cards'][1]['bar'] and not s['cards'][1]['hasCaption'],s
 # Back returns real Home with existing Timeline, no duplicate material.
 p.evaluate('Lampa.Activity.backward()');p.wait_for_function("Lampa.Activity.active().component==='main'");wait();assert len(state()['caps'])<=1
 if MODE=='keyboard':
  # Native category shortcut and real terminal More -> native category_full
  # route with the draft's one-row presentation; no new catalogue or labels.
  p.evaluate("()=>Lampa.Utils.trigger(document.querySelector('.tvd-home-tab[data-tvd-action=movie]'),'hover:enter')");p.wait_for_function("Lampa.Activity.active().component==='category'");p.wait_for_selector('.activity--active .tvd-home-shelf');p.wait_for_timeout(350)
  select(1);p.wait_for_function("document.querySelector('.activity--active .tvd-card-caption .tvd-caption-upcoming')?.textContent==='Серия 3 · Остался 1 день'",timeout=7000);verify(['Серия 3 · Остался 1 день','Сезон 1 · Серия 2'],'category')
  for i in range(25):
   if p.locator('.activity--active .card-more.focus').count():break
   p.keyboard.press('ArrowRight');p.wait_for_timeout(110)
  assert p.locator('.activity--active .card-more.focus').count();p.keyboard.press('Enter');p.wait_for_function("Lampa.Activity.active().component==='category_full'");p.wait_for_selector('.activity--active .tvd-home-grid');p.wait_for_timeout(350)
  select(1);p.wait_for_function("document.querySelector('.activity--active .tvd-card-caption .tvd-caption-upcoming')?.textContent==='Серия 3 · Остался 1 день'",timeout=7000);verify(['Серия 3 · Остался 1 день','Сезон 1 · Серия 2'],'native-more')
  p.keyboard.press('Escape');p.wait_for_function("Lampa.Activity.active().component==='category'");wait();assert len(state()['caps'])<=1
 # Turning off theme restores raw native text and independent holder state.
 p.evaluate("""()=>{Lampa.Storage.set('tvos_clean_enabled','off');Lampa.SettingsApi.getParam('agnative').find(a=>a.param.name==='tvos_clean_enabled').onChange('off')}""");wait();assert not p.locator('.tvd-card-caption').count() and not p.locator('body.tvd-captions').count()
 assert not errors,errors
 print('PASS native captions, late updates, no duplicates, progress/storage, Full/Back and cleanup',MODE,VIEW,LEGACY,flush=True)
run(checks,viewport=VIEW,touch=MODE=='touch')

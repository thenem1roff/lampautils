"""Entrance through a local CUB «Последнее добавление» row in the installed
real Lampa client. Native Full remains themed without any optional art."""
from native import R,run
import native
import os,json
TITLE='Призрачный кокаин: Рождественское ограбление'
native.fx=native.fx.replace("['Новинки','Сейчас смотрят'","['Последнее добавление','Сейчас смотрят'").replace("r===0?'now_playing':'row'+r","r===0?'cub_latest':'row'+r").replace("url:'?sort=now_playing'","url:'?sort=latest'").replace("n===0?'Линия прибоя'","n===0?'"+TITLE+"'")
# This legacy fixture tests absence/failure of all artwork, not the new path
# where Home already has a verified decoded image for the very same movie.
native.fx=native.fx.replace("backdrop_path:'/back-'+r+'-'+n+'.png'","backdrop_path:n===0?'':'/back-'+r+'-'+n+'.png'").replace("logo_path:'/logo-'+r+'-'+n+'.png'","logo_path:n===0?'':'/logo-'+r+'-'+n+'.png'").replace("logos:[{iso_639_1:'ru',file_path:'/logo-'+r+'-'+n+'.png',width:600,height:140,vote_count:20,vote_average:8}]","logos:n===0?[]:[{iso_639_1:'ru',file_path:'/logo-'+r+'-'+n+'.png',width:600,height:140,vote_count:20,vote_average:8}]")
BASE=os.getenv('TEST_BASELINE')
def test(p):
 errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
 p.evaluate("""()=>{Lampa.Storage.set('parser_use',true);
  window.__cond='none';let base=Lampa.Api.full;Lampa.Api.full=(o,ok,no)=>base(o,d=>{
   delete d.movie.images;delete d.movie.logo_path;
   if(__cond==='network')d.movie.backdrop_path='/no-image-qa.jpg';
   else {delete d.movie.backdrop_path;delete d.movie.background_image}
   if(__cond==='all'){delete d.movie.img;delete d.movie.poster_path}
   if(__cond==='restricted')d.movie.adult=true;
   if(__cond==='child')d.movie.restrict=18;
   d.videos={results:[{name:'Трейлер',key:'test',site:'YouTube',type:'Trailer'}]};
   ok(d)},no);
  window.__frameChecks={visible:0,wrong:0};
  function frame(){let a=document.querySelector('.activity--active:not(.activity--load)'),h=a?.querySelector('.full-start-new');
    if(h && !['restricted','light','pref','child'].includes(__cond) && getComputedStyle(a).opacity>0 && getComputedStyle(a.querySelector('.activity__body')).opacity>0){
     __frameChecks.visible++;if(!h.matches('.tvd-feature'))__frameChecks.wrong++;
    }requestAnimationFrame(frame)}requestAnimationFrame(frame);
 }""")
 p.add_script_tag(path=str(BASE or R/'lampa-tv-os-glass-duplicate.js'));p.wait_for_selector('.activity--active .tvd-home-shelf');p.wait_for_timeout(600)
 for cond in (['none'] if BASE else ['none','network','all','hiddenposter','pref','light','restricted','child']):
  p.evaluate("""s=>{__cond=s;Lampa.Storage.set('background',s!=='pref');Lampa.Storage.set('light_version',s==='light');
    Lampa.Storage.set('card_interfice_poster',s!=='hiddenposter');document.body.classList.toggle('no--poster',s==='hiddenposter');
    Lampa.Controller.toggle('content')}""",cond)
  if cond=='child':
   p.evaluate("()=>{window.lampa_settings.account_use=true;Lampa.Storage.set('account',{profile:{child:true,age:10},token:'synthetic-fixture-only'},true)}")
   assert p.evaluate("!!Lampa.Account.Permit.child")
  p.wait_for_timeout(280)
  row=p.locator('.activity--active .items-line').first
  assert row.locator('.items-line__title').inner_text()=='Последнее добавление'
  current=p.locator('.activity--active .items-line .card.focus');assert current.count()==1
  assert current.evaluate("el=>el.card_data.title")==TITLE
  p.keyboard.press('Enter');p.wait_for_selector('.activity--active:not(.activity--load) .full-start-new',state='visible');p.wait_for_timeout(450)
  r=p.evaluate("""()=>{let a=document.querySelector('.activity--active'),h=a.querySelector('.full-start-new'),left=h.querySelector('.full-start-new__left'),
    title=h.querySelector('.tvd-detail-info .tvd-home-title-text')||h.querySelector('.full-start-new__title'),buttons=h.querySelector('.full-start-new__buttons'),rect=h.getBoundingClientRect();
   return {route:Lampa.Activity.active().component,feature:h.matches('.tvd-feature'),fallback:h.matches('.tvd-no-landscape'),
    nativeBg:!!a.querySelector('.full-start__background'),title:title.textContent,logo:!!h.querySelector('.tvd-detail-info .tvd-home-logo:not([hidden])'),top:document.body.classList.contains('tvd-header'),
    height:rect.height,posterOn:getComputedStyle(left).display!=='none',reactionVisible:!!buttons.querySelector('.button--reaction')?.offsetWidth,
    nativeActions:[...buttons.children].filter(b=>b.matches('.selector')&&b.offsetWidth).map(b=>b.textContent.trim()),summary:h.querySelector('.tvd-detail-info .tvd-home-overview')?.textContent,
    posterVisible:(()=>{let p=left.querySelector('img');return p?.naturalWidth&&getComputedStyle(p).visibility!=='hidden'&&getComputedStyle(left).display!=='none'})()};
  }""")
  print(cond,json.dumps(r,ensure_ascii=False),flush=True)
  if BASE:assert not r['feature'];return
  if cond in ('restricted','pref','light','child'):assert not r['feature'],r
  else:
   assert r['route']=='full' and r['feature'] and r['fallback'] and r['top'] and not r['logo'] and r['title']==TITLE and r['height']>=440,r
   assert not r['reactionVisible'] and 'Торрент' in r['nativeActions'] and 'YouTube' in r['nativeActions'] and r['summary'],r
   if cond=='none':assert not r['nativeBg'] and r['posterVisible'],r
   if cond=='network':assert r['nativeBg'] and r['posterVisible'],r
   if cond in ('all','hiddenposter'):assert not r['posterVisible'],r
   if cond=='none' and os.getenv('SHOT_PATH'):p.screenshot(path=os.environ['SHOT_PATH'])
  p.keyboard.press('Escape');p.wait_for_function("()=>Lampa.Activity.active().component==='main'");p.wait_for_timeout(500)
  assert p.locator('.activity--active .tvd-feature').count()==0
 m=p.evaluate('__frameChecks');assert m['visible'] and not m['wrong'],m
 assert not errors,errors
 print('frames',m,'errors',errors,flush=True)
run(test)

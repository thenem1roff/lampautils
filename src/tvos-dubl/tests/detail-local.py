"""Private offline Lampa 3.5.3 native smoke suite. Only test fixtures, no media/torrent retrieval."""
from pathlib import Path
import json,mimetypes,io,sys,os
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
D=Path(__file__).resolve().parents[1]
APP=Path(os.environ['LAMPA_ROOT']).resolve()
REF=Path(os.environ.get('DUPLICATE_REFERENCE','old-duplicate.js'))
FX="""(()=>{window.__calls=[];window.__full=[];window.__nav=[];const method=kind=>kind==='tv';window.card=(kind,n)=>Object.assign({id:n||((method(kind)?2:1)*100),source:'cub',media_type:kind,release_date:'1990-11-16',first_air_date:'2020-05-01',poster_path:'/poster-tvd.jpg',backdrop_path:'/back-tvd.jpg',overview:'Две команды отправляются на поиски библиотеки и находят дорогу домой. '.repeat(5),images:{logos:[{iso_639_1:'ru',file_path:'/logo-tvd.png',width:600,height:180}]},production_companies:[],production_countries:[{iso_3166_1:'US',name:'США'}],genres:[{id:2,name:'комедия'},{id:4,name:'драма'}],vote_average:7.8},method(kind)?{title:'Тестовый сериал',name:'Тестовый сериал',original_name:'Test series',number_of_seasons:2,number_of_episodes:16,seasons:[{id:11,name:'Сезон 1',season_number:1,episode_count:8}],episode_run_time:[44]}:{title:'Тестовый фильм',original_title:'Test movie',runtime:115});
for(const [k,v] of Object.entries({language:'ru',source:'cub',platform:'browser',input_type:'keyboard',navigation_type:'head',start_page:'main',activity:'[]',glass_style:'true',background:'true',appletv_agnative_duplicate_perf_mode:'custom',appletv_agnative_duplicate_graphics_panel_blur:'high',appletv_agnative_duplicate_graphics_base:'common',appletv_agnative_duplicate_perf_mode_setup:'external',appletv_agnative_duplicate_perf_mode_pending:'false'}))localStorage.setItem(k,v);
const rows=()=>[{title:'Тест',source:'cub',url:'?sort=now_playing',row_name:'now_playing',page:1,total_pages:2,results:[card('movie'),card('tv')]}];
Object.defineProperty(window,'Lampa',{configurable:true,set(L){Object.defineProperty(window,'Lampa',{configurable:true,writable:true,value:L});L.Api.main=L.Api.category=(o,ok)=>{setTimeout(()=>ok(rows()),10);return (yes,no)=>no()};L.Api.list=(o,ok)=>setTimeout(()=>ok(rows()[0]),10);L.Api.full=(o,ok)=>setTimeout(()=>{__calls.push(o.id);ok({movie:o.card||card('movie'),persons:{cast:[{id:44,name:'Тестовый актёр',profile_path:'/poster-tvd.jpg'}],crew:[]},simular:{results:[card('movie',306)]},videos:{results:[{name:'Трейлер',key:'test',site:'YouTube',type:'Trailer'}]},reviews:{results:[]},collection:false})},8);L.Listener.follow('full', e=>{__full.push([e.type,e.name||'',e.object&&e.object.id,e.link&&e.link.items&&e.link.items.length]);if(e.type==='complite')window.lastFull=e});L.Listener.follow('activity',e=>__nav.push(e.type))},get(){return undefined}})})();"""
def png(logo=False):
 im=Image.new('RGB',(480,140) if logo else (640,360),'#263a60');draw=ImageDraw.Draw(im);draw.ellipse((140,30,475,425),fill='#b59b89');draw.rectangle((29,86,158,222),fill='#9d6666');bio=io.BytesIO();im.save(bio,format='PNG');return bio.getvalue()
P=png(); LOGO=png(True)
def run(mode='inspect',size=(1280,720)):
 with sync_playwright() as pw:
  br=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox','--disable-dev-shm-usage','--disable-background-networking']);pg=br.new_page(viewport=dict(width=size[0],height=size[1]),locale='ru-RU');errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  def route(r):
   u=urlsplit(r.request.url)
   if 'tvd.jpg' in u.path or 'logo-tvd.png' in u.path:return r.fulfill(content_type='image/png',body=LOGO if 'logo' in u.path else P,headers={'Access-Control-Allow-Origin':'*'})
   if u.hostname=='lab.test':
    p=(APP/(u.path.lstrip('/') or 'index.html')).resolve()
    if p.is_relative_to(APP) and p.is_file():return r.fulfill(content_type=mimetypes.guess_type(p.name)[0] or 'application/octet-stream',body=p.read_bytes())
   return r.fulfill(status=404,content_type='application/json',body='[]',headers={'Access-Control-Allow-Origin':'*'})
  pg.route('**/*',route);pg.add_init_script(FX);pg.goto('http://lab.test/',wait_until='domcontentloaded');pg.wait_for_function('window.appready===true',timeout=20000)
  if mode=='ref':pg.add_script_tag(path=str(REF))
  elif mode!='inspect':
   pg.add_style_tag(path=str(D/'home.css'));pg.add_style_tag(path=str(D/'detail.css'));pg.add_script_tag(path=str(D/'home.js'));pg.add_script_tag(path=str(D/'detail.js'));pg.evaluate("""(()=>{const L=Lampa;const context={Lampa:L,win:window,doc:document,$,active:()=>L.Activity.active(),material:'tvd-material'};createTVOSHome(context);window.testDetail=createTVOSDetail(context);function sync(reason,e){const a=L.Activity.active(),root=e&&e.body&&e.body[0]&&e.body[0].closest('.activity')||document.querySelector('.activity--active');document.body.classList.toggle('tvd-detail',!!(a&&a.component==='full'));if(a&&a.component==='full')testDetail.update(a,root,reason,e);else testDetail.destroy()} L.Listener.follow('activity',e=>sync('activity:'+e.type,e));L.Listener.follow('full',e=>sync('full:'+e.type,e));window.resync=()=>sync('route',null)})()""")
  pg.wait_for_timeout(600)
  for kind in (['movie','tv','long','restricted','brokeart'] if mode=='smoke' else ['movie','tv']):
   pg.evaluate("""kind=>{let d=card(kind==='tv'?'tv':'movie');if(kind==='long')d.overview='Полный текст описания. '.repeat(350);if(kind==='restricted')d.adult=true;if(kind==='brokeart')d.backdrop_path='/broken.jpg';Lampa.Activity.push({component:'full',id:d.id,method:kind==='tv'?'tv':'movie',source:'cub',card:d,title:d.title||d.name})}""",kind)
   try:pg.wait_for_selector('.activity--active:not(.activity--load) .full-start-new',state='attached',timeout=5500)
   except: print('BLOCK',kind,errs,pg.evaluate('()=>[document.body.innerText.slice(0,2000),__full,__nav]'),flush=True);raise
   pg.wait_for_timeout(650)
   if mode=='smoke':
    if kind=='restricted':
     assert pg.locator('.activity--active .tvd-feature').count()==0,(kind,'should retain native layout')
    else:
     assert pg.locator('.activity--active .tvd-feature').count()==1
     assert pg.locator('.activity--active .tvd-feature .rate--kp > div').last.inner_text()=='КП'
     box=pg.locator('.activity--active .full-start-new__buttons').bounding_box();assert box['y']+box['height']<=size[1],box
     assert pg.locator('.activity--active .tvd-source').count()>=1
     taps=pg.evaluate("""()=>{let h=document.querySelector('.activity--active .tvd-feature'), real=h.querySelector('.view--trailer'),btn=Array.from(h.querySelectorAll('.tvd-source')).find(x=>x.textContent==='YouTube'),item=lastFull.link.items[0];const extra=document.createElement('div');extra.className='full-start__button view--test';h.querySelector('.buttons--container').appendChild(extra);item.emit('groupButtons');const nativeWatch=window.getComputedStyle(h.querySelector('.button--play')).display!=='none';extra.remove();item.emit('groupButtons');const same=Array.from(h.querySelectorAll('.tvd-source')).find(x=>x.textContent==='YouTube')===btn,countBefore=h.querySelectorAll('.tvd-source').length;for(let i=0;i<5;i++)item.emit('groupButtons');let hits=0;$(real).off('hover:enter').on('hover:enter.tvdQA',()=>hits++);$(btn).trigger('hover:enter');const apiCalls=__calls.length;return {nativeWatch,same,hits,countBefore,countAfter:h.querySelectorAll('.tvd-source').length,apiCalls}}""")
     assert not taps['nativeWatch'] and taps['same'] and taps['hits']==1 and taps['countAfter']==taps['countBefore'],taps
     if kind=='long':
      more=pg.locator('.activity--active .tvd-more');assert more.is_visible()
      pg.evaluate("()=>$('.activity--active .tvd-more').trigger('hover:enter')")
      assert pg.locator('.modal .about').inner_text().startswith('Полный текст описания.')
      assert len(pg.locator('.modal .about').inner_text()) > 6000
      pg.evaluate('Lampa.Controller.back()');pg.wait_for_timeout(300)
      assert pg.locator('.activity--active .tvd-more.focus').count()==1
     print('PASS',kind,taps,box,flush=True)
   inf=pg.evaluate("""()=>{const act=document.querySelector('.activity--active'),hero=act.querySelector('.full-start-new');const shape=x=>{if(!x)return null;let s=getComputedStyle(x),r=x.getBoundingClientRect();return [x.className,[r.x,r.y,r.width,r.height].map(Math.round),[s.fontSize,s.lineHeight,s.backgroundColor,s.order,s.maxWidth,s.maxHeight,s.backgroundImage.slice(0,150)],x.textContent.trim().slice(0,55)]};return {version:Lampa.Manifest.app_version,events:__full,nav:__nav,body:document.body.className,parents:[hero.parentElement,hero.parentElement.parentElement,hero.parentElement.parentElement.parentElement,act,...act.querySelectorAll('.full-start__background,.glass-cinema-art,.glass-cinema-shade')].map(shape),hero:[hero,...hero.querySelector('.full-start-new__right').children,...hero.querySelector('.full-start-new__buttons').children].map(shape),bg:(act.querySelector('.full-start__background')||{}).src,control:Lampa.Controller.enabled().name}}""")
   print(json.dumps(inf,ensure_ascii=False),flush=True);pg.screenshot(path=str(D/(mode+'-'+kind+'.png')))
   pg.evaluate('Lampa.Controller.back()');pg.wait_for_timeout(700)
   if mode=='smoke':assert pg.evaluate("Lampa.Activity.active().component==='main'")
  print('errors',errs,flush=True);assert not errs; br.close()
if __name__=='__main__':run(sys.argv[1] if len(sys.argv)>1 else 'inspect')

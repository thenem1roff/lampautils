"""Approved torrent UI: run against actual native Lampa with no real provider,
TorrServer, torrent URLs or playback. Satisfies normal movie->Torrent entry."""
from native import *
import os,copy
mode=os.getenv('TORRENT_CASE','tv')
REFERENCE=os.getenv('SCALE_REFERENCE_PLUGIN')
OUTPUT=os.getenv('SCALE_EVIDENCE','/tmp')
sizes=(3440,1440) if mode=='ultrawide' else (2048,814) if mode=='large' else (1180,820) if mode=='touch' else (780,1050) if mode=='portrait' else (1280,720)
def packet():
 out=[]
 for i in range(25):
  q=['2160p','1080p','720p'][i%3]
  # Exercise long names, missing details and native pagination.
  title='Вымышленный фильм %02d WEB-DL %s | HEVC | DUB | Original'%(i+1,q)
  if i==1:title+=' | Длинная дополнительная строка информации о дорожках / ' + 'TESTFIELD'*6
  w,h=[(3840,2160),(1920,1080),(1280,720)][i%3]
  d=dict(Title=title,Size=(24-i)*1024**3 if i<24 else 0,Seeders=400-i*8,Peers=i+5,Tracker='Demo '+str(i%3),PublishDate='2026-12-24T12:00:00Z',hash='%040x'%(i+1),info={'voices':['Дубляж']},ffprobe=[dict(codec_type='video',width=w,height=h),dict(codec_type='audio',channels=6,tags={'language':'rus','title':'Дубляж'}),dict(codec_type='audio',channels=2,tags={'language':'eng'}),dict(codec_type='subtitle',tags={'language':'rus'})])
  if i<3:
   d.update(Size=int([567.6*1024**2,4.13*1024**3,1023.99*1024**3][i]),viewed=True)
  if i==3:d.pop('ffprobe')
  out.append(d)
 return out
def go(p):
 errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
 p.evaluate("""([data,mode])=>{
  Lampa.Storage.set('parser_use',true);Lampa.Storage.set('tvos_clean_material','glass');Lampa.Storage.set('torrents_sort','popular');
  Lampa.Storage.set('torrserver_tracktimecode',false);if(mode==='serial')Lampa.Storage.set('appletv_agnative_duplicate_season_collapse','on');
  if(mode==='legacy'){let sup=CSS.supports.bind(CSS);CSS.supports=function(k,v){if(String(k).indexOf('backdrop-filter')>=0)return false;return sup(k,v);};}
  window.__testProviderCalls=0;window.__testOpens=0;window.__testPlay=0;window.__testFiles=0;
  Lampa.Parser.get=(o,okay)=>{window.__testProviderCalls++;setTimeout(()=>okay({Results:JSON.parse(JSON.stringify(data))}),20);};
  Lampa.Torserver.url=()=> 'http://lab.test/local-fixture-only';
  Lampa.Torserver.ip=()=> 'http://lab.test/local-fixture-only';
  Lampa.Torserver.connected=(yes)=>yes();
  Lampa.Torserver.gstCheck=()=>{};
  Lampa.Torserver.hash=(o,yes)=>{window.__testOpens++;yes({hash:'0000000000000000000000000000000000001234'});};
  Lampa.Torserver.files=(h,yes)=>{window.__testFiles++;yes({file_stats:mode==='serial'?[{id:1,path:'Fixture/S01E01.mkv',length:1024**3},{id:2,path:'Fixture/S01E02.mkv',length:1024**3},{id:3,path:'Fixture/S02E01.mkv',length:1024**3}]:[{id:1,path:'Fixture Movie.mkv',length:1024**3},{id:2,path:'Fixture Extras.mp4',length:1024**2}]});};
  if(mode==='serial')Lampa.Api.seasons=(movie,seasons,yes)=>yes({1:{episodes:[{episode_number:1,name:'Первая серия',runtime:50,air_date:'2026-03-01'},{episode_number:2,name:'Вторая серия',runtime:50,air_date:'2026-03-08'}]},2:{episodes:[{episode_number:1,name:'Новая серия',runtime:50,air_date:'2026-12-01'}]}});

  Lampa.Torserver.clear=()=>{};Lampa.Torserver.drop=()=>{};
  Lampa.Torserver.viewed=(h,yes)=>yes([]);
  Lampa.Player.play=()=>window.__testPlay++; // prevent any actual playback in this test
  window.nativeClock=document.querySelector('.head .head__time');
  window.nativeTitle=document.querySelector('.head .head__title');
  window.nativeMenu=document.querySelector('.head .head__menu-icon');
  window.nativeBack=document.querySelector('.head .head__body>.head__backward');
 }""",[packet(),mode])
 p.add_script_tag(path=REFERENCE or str(R/'lampa-tv-os-glass-duplicate.js'));p.wait_for_timeout(250)
 # Native movie card and its Torrent action (not Activity.push('torrents')).
 p.evaluate("""mode=>{let m=__qaCard(mode==='serial'?1:0);Lampa.Activity.push({component:'full',method:mode==='serial'?'tv':'movie',source:'cub',id:m.id,card:m,title:m.title||m.name});}""",mode)
 p.wait_for_selector('.activity--active:not(.activity--load) .full-start-new',state='attached',timeout=8000)
 p.wait_for_timeout(400)
 p.evaluate("""()=>{let full=document.querySelector('.activity--active'),a=full.querySelector('.tvd-source[aria-label="Торрент"]')||full.querySelector('.view--torrent');if(!a)throw Error('native Torrent action missing');Lampa.Utils.trigger(a,'hover:enter')}""")
 p.wait_for_selector('.activity--active:not(.activity--load) .torrent-item',state='visible',timeout=10000)
 p.wait_for_timeout(400)
 p.evaluate("""()=>{window.rows=Array.from(document.querySelectorAll('.activity--active .torrent-item'));window.nativeFields=rows.map(e=>Array.from(e.querySelectorAll('.torrent-item__title,.torrent-item__ffprobe,.torrent-item__details>div')));window.firstRows=document.querySelector('.activity--active .torrent-list');window.firstParser=__testProviderCalls;}""")
 normal=p.evaluate("""()=>({route:Lampa.Activity.active().component,rows:rows.length,using:bodyClass(),header:headChecks(),movie:document.querySelector('.activity--active .explorer__left').getBoundingClientRect().width,fields:rows[0].innerText,theme:window.__LAMPAGLASS_ACTIVE_VERSION__})""".replace("bodyClass()","document.body.classList.contains('tvd-torrents')").replace("headChecks()","(()=>{let n=document.querySelector('.head .tvd-home-nav');return n&&[n.querySelectorAll('.tvd-home-tab').length,n.querySelectorAll('.tvd-home-command').length,document.querySelector('.head .tvd-head-dock .head__time')===nativeClock]})()"))
 print('native route',mode,normal,flush=True)
 assert normal['using'] and normal['route']=='torrents' and normal['rows']==20 and 'Вымышленный фильм' in normal['fields'],normal
 if mode!='portrait':
  assert normal['header']==[4,5,True],normal
 else: assert normal['header'] is None,normal
 assert normal['movie']==0,normal
 # Focus on same native row; no per-row filter; all visible fields untouched.
 p.evaluate("""()=>{let rs=document.querySelectorAll('.activity--active .torrent-item');Lampa.Controller.collectionFocus(rs[0],document.querySelector('.activity--active .torrent-list'));}""")
 p.wait_for_timeout(200)
 def snapshot():
  return p.evaluate("""()=>{let row=document.querySelector('.activity--active .torrent-item.focus')||document.querySelector('.activity--active .torrent-item');let s=getComputedStyle(row),b=row.getBoundingClientRect(),det=row.querySelector('.torrent-item__details'),f=k=>row.querySelector(k),box=e=>{let b=e.getBoundingClientRect();return [Math.round(b.x),Math.round(b.right),Math.round(b.top),Math.round(b.bottom)]};return {title:row.querySelector('.torrent-item__title').textContent,focus:row.classList.contains('focus'),bg:s.backgroundColor,blur:s.backdropFilter||'none',outline:getComputedStyle(row,'::after').display,row:box(row),name:box(f('.torrent-item__title')),seeds:box(f('.torrent-item__seeds')),size:box(f('.torrent-item__size')),font:parseFloat(getComputedStyle(document.querySelector('.torrent-list')).fontSize),sameFields:nativeFields.every((a,i)=>a.every(e=>rows[i].contains(e))),metrics:row.innerText,nav:document.querySelector('.tvd-home-nav')&&getComputedStyle(document.querySelector('.tvd-home-nav')).backdropFilter}}""")
 def geometry():
  return p.evaluate("""()=>{let file=document.querySelector('.activity--active .explorer__files'), fr=file.getBoundingClientRect(), filter=file.querySelector('.torrent-filter').getBoundingClientRect(), head=document.querySelector('.head').getBoundingClientRect(),first=rows[0], row=first.getBoundingClientRect(), eye=first.querySelector('.torrent-item__viewed'), b=eye.getBoundingClientRect();
   let stats=rows.slice(0,3).map(e=>{let details=e.querySelector('.torrent-item__details'),s=e.querySelector('.torrent-item__size'), ps=getComputedStyle(details,'::after'),r=e.getBoundingClientRect(),range=document.createRange();range.selectNodeContents(s);let txt=range.getBoundingClientRect();
      let line=r.right-parseFloat(ps.right)-parseFloat(ps.width)-1;return {text:s.textContent,gap:txt.left-line,right:r.right-txt.right,separator:ps.display!=='none'};});
   let points=[[b.left+2,b.top+b.height/2],[b.right-2,b.top+b.height/2],[b.left+b.width/2,b.top+2],[b.left+b.width/2,b.bottom-2]];
   return {stats:stats,center:Math.abs((fr.left+fr.right)/2-innerWidth/2),filterCenter:Math.abs((filter.left+filter.right)/2-(fr.left+fr.right)/2),headBottom:head.bottom,filterTop:filter.top,eye:[b.x,b.y,b.width,b.height],anchor:[b.x+b.width/2-row.x,b.y+b.height/2-row.y],visible:points.map(q=>eye.contains(document.elementFromPoint(q[0],q[1]))),hits:points.map(q=>{let e=document.elementFromPoint(q[0],q[1]);return e&&e.className}),controller:Lampa.Controller.enabled().name,body:document.body.className};}""")
 g=geometry();print('layout',g,flush=True)
 assert g['center']<4 and g['filterCenter']<4 and g['filterTop']>=g['headBottom']-2,g
 assert max(map(abs,g['anchor']))<2 and all(g['visible']),g
 assert all(not x['separator'] or (x['gap']>=2 and x['right']>=2) for x in g['stats']),g
 a=snapshot();print('styled',a,flush=True)
 assert a['blur']=='none' and a['sameFields'] and a['name'][1]<=a['row'][1] and a['size'][1]<=a['row'][1] and a['seeds'][1]<=a['row'][1],a
 if mode not in ('portrait','touch'):
  assert a['outline']=='none' and a['bg']=='rgba(255, 255, 255, 0.16)',a
  assert 'blur' in a['nav'] if mode!='legacy' else a['nav']=='none'
  assert a['name'][1]<=a['size'][0] and a['name'][1]<=a['seeds'][0],a
 # The new UI still exposes 80–140 in 10% steps; actual list size is
 # 64..112% of the former reference. Use the same native parameter callback.
 def change_scale(n,id='torrents'):
  p.evaluate("""([n,id])=>{let key='appletv_agnative_duplicate_scale_'+id;Lampa.Storage.set(key,String(n));const param=(Lampa.SettingsApi.getParam('agnative_appearance')||[]).concat(Lampa.SettingsApi.getParam('agnative')||[]).find(x=>x.param.name===key);if(!param||!param.onChange)throw Error('missing scale parameter '+id);param.onChange(String(n));}""",[n,id])
  p.wait_for_timeout(120)
 w,h=sizes; native_size=max(14,min(1.55*h/100,1.35*w/100,22))
 expected_baseline=native_size*(1 if REFERENCE else .8)
 def text_size(sel):
  return p.locator(sel).first.evaluate("e=>parseFloat(getComputedStyle(e).fontSize)")
 toolbar=text_size('.activity--active .torrent-filter')
 global_head=text_size('.head')
 def verify_metrics(data):
  assert abs(data['font']-expected_baseline*data['pct']/100)<.04,data
  assert abs(text_size('.activity--active .torrent-filter')-toolbar)<.01
  assert abs(text_size('.head')-global_head)<.01
 scale=[]
 for pct in [100,80,90,110,120,130,140,100]:
  change_scale(pct);q=snapshot();d={k:q[k] for k in ('font','row','size','seeds','name')};d['pct']=pct
  verify_metrics(d);scale.append(d)
  assert d['row'][0]<=d['name'][0]<=d['name'][1]<=d['row'][1] and d['row'][0]<=d['size'][0]<=d['size'][1]<=d['row'][1],d
  geom=geometry()
  assert all(not x['separator'] or (x['gap']>=2 and x['right']>=2) for x in geom['stats']),geom
  eye=geom['eye'];
  if eye[1]>=geom['headBottom']+20 and eye[1]+eye[3]<=h-4:assert all(geom['visible']),geom
 print('TORRENTS SCALE',json.dumps({'baseline':native_size,'reference':bool(REFERENCE),'options':scale,'toolbar':toolbar,'global_header':global_head}),flush=True)
 # Native keyboard down and actual pointer activation (tap on touch).
 p.keyboard.press('ArrowDown');p.wait_for_timeout(350);d=snapshot()
 if mode!='touch':assert d['title']!=a['title'],(a,d)
 # Selected row has long name; never overlaps right edge.
 if mode not in ('portrait','serial'): assert d['name'][1]<=d['size'][0] and d['name'][1]<=d['seeds'][0],d
 # Native sorting menu must still open and restore the row.
 p.evaluate("""()=>Lampa.Utils.trigger(document.querySelector('.activity--active .filter--sort'),'hover:enter')""")
 p.wait_for_selector('.selectbox--open .selectbox-item')
 p.keyboard.press('Escape');p.wait_for_timeout(250)
 assert p.evaluate("Lampa.Activity.active().component==='torrents'")
 # The filter and title-search controls still open their native select. From
 # a result row at its left edge the hidden poster must never swallow focus.
 if mode=='tv':
  for sel in ('.filter--filter','.filter--search'):
   p.evaluate("sel=>Lampa.Utils.trigger(document.querySelector('.activity--active '+sel),'hover:enter')",sel)
   p.wait_for_selector('.selectbox--open .selectbox-item')
   p.keyboard.press('Escape');p.wait_for_timeout(170)
  p.evaluate("()=>Lampa.Controller.collectionFocus(rows[0],firstRows)")
  p.keyboard.press('ArrowLeft');p.wait_for_timeout(250)
  assert p.evaluate("Lampa.Controller.enabled().name==='menu'"),p.evaluate("Lampa.Controller.enabled().name")
  p.keyboard.press('Escape');p.wait_for_timeout(250)
  assert p.evaluate("Lampa.Activity.active().component==='torrents' && Lampa.Controller.enabled().name==='content'")
 if mode=='tv':
  p.evaluate("""()=>{let all=document.querySelectorAll('.activity--active .torrent-item');Lampa.Controller.collectionFocus(all[all.length-1],document.querySelector('.activity--active .torrent-list'));}""")
  p.wait_for_timeout(300);p.keyboard.press('ArrowDown');p.wait_for_timeout(400)
  assert p.evaluate("document.querySelectorAll('.activity--active .torrent-item').length")==25
  print('pagination native row count',p.evaluate("document.querySelectorAll('.activity--active .torrent-item').length"))
 # Open the native first row; only Torserver data source was replaced. Native
 # Torrent.open, loading, two real native file rows and modal are untouched.
 p.evaluate("""()=>{let r=document.querySelector('.activity--active .torrent-item');Lampa.Controller.collectionFocus(r,document.querySelector('.activity--active .torrent-list'));}""")
 p.wait_for_timeout(400)
 if mode=='touch':
  box=p.locator('.activity--active .torrent-item').first.bounding_box()
  p.touchscreen.tap(box['x']+box['width']/2,box['y']+box['height']/2)
  p.wait_for_timeout(100)
  if not p.locator('.modal').count():
   p.touchscreen.tap(box['x']+box['width']/2,box['y']+box['height']/2)
 elif mode=='large':
  box=p.locator('.activity--active .torrent-item').first.bounding_box()
  p.mouse.click(box['x']+box['width']/2,box['y']+box['height']/2)
 else:p.keyboard.press('Enter')
 p.wait_for_selector('.modal .torrent-files .torrent-serial' if mode=='serial' else '.modal .torrent-files .torrent-file',timeout=10000)
 p.wait_for_timeout(250)
 ef=p.evaluate("""()=>{let fs=document.querySelector('.modal .torrent-files');let el=fs.querySelector('.torrent-file,.torrent-serial');return {files:fs.querySelectorAll('.torrent-file,.torrent-serial').length,handler:!!fs.querySelector('.selector'),blur:getComputedStyle(el).backdropFilter,bg:getComputedStyle(el).backgroundColor,opened:__testOpens,played:__testPlay,loading:__testFiles}}""");print('native file modal',ef,flush=True)
 assert ef['files']==(3 if mode=='serial' else 2) and ef['handler'] and ef['blur']=='none' and ef['opened']==1 and ef['played']==0 and ef['loading']>=1,ef
 if mode=='serial':
  ep=p.evaluate("""()=>{let fs=document.querySelector('.torrent-files');return {seasonToggles:fs.querySelectorAll('.glass-season-toggle').length,rows:[...fs.querySelectorAll('.torrent-serial')].map(e=>[e.textContent.trim().slice(0,200),getComputedStyle(e).backdropFilter])}}""")
  print('series',ep,flush=True)
  assert len(ep['rows'])==3 and all(q[1]=='none' for q in ep['rows']),ep
  assert ep['seasonToggles']==2,ep
  # The existing season toggle, not a new theme handler.
  p.evaluate("()=>{let e=document.querySelector('.torrent-files .glass-season-toggle');Lampa.Utils.trigger(e,'hover:enter')}");p.wait_for_timeout(200)
  assert p.evaluate("document.querySelectorAll('.torrent-files .glass-season-hidden').length")>0
  p.evaluate("()=>Lampa.Utils.trigger(document.querySelector('.torrent-files .glass-season-toggle'),'hover:enter')");p.wait_for_timeout(150)
 # Change only the file-list scale while it owns input; verify row geometry
 # and that neither the modal header nor the underlying lists are resized.
 modal_title=text_size('.modal .modal__title'); fr=text_size('.activity--active .torrent-list'); file_sizes=[];
 assert p.evaluate("!!document.querySelector('.modal .torrent-files') && getComputedStyle(document.querySelector('.activity--active .explorer__files')).visibility==='hidden'")
 for pct in [100,80,90,110,120,130,140,100]:
  change_scale(pct,'episodes')
  measured=text_size('.modal .torrent-files');assert abs(measured-expected_baseline*pct/100)<.04,(pct,measured,expected_baseline)
  assert abs(text_size('.modal .modal__title')-modal_title)<.01
  assert abs(text_size('.activity--active .torrent-list')-fr)<.01
  bounds=p.evaluate("""()=>{let row=document.querySelector('.modal .torrent-files .torrent-file,.modal .torrent-files .torrent-serial');let mr=row.getBoundingClientRect();return [...row.querySelectorAll('.torrent-file__size,.torrent-file__exe,.torrent-serial__size,.torrent-serial__exe')].map(e=>{let b=e.getBoundingClientRect();return [Math.round(b.x-mr.x),Math.round(mr.right-b.right)];});}""")
  assert all(min(b)>=0 for b in bounds),bounds
  file_sizes.append([pct,measured,bounds])
 print('FILES SCALE',json.dumps({'reference':bool(REFERENCE),'options':file_sizes,'title':modal_title}),flush=True)
 p.screenshot(path=OUTPUT+'/tvd-torrent-files-'+mode+'.png')
 p.keyboard.press('Escape');p.wait_for_timeout(450)
 assert p.evaluate("Lampa.Activity.active().component==='torrents'&&Lampa.Controller.enabled().name==='content'")
 p.screenshot(path=OUTPUT+'/tvd-torrents-'+mode+'.png')
 p.keyboard.press('Escape');p.wait_for_timeout(450)
 assert p.evaluate("Lampa.Activity.active().component==='full' && !document.body.classList.contains('tvd-torrents') && !document.body.classList.contains('tvd-torrent-ready') && nativeTitle.parentNode.classList.contains('head__body') && nativeMenu.parentNode.classList.contains('head__body')")
 p.keyboard.press('Escape');p.wait_for_timeout(450)
 assert p.evaluate("Lampa.Activity.active().component==='main'")
 assert not errors,errors
 print('PASS native route, scale, focus, real controls, native file modal, Back and cleanup',mode,flush=True)
run(go,viewport=sizes,touch=(mode=='touch'))

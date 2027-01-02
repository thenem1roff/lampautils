"""Pure native media grids use one horizontal row, native Next/page cache,
not new cards. Real Filter and native More, synthetic provider only."""
from native import *
import native
SCALE=os.getenv('GRID_SCALE','140')
native.fx=native.fx.replace("url:'?sort=now_playing'","url:'qa-no-native-next'")+"\nlocalStorage.setItem('appletv_agnative_duplicate_scale_home_cards','"+SCALE+"');localStorage.setItem('appletv_agnative_duplicate_scale_header','"+SCALE+"');"
mode=os.environ.get('GRID_CASE','tv')
sizes=(2048,814) if mode=='wide' else (3440,1440) if mode=='ultrawide' else (1180,820) if mode=='touch' else (1280,720)
def go(p):
 ev=p.evaluate;w=p.wait_for_timeout;key=p.keyboard.press
 errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
 p.add_script_tag(path=str(R/'lampa-tv-os-glass-duplicate.js'))
 p.wait_for_selector('.tvd-home-shelf');w(250)
 ev("""()=>{window.gridCalls=[];window.gridFail=true;window.gridPacket=(n,mixed)=>({page:n,total_pages:7,total_results:140,results:Array.from({length:20},(_,i)=>__qaCard((n-1)*20+i,2)).map((c,i)=>mixed&&i===5?{id:99003,source:'cub',name:'Person',gender:1,media_type:'person',profile_path:'/p.png'}:c)});
 Lampa.Api.list=(o,yes,no)=>{let n=+(o.page||1);gridCalls.push([o.source,o.url,n]);let fail=n===2&&gridFail; if(fail)gridFail=false;setTimeout(()=>{if(fail)no({status:503});else yes(gridPacket(n,String(o.url).includes('mixed')&&(String(o.url)!=='late-mixed'||n>1)))},n===1?10:600);};
 }""")
 def choose(q):
  p.locator(q).first.wait_for(state='visible',timeout=8000)
  ev("q=>Lampa.Utils.trigger(document.querySelector(q),'hover:enter')",q)
 def state():
  return ev("""()=>{let a=Lampa.Activity.active(),c=a.activity.component,r=c.scroll&&c.scroll.render(true),b=c.body,all=b&&[...b.querySelectorAll('.card')],sel=c.last,box=e=>{let b=e.getBoundingClientRect();return[b.x,b.y,b.width,b.height]};return {route:a.component,page:a.page,controller:Lampa.Controller.enabled().name,source:a.source,hero:!!document.querySelector('.activity--active .tvd-home-stage'),horizontal:r&&r.classList.contains('tvd-grid-scroll'),count:c.items.length,rendered:all&&all.length,ids:all&&all.map(x=>x.card_data.id),selected:sel&&sel.card_data&&sel.card_data.id,focus:sel&&sel.classList.contains('focus'),selectedBox:sel&&box(sel),y:all&&[...new Set(all.map(x=>Math.round(x.getBoundingClientRect().y)))],position:c.scroll&&c.scroll.position(),pWidth:r?.clientWidth,loading:c.next_wait||false,calls:gridCalls,nav:!!document.querySelector('.head .head__navigator')}}""")
 # Actual left Filter -> native select -> Start.
 ev("Lampa.Controller.toggle('menu')");w(260);choose('.menu__item[data-action=filter]');choose('.selectbox--open .selectbox-item:first-child')
 p.wait_for_selector('.activity--active .tvd-home-grid .card',timeout=10000);w(500)
 a=state();print('filter',a,flush=True)
 assert a['route']=='category_full' and a['hero'] and a['horizontal'] and a['count']==20 and len(a['y'])==1,a
 assert a['nav'],a
 # All rows are original nodes: no copies, exact id order.
 ev("()=>{window.originalFirst=Lampa.Activity.active().activity.component.items[0].html;window.originalScroll=Lampa.Activity.active().activity.component.scroll}")
 # Native Back and full-card entry preserve selected id.
 if mode!='touch':
  key('ArrowRight');w(450);b=state();assert b['selected']!=a['selected'],(a,b)
 else:
  ev("()=>Lampa.Utils.trigger(document.querySelector('.activity--active .tvd-home-grid .card'),'hover:touch')")
  w(200)
 if mode=='wide':
  # LMB drag: movement should not open full; selected poster remains in sight.
  b0=p.locator('.activity--active .tvd-home-grid .card').nth(3).bounding_box();x=b0['x']+b0['width']*.45;y=b0['y']+b0['height']*.5
  p.mouse.move(x,y);p.mouse.down();p.mouse.move(x-420,y,steps=12);p.mouse.up();w(400)
  d=state();print('mouse-drag',d,flush=True);assert d['route']=='category_full' and d['position']!=a['position'],d
 if mode=='touch':
  # Real browser touch gesture (not dispatchEvent, which cannot scroll).
  cdp=p.context.new_cdp_session(p)
  cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':800,'y':630}]})
  for x in range(760,240,-35):
   cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x,'y':630}]});w(20)
  cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});w(650)
  d=state();print('touch-drag',d,flush=True);assert d['position']!=0,d
 # Page 2 fails once, native retry after a genuine focus/Right gesture.
 if mode=='tv':
  w(1100)
  for n in range(90):
   key('ArrowRight');w(75)
   if len([v for v in state()['calls'] if v[2]==2])>=2 and state()['count']>=40:break
  q=state();print('retry',q,flush=True)
  assert [v[2] for v in q['calls']][:3]==[1,2,2] and q['count']>=40,q
  # Traverse by native focus at near-end, then continue by actual arrows.
  for pg in range(3,8):
   for trial in range(12):
    ev("""()=>{let c=Lampa.Activity.active().activity.component,last=c.items[c.items.length-1].html;Lampa.Controller.collectionFocus(last,c.scroll.render(true));}""")
    w(250);key('ArrowRight');w(550)
    if state()['count']>=pg*20:break
   q=state();print('append-page',pg,q['count'],q['rendered'],q['selected'],q['position'],flush=True)
   assert q['count']>=pg*20 and q['route']=='category_full' and len(q['y'])==1,q
  if state()['controller']=='select':
   key('Escape');w(200)
  ev("""()=>{let c=Lampa.Activity.active().activity.component;window.beforeRecycleId=c.items[125].data.id;Lampa.Controller.collectionFocus(c.items[125].html,c.scroll.render(true));}""");w(900)
  q=state();print('recycle',q,flush=True)
  assert q['selected']==ev('beforeRecycleId') and q['count']==140 and q['rendered']<140,q
  # First cached page is recycled, not cloned or rebuilt.
  assert ev("""()=>Lampa.Activity.active().activity.component.items[0].html===originalFirst&&Lampa.Activity.active().activity.component.scroll===originalScroll""")
 before=state()
 ev("""()=>{let c=Lampa.Activity.active().activity.component;Lampa.Utils.trigger(c.last,'hover:enter')}""")
 p.wait_for_selector('.activity--active .tvd-feature',timeout=10000); key('Escape');p.wait_for_selector('.activity--active .tvd-home-grid');w(400)
 after=state();print('full-back',before['selected'],after['selected'],before['selectedBox'],after['selectedBox'],flush=True)
 assert before['selected']==after['selected'],(before,after)
 p.screenshot(path='/tmp/tvd-grid-'+mode+'.png')
 # Nested filter result's native Back returns to main.
 key('Escape');w(550);assert ev("Lampa.Activity.active().component==='main'")
 # Real More (from first native main line), Back stays native.
 if mode=='tv':
  ev("""()=>{let row=document.querySelector('.activity--active .items-line'),more=row.querySelector('.card-more');if(more)Lampa.Utils.trigger(more,'hover:enter')}""");w(500)
  if ev("Lampa.Activity.active().component")!='category_full':
   for i in range(24):
    if ev("!!document.querySelector('.activity--active .card-more.focus')"):break
    key('ArrowRight');w(70)
   key('Enter')
  p.wait_for_selector('.activity--active .tvd-home-grid',timeout=8000);assert state()['route']=='category_full'
  key('Escape');w(450);assert ev("Lampa.Activity.active().component==='main'")
  # Mixed person/folder data must remain native. No hidden or cloned items.
  ev("Lampa.Activity.push({component:'category_full',url:'mixed',source:'cub',title:'Mixed',page:1})")
  p.wait_for_selector('.activity--active .mapping--grid .card');w(350)
  assert not ev("!!document.querySelector('.activity--active .tvd-home-grid')") and not state()['horizontal'],state()
  key('Escape');w(350)
  ev("Lampa.Activity.push({component:'category_full',url:'late-mixed',source:'cub',title:'Late mixed',page:1})")
  p.wait_for_selector('.activity--active .tvd-home-grid');w(1150)
  ev("""()=>{let c=Lampa.Activity.active().activity.component;Lampa.Controller.collectionFocus(c.items[c.items.length-1].html,c.scroll.render(true));}""")
  for i in range(10):
   key('ArrowRight');w(250)
   if not state()['horizontal']:break
  q=state();print('late mixed fallback',q,flush=True)
  assert not q['horizontal'] and not q['hero'] and 99003 in q['ids'],q
 assert not errors,errors
 print('PASS native pure Filter/grid and fallback',mode,'scale',SCALE,flush=True)
run(go,viewport=sizes,touch=mode=='touch')

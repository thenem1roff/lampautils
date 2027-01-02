"""Actual Lampa 3.5.3 with local fixtures; no real source is invoked."""
from native import run,R
import os,json

def go(pg):
 errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
 pg.evaluate("""()=>{Lampa.Storage.set('parser_use',true);let orig=Lampa.Api.full;Lampa.Api.full=(o,ok,no)=>orig(o,d=>{d.videos={results:[{name:'Трейлер',key:'test',site:'YouTube',type:'Trailer'}]};ok(d)},no);window.__testFull=null;Lampa.Listener.follow('full',e=>{if(e.type==='complite')window.__testFull=e});window.__testHits=[];}""")
 if os.environ.get('TVOS_RATING_HELPER'):
  pg.add_script_tag(path=os.environ['TVOS_RATING_HELPER']);pg.add_style_tag(path=os.environ['TVOS_RATING_CSS'])
 pg.add_script_tag(path=str(R/'lampa-tv-os-glass-duplicate.js'))
 pg.wait_for_selector('.tvd-home-number',state='visible');pg.wait_for_timeout(300)
 home=pg.evaluate("""()=>{let e=document.querySelector('.tvd-home-number'),s=getComputedStyle(e);return [s.fontWeight,s.fontFamily,s.fontSize]}""")
 for n in (0,1):
  pg.evaluate("""n=>{let d=__qaCard(n);Lampa.Activity.push({component:'full',id:d.id,method:n?'tv':'movie',source:'cub',card:d,title:d.title||d.name})}""",n)
  pg.wait_for_selector('.activity--active:not(.activity--load) .tvd-feature .full-start-new__buttons',state='visible');pg.wait_for_timeout(350)
  base=pg.evaluate("""()=>{let a=document.querySelector('.activity--active'),h=a.querySelector('.tvd-feature'),play=h.querySelector('.button--play'),r=h.querySelector('.tvd-detail-info .tvd-home-number'),rs=getComputedStyle(r),item=__testFull.link.items[0];return {playHidden:getComputedStyle(play).display==='none',playSelector:play.classList.contains('selector'),sources:[...h.querySelectorAll('.tvd-source')].map(e=>e.textContent),focus:item.last&&item.last.className,focused:[...h.querySelectorAll('.focus')].map(e=>e.className),rating:[rs.fontWeight,rs.fontFamily,rs.fontSize]}}""")
  assert base['playHidden'] and not base['playSelector'] and base['rating']==home,base
  assert 'YouTube' in base['sources'] and 'Торрент' in base['sources'],base
  assert 'tvd-source' in base['focus'],base
  markstate=pg.evaluate("()=>{let h=document.querySelector('.activity--active .tvd-feature');return {marks:h.querySelectorAll('.tvd-rating-mark').length,labels:[...h.querySelectorAll('.full-start-new__rate-line')].map(e=>[e.textContent,getComputedStyle(e).display])}}")
  if os.environ.get('TVOS_RATING_HELPER') or markstate['marks']:
   assert markstate['marks']==3 and all(x[1]=='none' for x in markstate['labels']),markstate
  assert pg.evaluate("()=>{let options=[];Lampa.Listener.send('full',{link:__testFull.link.items[0],type:'options',options});return options.filter(x=>x.tvdSources).length}")==0
  # Test ordinary native dispatch without invoking any real playback.
  pg.evaluate("""()=>{let h=document.querySelector('.activity--active .tvd-feature'),list=h.querySelector('.buttons--container'),item=__testFull.link.items[0],entry=document.createElement('div');entry.className='full-start__button selector view--fixture';entry.textContent='Тестовый источник';$(entry).on('hover:enter',()=>{__testHits.push('third');Lampa.Controller.toggle('content')});list.appendChild(entry);for(let i=0;i<5;i++)item.emit('groupButtons');for(let cls of ['view--torrent','view--trailer']){$(list.querySelector('.'+cls)).off('hover:enter').on('hover:enter',()=>{__testHits.push(cls);Lampa.Controller.toggle('content')});}$(h.querySelector('.tvd-source[aria-label="YouTube"]')).trigger('hover:enter');$(h.querySelector('.tvd-source[aria-label="Торрент"]')).trigger('hover:enter');}""")
  assert pg.evaluate("()=>__testHits.slice(-2)")==['view--trailer','view--torrent']
  if os.environ.get('TOUCH')!='1':
   pg.evaluate("()=>{let item=__testFull.link.items[0],btn=item.html.find('.tvd-source[aria-label=\"Торрент\"]');Lampa.Controller.collectionFocus(btn,item.html)}")
   hits=pg.evaluate('()=>__testHits.length');pg.keyboard.press('Enter');pg.wait_for_timeout(300)
   assert pg.evaluate('()=>__testHits.length')==hits+1 and pg.evaluate('()=>__testHits.slice(-1)[0]')=='view--torrent'
   target=pg.locator('.activity--active .tvd-source[aria-label="YouTube"]');box=target.bounding_box();assert box
   hits=pg.evaluate('()=>__testHits.length');pg.mouse.click(box['x']+box['width']/2,box['y']+box['height']/2);pg.wait_for_timeout(300)
   assert pg.evaluate('()=>__testHits.length')==hits+1 and pg.evaluate('()=>__testHits.slice(-1)[0]')=='view--trailer'
  before=pg.evaluate("""()=>{let h=document.querySelector('.activity--active .tvd-feature');return [getComputedStyle(h.querySelector('.button--play')).display,h.querySelectorAll('.tvd-source').length]}""");assert before==['none',2],before
  # Use actual ellipsis and native selectbox; no copied native menus.
  pg.evaluate("""()=>{let item=__testFull.link.items[0],btn=item.html.find('.button--options');Lampa.Controller.collectionFocus(btn,item.html);btn.trigger('hover:enter')}""")
  pg.wait_for_selector('.selectbox--open .selectbox-item',state='visible');pg.wait_for_timeout(120)
  sources=pg.locator('.selectbox--open .selectbox-item').filter(has_text='Источники');assert sources.count()==1,pg.locator('.selectbox--open').inner_text()
  sources.evaluate("e=>$(e).trigger('hover:enter')");pg.wait_for_timeout(250)
  third=pg.locator('.selectbox--open .selectbox-item').filter(has_text='Тестовый источник');assert third.count()==1,pg.locator('.selectbox--open').inner_text()
  # Native Back from source picker must restore usable focus to the full card.
  pg.evaluate('Lampa.Controller.back()');pg.wait_for_timeout(250)
  focus=pg.evaluate("""()=>{let f=document.querySelector('.activity--active .tvd-feature .focus');return [Lampa.Controller.enabled().name,!!f&&f.offsetParent!==null]}""")
  if os.environ.get('TOUCH')=='1':
   # Native touch returns to content without the keyboard-only focus marker.
   # The visible action must remain usable by a real touch after Back.
   assert pg.evaluate("Lampa.Activity.active().component==='full'")
   target=pg.locator('.activity--active .tvd-source[aria-label="YouTube"]');box=target.bounding_box();assert box
   pg.wait_for_timeout(500)
   box=target.bounding_box();point=[box['x']+box['width']/2,box['y']+box['height']/2]
   print('TOUCH TARGET',pg.evaluate("xy=>{let e=document.querySelector('.activity--active .tvd-source[aria-label=\"YouTube\"]'),at=document.elementFromPoint(xy[0],xy[1]);return [e.className,e.bind_events,at&&at.className,at&&e.contains(at),document.body.className,document.querySelector('.selectbox__layer')?.className]}",point),flush=True)
   hits=pg.evaluate('()=>__testHits.length');pg.touchscreen.tap(box['x']+box['width']/2,box['y']+box['height']/2);pg.wait_for_timeout(200)
   if pg.evaluate('()=>__testHits.length')==hits:pg.touchscreen.tap(box['x']+box['width']/2,box['y']+box['height']/2);pg.wait_for_timeout(200)
   assert pg.evaluate('()=>__testHits.length')==hits+1,(hits,pg.evaluate('()=>__testHits'))
  else:assert focus[0]=='full_start' and focus[1],focus
  pg.evaluate("()=>$('.activity--active .tvd-feature .button--options').trigger('hover:enter')");pg.wait_for_timeout(220)
  pg.locator('.selectbox--open .selectbox-item').filter(has_text='Источники').evaluate("e=>$(e).trigger('hover:enter')");pg.wait_for_timeout(220)
  pg.locator('.selectbox--open .selectbox-item').filter(has_text='Тестовый источник').evaluate("e=>$(e).trigger('hover:enter')");pg.wait_for_timeout(220)
  assert pg.evaluate("()=>__testHits.slice(-1)[0]")=='third'
  # Only native Watch left: retain that same native control outside the capsule.
  fallback=pg.evaluate("""()=>{let h=document.querySelector('.activity--active .tvd-feature'),play=h.querySelector('.button--play'),bar=h.querySelector('.full-start-new__buttons'),item=__testFull.link.items[0];h.querySelector('.view--torrent').classList.add('hide');h.querySelector('.view--trailer').classList.add('hide');let changed=[];for(let e of bar.children){if(e!==play&&!e.classList.contains('hide')){e.classList.add('hide');changed.push(e)}}item.emit('groupButtons');let out=[getComputedStyle(play).display!=='none',play.classList.contains('selector'),play.parentNode!==bar,bar.classList.contains('tvd-empty-capsule')];changed.forEach(e=>e.classList.remove('hide'));item.emit('groupButtons');out.push(getComputedStyle(play).display==='none',!play.classList.contains('selector'),play.parentNode===bar,!bar.classList.contains('tvd-empty-capsule'));return out}""");assert all(fallback),fallback
  # Only the single third-party source is left; native Watch directly calls it
  # from the ellipsis entry, without creating a duplicate source picker.
  hits=pg.evaluate('()=>__testHits.length');pg.evaluate("()=>$('.activity--active .tvd-feature .button--options').trigger('hover:enter')");pg.wait_for_timeout(220)
  pg.locator('.selectbox--open .selectbox-item').filter(has_text='Источники').evaluate("e=>$(e).trigger('hover:enter')");pg.wait_for_timeout(220)
  assert pg.evaluate('()=>__testHits.length')==hits+1 and pg.evaluate('()=>__testHits.slice(-1)[0]')=='third'
  none=pg.evaluate("""()=>{let h=document.querySelector('.activity--active .tvd-feature'),item=__testFull.link.items[0],play=h.querySelector('.button--play');for(let e of h.querySelector('.buttons--container').children)e.classList.add('hide');item.emit('groupButtons');let options=[];Lampa.Listener.send('full',{link:item,type:'options',options});return [getComputedStyle(play).display==='none',!play.classList.contains('selector'),!options.some(x=>x.tvdSources)]}""");assert all(none),none
  # Destroy the decorated full route and verify normal Back to native home.
  pg.evaluate("window.__lastDestroyedItem=__testFull.link.items[0];window.__oldLabels=[...__lastDestroyedItem.html[0].querySelectorAll('.tvd-rating-label-hidden')];window.__oldMarks=[...__lastDestroyedItem.html[0].querySelectorAll('.tvd-rating-mark')];Lampa.Controller.back()");pg.wait_for_timeout(450)
  assert pg.evaluate("Lampa.Activity.active().component==='main'")
  assert pg.evaluate("()=>__oldLabels.every(e=>!e.classList.contains('tvd-rating-label-hidden')) && __oldMarks.every(e=>!document.documentElement.contains(e))")
  assert pg.evaluate("()=>{let options=[];Lampa.Listener.send('full',{link:__lastDestroyedItem,type:'options',options});return options.filter(x=>x.tvdSources).length}")==0
  print('PASS',n,base,before,focus,fallback,none,markstate,flush=True)
 assert not errors,errors
 print('PASS home numeric style',home,'touch',os.environ.get('TOUCH')=='1',flush=True)
run(go,viewport=(1180,820) if os.environ.get('TOUCH')=='1' else (1280,720),touch=os.environ.get('TOUCH')=='1')

"""Actual native Home -> Full -> Torrents -> Back -> Home, local fake listing, never open torrents."""
from native import *
import native
import sys
MODE=os.environ.get('MODE','remote')
VIEW=tuple(int(x) for x in os.environ.get('VIEW','2048x814').split('x'))
if MODE=='mouse':native.fx+="\nlocalStorage.setItem('navigation_type','mouse');"
def test(p):
 errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
 p.evaluate("""()=>{Lampa.Storage.set('parser_use',true);window.lampa_settings.torrents_use=true;
 Lampa.Parser.get=(o,ok,no)=>{setTimeout(()=>ok({Results:[0,1,2].map(n=>({Title:'LOCAL synthetic '+n+' 1080p WEB-DL 2025',Tracker:'QA_ONLY',Size:1000000000,Seeders:20-n,Peers:1,PublishDate:'2025-01-01T00:00:00Z',Link:'http://lab.test/local-qa-not-played',MagnetUri:'',InfoHash:'000000000000000000000000000000000000000'+n}))}),5);};
 }""")
 p.add_script_tag(path=str(R/'lampa-tv-os-glass-duplicate.js'))
 p.wait_for_selector('.activity--active .tvd-home-shelf');p.wait_for_timeout(650)
 p.evaluate("Lampa.Controller.toggle('content')");p.wait_for_timeout(420)
 state="""()=>{let a=Lampa.Activity.active(),r=document.querySelector('.activity--active .tvd-home-shelf'),s=r?.Scroll,comp=a?.activity?.component,f=r?.querySelector('.card.focus,.card-episode.focus,.card-more.focus'),focusRow=f?.closest('.items-line'),rbox=r?.getBoundingClientRect();return {route:a?.component,id:a?.id,active:comp?.active,focus:f?.card_data?.id??null,painted:document.querySelector('.activity--active .tvd-home-title-text')?.textContent,slot:rbox&&[rbox.y,rbox.height],pos:s&&s.position(),nativeTop:r?.scrollTop,body:r?.querySelector('.scroll__body')?.style.transform,focusedRow:focusRow?.querySelector('.items-line__title')?.textContent,rows:r?[...r.querySelectorAll('.items-line')].map((e,i)=>{let b=e.getBoundingClientRect(),card=e.querySelector('.card__view,.full-episode');return {i,y:b.top-rbox.top,h:b.height,visible:Math.min(b.bottom,rbox.bottom)-Math.max(b.top,rbox.top),cardTop:card&&card.getBoundingClientRect().top-rbox.top,cardBottom:card&&card.getBoundingClientRect().bottom-rbox.top};}):[]};}"""
 def snap(label):
  s=p.evaluate(state);print(label,json.dumps(s,ensure_ascii=False),flush=True);return s
 def wait_route(n):p.wait_for_function("(x)=>Lampa.Activity.active()?.component===x",arg=n,timeout=5000);p.wait_for_timeout(450)
 def back():p.keyboard.press('Escape');p.wait_for_timeout(600)
 for row,step in [(0,0),(1,1),(3,2),(4,1)]:
  for _ in range(step):p.keyboard.press('ArrowDown');p.wait_for_timeout(500)
  p.keyboard.press('ArrowRight');p.wait_for_timeout(400)
  before=snap('before-'+str(row))
  if before['focus'] is None:
   # Mouse navigation has no initial keyboard focus unless content toggled.
   p.evaluate("Lampa.Controller.toggle('content')");p.wait_for_timeout(400);before=snap('before-focus-'+str(row))
  if MODE=='mouse':
   c=p.locator('.activity--active .tvd-home-shelf .card.focus');r=c.bounding_box();x=r['x']+r['width']/2;y=r['y']+r['height']/2;p.mouse.move(x,y);p.wait_for_timeout(160);p.mouse.click(x,y)
  else:p.keyboard.press('Enter')
  wait_route('full');snap('full-'+str(row))
  button=p.locator('.activity--active .tvd-source[aria-label=Торрент],.activity--active .view--torrent:visible').first
  button.wait_for(state='visible',timeout=4000)
  if MODE=='mouse':
   r=button.bounding_box();x=r['x']+r['width']/2;y=r['y']+r['height']/2;p.mouse.move(x,y);p.wait_for_timeout(160);p.mouse.click(x,y)
  else:button.evaluate("el=>Lampa.Utils.trigger(el,'hover:enter')")
  wait_route('torrents')
  p.wait_for_function("()=>document.querySelector('.activity--active .torrent-list') && !document.querySelector('.activity--active.activity--load')",timeout=6000)
  print('torrent_count',p.locator('.activity--active .torrent-list .selector').count(),flush=True)
  back();wait_route('full')
  p.evaluate("""()=>{window.__returnFrames=[];window.__watchReturn=true;function tick(){if(!__watchReturn)return;let a=Lampa.Activity.active(),h=document.querySelector('.activity--active .tvd-home-shelf');if(h&&a?.component==='main'){let i=a.activity.component.active,rows=h.querySelectorAll('.items-line'),r=h.getBoundingClientRect(),row=rows[i],b=row?.getBoundingClientRect();if(b&&r.height>0)__returnFrames.push({active:i,delta:b.top-r.top,others:Math.max(0,...[...rows].filter((e,j)=>j!==i).map(e=>{let q=e.getBoundingClientRect();return Math.min(q.bottom,r.bottom)-Math.max(q.top,r.top)}))})}requestAnimationFrame(tick);}requestAnimationFrame(tick)}""")
  back();wait_route('main')
  frames=p.evaluate("()=>{__watchReturn=false;return __returnFrames}")
  metrics={'frames':len(frames),'maxRowDelta':max([abs(x['delta']) for x in frames]or [9999]),'maxOtherRow':max([x['others'] for x in frames]or [9999])}
  print('return-frame-metrics',metrics,flush=True)
  if not os.environ.get('REPORT_ONLY'):assert frames and metrics['maxRowDelta']<=1.2 and metrics['maxOtherRow']<=1.2,metrics
  # On native actual mouse route return may not restore a native focus class;
  # active row / hover card still must be in the same slot by geometry.
  after=snap('after-'+str(row))
  assert after['route']=='main'
  assert after['painted']==before['painted'],(before,after)
  if not os.environ.get('REPORT_ONLY'):
   idx=before['active']
   assert idx is not None and abs(after['rows'][idx]['y'])<=1.2 and abs(before['rows'][idx]['y'])<=1.2,(before,after)
   assert all(r['visible']<=1.2 for r in after['rows'] if r['i']!=idx),(before,after)
  if os.environ.get('SHOT_DIR'):
   out=Path(os.environ['SHOT_DIR']);out.mkdir(exist_ok=True,parents=True);p.screenshot(path=str(out/('row-'+str(row)+'.png')))
 assert not errors,errors
if __name__=='__main__':run(test,viewport=VIEW)

"""Lampa 3.5.3 native current-route card focus, More/back and reduced motion."""
from native import *
import native
# Exercise a real finite fallback More; supported page append has its own native tests.
native.fx=native.fx.replace("url:'?sort=now_playing'","url:'qa-no-native-next'")
def test(p):
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.add_script_tag(path=str(R/'lampa-tv-os-glass-duplicate.js'))
 p.wait_for_selector('.tvd-home-shelf');p.wait_for_timeout(500)
 p.evaluate("Lampa.Controller.toggle('content')");p.wait_for_timeout(380)
 print('loader',p.evaluate('''()=>[Lampa.Manifest.app_version,document.body.className,document.querySelector('.activity--active .card').outerHTML.slice(0,480),document.querySelector('.activity--active .focus')?.className]'''),flush=True)
 state="""()=>{let a=document.querySelector('.activity--active'),el=a.querySelector('.card.focus,.card-more.focus,.card-episode.focus');if(!el)return {};
 let v=el.querySelector('.card__view,.card-more__box,.full-episode'),c=getComputedStyle(v),q=v.getBoundingClientRect(),r=el.getBoundingClientRect(),x=Math.max(0,Math.min(innerWidth-1,q.x+q.width/2));let clips=[], chain=[];for(let h=v.parentElement;h&&h!==document.body;h=h.parentElement){let s=getComputedStyle(h),b=h.getBoundingClientRect();chain.push([h.className,s.overflowY,b.y,b.height]);if(s.overflowY.match(/auto|scroll|hidden|clip/)&&((b.top-q.top)>.75||(q.bottom-b.bottom)>.75))clips.push([h.className,Math.round(b.top-q.top),Math.round(q.bottom-b.bottom)]);}
 return{scale:c.transform==='none'?1:new DOMMatrixReadOnly(c.transform).a,anim:c.animationName,border:getComputedStyle(v,'::after').content,shadow:c.boxShadow,root:el.className,id:el.card_data?.id,painted:el.contains(document.elementFromPoint(x,q.top+1)),at:document.elementFromPoint(x,q.top+1)?.className,clips,q:[q.x,q.y,q.width,q.height],r:[r.x,r.y,r.width,r.height],route:Lampa.Activity.active()?.component,chain};}"""
 def snap(key):
  result=p.evaluate(state);print(key,json.dumps({k:v for k,v in result.items() if k!='chain'},ensure_ascii=False),flush=True);return result
 def verify(k,clip=True):
  s=snap(k);assert abs(s['scale']-1.1)<.001 and s['border']=='none' and s['shadow']=='none',s
  if clip:assert not s['clips'],s
  return s
 verify('home')
 p.keyboard.press('ArrowRight');p.wait_for_timeout(380);s=verify('series');assert s['id']==770001
 p.emulate_media(reduced_motion='reduce');s=verify('reduced');assert s['anim']=='none',s
 p.emulate_media(reduced_motion='no-preference')
 p.evaluate("document.body.classList.add('no--animation')");s=verify('native-no-animation');assert s['anim']=='none',s
 p.evaluate("document.body.classList.remove('no--animation')")
 for i in range(24):
  if p.locator('.activity--active .card-more.focus').count():break
  p.keyboard.press('ArrowRight');p.wait_for_timeout(90)
 p.wait_for_timeout(400);s=verify('more');assert 'card-more' in s['root']
 p.keyboard.press('Enter');p.wait_for_timeout(900);s=verify('native-grid');assert s['route']=='category_full'
 p.keyboard.press('ArrowRight');p.wait_for_timeout(380);verify('next-in-grid');p.keyboard.press('Escape');p.wait_for_timeout(800);verify('returned-to-more');assert p.locator('.activity--active .card-more.focus').count()
 assert not errors,errors
if __name__=='__main__':run(test)

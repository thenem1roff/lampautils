"""Focus transitions use logo only until its bounded failure, or fallback text."""
from native import *
def test(p):
 err=[];p.on('pageerror',lambda e:err.append(str(e)))
 # Install all network conditions before the app can prefetch a neighbor.
 def delayed(r):p.wait_for_timeout(300);r.fulfill(content_type='image/svg+xml',body='<svg xmlns="http://www.w3.org/2000/svg" width="600" height="140"><rect width="100%" height="100%"/></svg>')
 p.route('**/logo-0-1.png*',delayed)
 p.route('**/logo-0-3.png*',lambda r:r.fulfill(status=404,body=''))
 # Longer than the new cold-deadline; later completion must not rewrite this visit.
 p.route('**/logo-0-4.png*',lambda r:(p.wait_for_timeout(14500),r.fulfill(content_type='image/svg+xml',body='<svg xmlns="http://www.w3.org/2000/svg" width="500" height="150"/>')))
 p.add_script_tag(path=str(R/'lampa-tv-os-glass-duplicate.js'));p.wait_for_selector('.tvd-home-shelf');p.wait_for_timeout(550);p.evaluate("Lampa.Controller.toggle('content')");p.wait_for_timeout(380)
 state="""()=>{let a=document.querySelector('.activity--active .card.focus'),l=document.querySelector('.tvd-home-logo'),w=document.querySelector('.tvd-home-title-text');return {id:a?.card_data?.id,word:w.hidden?null:w.textContent,logo:l.hidden?null:l.getAttribute('src'),pending:!l.hasAttribute('src')?false:!l.complete,logoDone:l.complete};}"""
 def frames(key,n,expect,wait=1700):
  p.evaluate("""()=>{window.runFrames=true;window.logoFrames=[];let a=()=>{let f=document.querySelector('.activity--active .card.focus'),l=document.querySelector('.tvd-home-logo'),w=document.querySelector('.tvd-home-title-text');logoFrames.push({id:f?.card_data?.id,word:w.hidden?null:w.textContent,logo:l.hidden?null:l.getAttribute('src')});if(runFrames)requestAnimationFrame(a)};requestAnimationFrame(a)}""")
  p.keyboard.press(key);p.wait_for_timeout(wait)
  rec=p.evaluate('()=>{runFrames=false;return logoFrames}');rec=[x for x in rec if x['id']==770000+n]
  print(n,p.evaluate(state),len(rec),flush=True);assert rec
  assert not any(x['logo'] and ('logo-0-'+str(n)+'.png') not in x['logo'] for x in rec),rec
  assert not any(x['logo'] and x['word'] for x in rec),rec
  if expect=='logo':assert rec[-1]['logo'] and not any(x['word'] for x in rec),rec
  else:assert rec[-1]['word'] and not any(x['logo'] for x in rec),rec
 frames('ArrowRight',1,'logo')
 frames('ArrowRight',2,'text') # no logo available
 frames('ArrowRight',3,'text')
 frames('ArrowRight',4,'text',wait=15500) # late logo must not replace fallback
 p.keyboard.press('ArrowRight');p.wait_for_selector('.tvd-home-scene[data-tvd-state=ready]');assert 'logo-0-5.png' in p.evaluate(state)['logo'],p.evaluate(state)
 assert not err,err
if __name__=='__main__':run(test)

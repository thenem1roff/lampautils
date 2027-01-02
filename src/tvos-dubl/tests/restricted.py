from native import *
import native
native.fx=(R/'fixture.js').read_text()
D=R
def checks(p):
 p.add_style_tag(path=str(D/'home.css'));p.add_script_tag(path=str(D/'home.js'))
 p.evaluate("""()=>{document.body.classList.add('tvd-home','tvd-header');var el=document.querySelector('.activity--active .card.focus')||document.querySelector('.activity--active .card');window.card=el.card_data; window.h=createTVOSHome({win:window,doc:document,Lampa,$,active:Lampa.Activity.active});window.draw=()=>h.update(Lampa.Activity.active(),document.querySelector('.activity--active'),'route');window.bg=()=>document.querySelector('.tvd-home-backdrop').getAttribute('src');draw();}""")
 p.wait_for_timeout(300)
 assert p.evaluate('bg()');p.evaluate("Lampa.Storage.set('background',false)");assert p.evaluate('bg()')==None
 p.evaluate("Lampa.Storage.set('background',true)");p.wait_for_selector('.tvd-home-scene[data-tvd-state=ready]');assert p.evaluate('bg()')
 for flag in ['adult','softcore']:
  p.evaluate("""(flag)=>{h.destroy();card[flag]=true;Lampa.Storage.set('adult_content_view',false);draw();}""",flag)
  assert p.evaluate('bg()')==None and p.evaluate("document.querySelector('.tvd-home-logo').getAttribute('src')") is None
  p.evaluate("(flag)=>{h.destroy();delete card[flag];}",flag)
 p.evaluate("""()=>{window.lampa_settings.account_use=true; Lampa.Storage.set('account',{profile:{child:true,age:10},token:'synthetic-fixture-only'},true);Lampa.Storage.set('adult_content_view',true,true); card.adult=true;draw();}""")
 assert p.evaluate("!!Lampa.Account.Permit.child");assert p.evaluate('bg()') is None
 p.evaluate("h.destroy();delete card.adult;card.source='untrusted-qa-source';draw()");assert p.evaluate('bg()') is None
 p.evaluate("h.destroy();card.source='cub';draw()");p.wait_for_selector('.tvd-home-scene[data-tvd-state=ready]');assert p.evaluate('bg()')
 print('Native PASS: background switch live; adult/softcore (both no custom logo or backdrop); child denies flagged even if adult flag enabled, unknown sources get no custom pictures, native CUB fixture gets its own safe backdrop.')
run(checks)

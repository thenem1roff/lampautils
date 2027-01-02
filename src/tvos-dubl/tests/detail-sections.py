"""Native Full section hiding, stable native row indices, lazy TV navigation.
Generated fixture metadata, no account, comments or playback requests."""
from native import run,R
import os
TV=os.environ.get('TV')=='1';TOUCH=os.environ.get('TOUCH')=='1'
def go(pg):
 errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
 pg.evaluate("""tv=>{if(tv){const orig=Lampa.Platform.screen;Lampa.Platform.screen=function(k){return k==='tv'?true:orig.apply(this,arguments)}};let orig=Lampa.Api.full;Lampa.Api.full=(o,ok,no)=>orig(o,d=>{d.movie.production_companies=[{id:111,name:'Тестовое производство'}];d.movie.keywords={keywords:[{id:222,name:'путешествие'}]};d.discuss={result:[{id:333,comment:'Тестовый комментарий',text:'Тестовый комментарий',date:'2026-01-01',liked:0,user:{id:444,name:'Тестер'}}]};ok(d)},no);window.__testFull=null;Lampa.Listener.follow('full',e=>{if(e.type==='complite')window.__testFull=e});}""",TV)
 pg.add_script_tag(path=str(R/'lampa-tv-os-glass-duplicate.js'))
 pg.wait_for_selector('.tvd-home-number',state='visible')
 for n in (0,1):
  pg.evaluate("""n=>{if(n)lampa_settings.disable_features.reactions=true;let d=__qaCard(n);Lampa.Activity.push({component:'full',id:d.id,method:n?'tv':'movie',source:'cub',card:d,title:d.title||d.name})}""",n)
  pg.wait_for_selector('.activity--active:not(.activity--load) .tvd-feature',state='visible');pg.wait_for_timeout(450)
  before=pg.evaluate("""()=>{let f=__testFull.link,h=f.items[0].html[0],rx=h.querySelector('.button--reaction'),sections=f.items.map((it,i)=>({name:Array.isArray(f.rows[i])?f.rows[i][0]:f.rows[i],hidden:it.render(true).classList.contains('tvd-suppressed-row'),display:getComputedStyle(it.render(true)).display}));return {rows:f.rows.length,items:f.items.length,active:f.active,sections,rx:rx&&[getComputedStyle(rx).display,rx.classList.contains('selector')],meta:h.querySelector('.tvd-detail-info .tvd-home-facts').textContent,overview:h.querySelector('.tvd-detail-info .tvd-home-overview').textContent}}""")
  assert all(r['hidden'] and r['display']=='none' for r in before['sections'] if r['name'] in ('description','discuss')),before
  assert any(r['name']=='description' and r['hidden'] for r in before['sections']),before
  assert 'Драма' in before['meta'] and before['overview'],before
  assert before['rx'] is None or before['rx']==['none',False],before
  # Same real Full navigation events as keyboard arrows; skip hidden row(s),
  # permit native lazy creation of later rows, then go back to Start.
  pg.evaluate("()=>__testFull.link.emit('down')");pg.wait_for_timeout(350)
  after=pg.evaluate("""()=>{let f=__testFull.link,n=f.rows[f.active],i=f.items[f.active];return {active:f.active,name:Array.isArray(n)?n[0]:n,items:f.items.length,rows:f.rows.length,hidden:i.render(true).classList.contains('tvd-suppressed-row'),focus:!!i.render(true).querySelector('.focus'),display:getComputedStyle(i.render(true)).display}}""")
  assert after['name'] not in ('description','discuss') and after['active']>0 and not after['hidden'] and after['display']!='none',after
  pg.evaluate("()=>__testFull.link.emit('up')");pg.wait_for_timeout(350)
  assert pg.evaluate("__testFull.link.active===0")
  # Store only node references for teardown readback, not native data.
  pg.evaluate("""()=>{window.__sectionNodes=__testFull.link.items.map(i=>i.render(true)).filter(n=>n.classList.contains('tvd-suppressed-row'));window.__oldRx=__testFull.link.items[0].html[0].querySelector('.button--reaction');Lampa.Controller.back()}""");pg.wait_for_timeout(450)
  assert pg.evaluate("Lampa.Activity.active().component==='main'")
  assert pg.evaluate("()=>__sectionNodes.every(n=>!n.classList.contains('tvd-suppressed-row')) && (!__oldRx||!__oldRx.classList.contains('tvd-suppressed-action'))")
  print('PASS',n,'before',before,'after',after,flush=True)
 assert not errors,errors
 print('PASS sections tv',TV,'touch',TOUCH,flush=True)
run(go,viewport=(1180,820) if TOUCH else (1280,720),touch=TOUCH)

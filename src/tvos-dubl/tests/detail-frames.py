"""Frame-level native FULL integration: loader, first paint, archived slide,
movie/series metadata, lazy rows and matte people. No external API or account."""
from native import R,run
import native,os,json
TV=os.environ.get('TV','1')=='1'; TOUCH=os.environ.get('TOUCH')=='1'
if TOUCH:native.fx += "\nlocalStorage.setItem('navigation_type','touch');localStorage.setItem('input_type','touch');"
def go(pg):
 errors=[];pg.on('pageerror',lambda e: errors.append(str(e)))
 pg.evaluate("""tv=>{
 if(tv){let screen=Lampa.Platform.screen;Lampa.Platform.screen=function(k){return k==='tv'?true:screen.apply(this,arguments)}}
 let base=Lampa.Api.full;Lampa.Api.full=(o,ok,no)=>base(o,d=>setTimeout(()=>{
   d.persons.cast[0].gender=2;d.persons.crew[0].gender=2;
   d.metadata={status:'completed',review:[{name:'humor',values:[1,8,2],avg:4}],moods:[{name:'весёлое',percent:75}]};
   d.collection={results:[__qaCard(1),__qaCard(0)]};d.recomend={results:[__qaCard(0),__qaCard(1)]};d.simular={results:[__qaCard(0)]};
   if(o.method==='tv')d.episodes={episodes:[{id:7890,name:'Пилот',season_number:1,episode_number:1,air_date:'2022-01-01',still_path:'/poster-tvd.jpg'}]};
   ok(d)
 },120),no);
 window.__frameFull=null; Lampa.Listener.follow('full',e=>{if(e.type==='complite')__frameFull=e});
 window.__frames={visible:0,old:0,short:0,loader:0,leak:0},window.__live=true;
 function tick(){if(!__live)return;let a=document.querySelector('.activity--active'),h=a&&a.querySelector('.full-start-new');
 if(a && a.classList.contains('activity--load') && a.querySelector('.activity__loader') && getComputedStyle(a.querySelector('.activity__loader')).display!=='none') __frames.loader++;
 if(h && !a.classList.contains('activity--load') && getComputedStyle(a).opacity>0 && getComputedStyle(a.querySelector('.activity__body')).opacity>0){
    __frames.visible++;if(!h.classList.contains('tvd-feature') || getComputedStyle(h.querySelector('.full-start-new__left')).display!=='none') __frames.old++;
    if(h.offsetHeight<a.clientHeight*.65 || !h.style.minHeight) __frames.short++;
 }
 for(let s of document.querySelectorAll('.activity:not(.activity--active)'))if(+getComputedStyle(s).opacity>.02 && getComputedStyle(s).visibility!=='hidden' && s.querySelector('.full-start-new') && !s.querySelector('.tvd-feature')) __frames.leak++;
 requestAnimationFrame(tick);}requestAnimationFrame(tick);
 }""",TV)
 pg.add_script_tag(path=str(R/'lampa-tv-os-glass-duplicate.js'));pg.wait_for_selector('.tvd-home-number',state='visible')
 def push(n):
  pg.evaluate("""n=>{let d=__qaCard(n);Lampa.Activity.push({component:'full',id:d.id,method:n?'tv':'movie',source:'cub',card:d,title:d.title||d.name})}""",n)
  pg.wait_for_function("(id=>Lampa.Activity.active().id===id && !!document.querySelector('.activity--active:not(.activity--load) .tvd-feature'))",arg=770000+n)
  pg.wait_for_timeout(240)
 def walk(n):
  rows=pg.evaluate("""()=>{let f=__frameFull.link,steps=[],names=()=>f.rows.map(row=>Array.isArray(row)?row[0]:row);
   for(let j=0;j<f.rows.length+1;j++){let i=f.active,it=f.items[i],h=it.render(true),name=names()[i],focus=h.querySelector('.focus'),style=focus&&getComputedStyle(focus);
    steps.push({name,focus:focus&&focus.className,bg:style&&style.backgroundColor,color:style&&style.color,hidden:getComputedStyle(h).display==='none'});
    f.emit('down');if(f.active===i)break;
   }
   let rows=f.items.map((it,i)=>[names()[i],getComputedStyle(it.render(true)).display]);for(let j=0;f.active>0&&j<f.rows.length+1;j++)f.emit('up');return {steps,rows,returned:f.active};
   }""")
  assert rows['returned']==0 and not any(s['hidden'] for s in rows['steps']),rows
  for k in ('metadata_chart','metadata_tags','description'):
   assert any(k==name and v=='none' for name,v in rows['rows']),(k,rows)
  people=[s for s in rows['steps'] if s['name']=='persons'];assert len(people)==2,rows
  # Native touch mode deliberately does not maintain TV focus on a person.
  if not TOUCH:assert all(s['focus'] and s['bg']=='rgba(255, 255, 255, 0.16)' and s['color']=='rgb(255, 255, 255)' for s in people),rows
  assert any(s['name']=='cards' for s in rows['steps']),rows
  if n:assert any(s['name']=='episodes' for s in rows['steps']),rows
  return rows
 push(0);first=walk(0);push(1);second=walk(1)
 if TOUCH:
  # Tap a native actor in the full TV activity, and return using real Back.
  actor=pg.locator('.activity--active .full-person').first
  actor.tap(timeout=3000);pg.wait_for_function("Lampa.Activity.active().component==='actor'",timeout=3500)
  pg.evaluate('Lampa.Controller.back()');pg.wait_for_function("Lampa.Activity.active().component==='full' && Lampa.Activity.active().id===770001")
  pg.wait_for_timeout(300)
 for component in ('full','main'):
  pg.evaluate('Lampa.Controller.back()');pg.wait_for_timeout(430);assert pg.evaluate('Lampa.Activity.active().component')==component
 m=pg.evaluate('()=>{__live=false;return __frames}');assert not errors,errors
 assert m['visible'] and m['loader'] and not (m['old'] or m['short'] or m['leak']),m
 print('PASS',json.dumps({'tv':TV,'touch':TOUCH,'frames':m,'movie':first['rows'],'tvrows':second['rows'],'pageerrors':errors},ensure_ascii=False),flush=True)
run(go,viewport=(1180,820) if TOUCH else (1280,720),touch=TOUCH)

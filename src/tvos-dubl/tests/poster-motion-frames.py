"""Frame-level native controller regression, not only final transform."""
from native import *
import native
def test(p):
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.add_script_tag(path=str(R/'lampa-tv-os-glass-duplicate.js'));p.wait_for_selector('.tvd-home-shelf');p.wait_for_timeout(500);p.evaluate("Lampa.Controller.toggle('content')");p.wait_for_timeout(450)
 def frames(tag,action,selector='.activity--active'):
  p.evaluate("""sel=>{window.motionFrames=[];let end=performance.now()+550;function tick(){let a=document.querySelector(sel),el=a?.querySelector('.card.focus,.card-more.focus,.card-episode.focus'),v=el?.querySelector('.card__view,.card-more__box,.full-episode');if(v){let c=getComputedStyle(v),m=c.transform==='none'?new DOMMatrix():new DOMMatrix(c.transform),b=v.getBoundingClientRect(),title=el.closest('.items-line')?.querySelector('.items-line__title')?.getBoundingClientRect(),clips=[],gaps=[];for(let h=v.parentElement;h&&h!==document.body;h=h.parentElement){let s=getComputedStyle(h),r=h.getBoundingClientRect();if(/^(hidden|clip|auto|scroll)$/.test(s.overflowY)&&(r.top-b.top>1||b.bottom-r.bottom>1))clips.push(h.className);}
  for(let n of [el.previousElementSibling,el.nextElementSibling]){let z=n?.querySelector('.card__view,.card-more__box,.full-episode');if(!z)continue;let r=z.getBoundingClientRect();if(Math.min(r.bottom,b.bottom)-Math.max(r.top,b.top)>1)gaps.push(Math.max(r.left-b.right,b.left-r.right))}
  motionFrames.push({id:el.card_data?.id??'more',dy:m.f,scale:m.a,ring:getComputedStyle(v,'::after').content,clips,gaps,top:b.top,head:title?b.top-title.bottom:null,home:!!el.closest('.tvd-home-shelf')});}
  if(performance.now()<end)requestAnimationFrame(tick);}requestAnimationFrame(tick);}""",selector)
  action();p.wait_for_timeout(600)
  rec=p.evaluate("motionFrames");assert rec,tag
  last=rec[-1];rec=[x for x in rec if x['id']==last['id']]
  peak=min(x['dy'] for x in rec);rebound=last['dy']-peak
  stats={'tag':tag,'id':last['id'],'frames':len(rec),'lift':round(-peak,1),'rebound':round(rebound,1),'scale':last['scale'],'rings':set(x['ring'] for x in rec),'clips':[x['clips'] for x in rec if x['clips']],'minimumGap':min([z for x in rec for z in x['gaps']] or [0])}
  print(stats,flush=True)
  assert len(rec)>=7 and rebound>=6 and abs(last['scale']-1.10)<.002 and stats['rings']=={'none'},stats
  assert stats['minimumGap']>=-1.5,stats
  if last['home']:assert not stats['clips'] and all(x['head'] is None or x['head']>=0 for x in rec),stats
  return stats
 frames('home-right',lambda:p.keyboard.press('ArrowRight'))
 frames('home-left',lambda:p.keyboard.press('ArrowLeft'))
 p.evaluate("""()=>{for(let n=0;n<6;n++){Lampa.Favorite.add('book',__qaCard(n),false);Lampa.Favorite.add('history',__qaCard(n),false)}}""")
 for typ in ('book','history','category_full'):
  if typ=='category_full':p.evaluate("Lampa.Activity.push({url:'popular',title:'Каталог',component:'category_full',source:'cub',page:1})")
  else:p.evaluate("k=>Lampa.Activity.push({url:'',title:k,component:'favorite',type:k,page:1})",typ)
  p.wait_for_timeout(560)
  frames(typ,lambda:p.keyboard.press('ArrowRight'));p.evaluate("Lampa.Controller.back()");p.wait_for_timeout(430)
 p.evaluate("""()=>{let native=Lampa.Api.full;Lampa.Api.full=(o,ok,no)=>native(o,d=>{d.collection={results:[__qaCard(0),__qaCard(1),__qaCard(2)]};d.recomend={results:[__qaCard(0),__qaCard(1),__qaCard(2)]};d.simular={results:[__qaCard(0),__qaCard(1),__qaCard(2)]};ok(d)},no);Lampa.Listener.follow('full',e=>{if(e.type==='complite')window.lastFull=e});Lampa.Activity.push({component:'full',source:'cub',method:'movie',card:__qaCard(0),id:770000})}""")
 p.wait_for_selector('.activity--active .tvd-feature');p.wait_for_timeout(550)
 p.evaluate("""()=>{let f=lastFull.link;for(let i=0;i<f.items.length+1;i++){let row=f.items[f.active];if(row?.render(true).querySelector('.card.focus'))break;f.emit('down')}}""")
 p.wait_for_timeout(420)
 frames('collection/recommendation',lambda:p.keyboard.press('ArrowRight'))
 p.evaluate('Lampa.Controller.back()');p.wait_for_timeout(500)
 p.evaluate("""()=>{Lampa.Search.listener.follow('sources',e=>window.testSources=e.sources);Lampa.Search.open({input:'test',sources:[{title:'QA',params:{},search:(o,cb)=>cb([{title:'Found',results:[__qaCard(0),__qaCard(1),__qaCard(2)]}])}]})}""")
 p.wait_for_selector('.search .card',timeout=8000);p.evaluate("testSources.toggle(true)");p.wait_for_timeout(520)
 frames('search',lambda:p.keyboard.press('ArrowRight'),'.search')
 assert not errors,errors
if __name__=='__main__':run(test)

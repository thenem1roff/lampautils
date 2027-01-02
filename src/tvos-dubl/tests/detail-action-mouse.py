"""Actual Lampa 3.5.8, local movie and mocked actions. Check the pointer hitboxes,
native click/arrow dispatch, not just CSS declarations; no torrent is opened."""
import json, os
import native
from native import R, run

native.fx += "\nlocalStorage.setItem('navigation_type','mouse');"
SEL = '.activity--active .tvd-feature .full-start-new__buttons'
def go(pg):
    errors=[]
    pg.on('pageerror',lambda e: errors.append(str(e)))
    pg.evaluate("""()=>{Lampa.Storage.set('parser_use',true);let orig=Lampa.Api.full;
      Lampa.Api.full=(o,ok,no)=>orig(o,d=>{d.videos={results:[{name:'Трейлер',key:'test',site:'YouTube',type:'Trailer'}]};ok(d)},no);
      Lampa.Listener.follow('full',e=>{if(e.type==='complite')window.__full=e});}""")
    pg.add_script_tag(path=str(R/'lampa-tv-os-glass-duplicate.js'))
    pg.wait_for_selector('.tvd-home-number')
    pg.evaluate("""()=>{let d=__qaCard(0);Lampa.Activity.push({component:'full',id:d.id,method:'movie',source:'cub',card:d,title:d.title})}""")
    pg.wait_for_selector(SEL + ' .tvd-source')
    pg.wait_for_timeout(450)
    pg.locator(SEL).evaluate("""bar=>{
      window.__buttons=[...bar.children].filter(e=>e.matches('.selector')&&e.offsetWidth);
      window.__focusLog=[];window.__hits=[];
      __buttons.forEach((b,i)=>$(b).on('hover:hover',()=>__focusLog.push(i)));
      for(const cls of ['view--torrent','view--trailer']){
        let el=bar.closest('.tvd-feature').querySelector('.buttons--container .'+cls);$(el).off('hover:enter').on('hover:enter',()=>__hits.push(cls));
      }
    }""")
    def boxes(): return pg.evaluate("""()=>__buttons.map(b=>{const r=b.getBoundingClientRect();return [r.x,r.y,r.width,r.height]})""")
    def state(): return pg.evaluate("""()=>({focus:__buttons.findIndex(b=>b.classList.contains('focus')), trace:__focusLog.slice(),width:innerWidth, labels:__buttons.map(b=>b.textContent.trim()), touch:Lampa.Utils.isTouchDevice(),mouse:Lampa.Storage.field('navigation_type')})""")
    # Two real, continuous pointer sweeps along the same row, then deliberate
    # visits to each initially visible button center without compensating for reflow.
    pg.mouse.move(1,1); geom=boxes(); y=geom[0][1]+geom[0][3]/2
    assert len(geom)>=4 and len(set(round(b[1]) for b in geom))==1,(geom,state())
    first=geom[0][0]-2; last=geom[-1][0]+geom[-1][2]+150
    rows=[]
    for a,b in [(first,last),(last,first)]:
        pg.mouse.move(a,y);pg.evaluate('__focusLog=[]')
        pg.mouse.move(b,y,steps=max(60,int(abs(b-a)/3)))
        rows.append(state()['trace'])
    pg.mouse.move(1,1);geom=boxes()
    centers=[(b[0]+b[2]/2,b[1]+b[3]/2) for b in geom]
    chosen=[]; hitbox_shift=0
    for i,(x,y) in enumerate(centers):
        pg.mouse.move(x,y);pg.wait_for_timeout(65)
        chosen.append(state()['focus'])
        now=boxes();hitbox_shift=max(hitbox_shift,max(abs(c[0]-d[0]) for c,d in zip(geom,now)))
    info=dict(version=pg.evaluate('Lampa.Manifest.app_version'),sweeps=rows,chosen=chosen,maxShift=round(hitbox_shift,2),state=state())
    print(json.dumps(info,ensure_ascii=False),flush=True)
    assert rows==[list(range(len(geom))),list(reversed(range(len(geom))))] and chosen==list(range(len(geom))) and hitbox_shift<1,info
    for i,label in enumerate(state()['labels']):
        if label in ('Торрент','YouTube'):
            x,y=centers[i];pg.mouse.click(x,y);pg.wait_for_timeout(380)
    assert pg.evaluate('__hits')==['view--torrent','view--trailer'],pg.evaluate('__hits')
    assert not errors,errors

run(go, viewport=(int(os.environ.get('WIDTH','1280')),int(os.environ.get('HEIGHT','720'))))

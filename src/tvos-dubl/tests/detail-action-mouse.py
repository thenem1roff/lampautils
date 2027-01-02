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
    # Sample during each real pointer walk. A single native focus may disclose
    # one inline caption; it must not intercept clicks or overrun the viewport.
    pg.evaluate("""()=>{window.__labelFrames={samples:0,multiple:0,wrong:0,clipped:0};window.__sampleLabels=true;
      function tick(){if(!__sampleLabels)return;let active=__buttons.filter(b=>b.matches('.focus,.hover')),
        visible=__buttons.map(b=>b.querySelector('svg + span')).filter(s=>s&&s.offsetWidth);
        if(visible.length>1)__labelFrames.multiple++;
        visible.forEach(s=>{let b=s.getBoundingClientRect();
          if(!active.includes(s.parentElement)||getComputedStyle(s).pointerEvents!=='none')__labelFrames.wrong++;
          if(b.bottom>innerHeight+1||b.left<0||b.right>innerWidth+1){__labelFrames.clipped++;__labelFrames.bound=[b.left,b.top,b.right,b.bottom,s.textContent,s.parentElement.className];}
        });__labelFrames.samples++;requestAnimationFrame(tick);
      }tick()}""")
    def boxes(): return pg.evaluate("""()=>__buttons.map(b=>{const r=b.getBoundingClientRect();return [r.x,r.y,r.width,r.height]})""")
    def state(): return pg.evaluate("""()=>({focus:__buttons.findIndex(b=>b.classList.contains('focus')), trace:__focusLog.slice(),width:innerWidth, labels:__buttons.map(b=>b.textContent.trim()), touch:Lampa.Utils.isTouchDevice(),mouse:Lampa.Storage.field('navigation_type')})""")
    # Two real, continuous pointer sweeps along the same row, then deliberate
    # visits at the actual visible button centres, checked again after layout.
    pg.mouse.move(1,1); geom=boxes(); y=geom[0][1]+geom[0][3]/2
    assert len(geom)>=4 and len(set(round(b[1]) for b in geom))==1,(geom,state())
    first=geom[0][0]-4; last=min(pg.viewport_size['width']-1,geom[-1][0]+geom[-1][2]+8.7*geom[0][3]/2.8+10)
    rows=[]
    for a,b in [(first,last),(last,first)]:
        pg.mouse.move(a,y);pg.evaluate('__focusLog=[]')
        pg.mouse.move(b,y,steps=max(60,int(abs(b-a)/3)))
        rows.append(state()['trace'])
    # Repeat near both rounded visual edges, where an actual gap would
    # trigger Lampa's native mouseleave and shrink the old button prematurely.
    for fy in (.08,.92):
        rowside=[]
        for a,b in [(first,last),(last,first)]:
            ny=geom[0][1]+geom[0][3]*fy
            pg.mouse.move(a,ny);pg.evaluate('__focusLog=[]')
            pg.mouse.move(b,ny,steps=max(60,int(abs(b-a)/3)))
            rowside.append(state()['trace'])
        assert rowside==[list(range(len(geom))),list(reversed(range(len(geom))))],(fy,rowside,state())
    pg.mouse.move(1,1);geom=boxes()
    def center(i):
        x,y,w,h=boxes()[i]; return (x+w/2,y+h/2)
    chosen=[]; widths=[]; after=[]
    for i in list(range(len(geom)))+list(reversed(range(len(geom)))):
        x,y=center(i);pg.mouse.move(x,y);pg.wait_for_timeout(145)
        chosen.append(state()['focus']);after.append(pg.evaluate("xy=>__buttons.indexOf(document.elementFromPoint(...xy)?.closest('.full-start__button'))",[x,y]))
        visible=pg.evaluate("()=>__buttons.flatMap((b,i)=>b.querySelector('svg + span')?.offsetWidth?[i]:[])")
        assert visible==[i],(visible,i)
        now=boxes();widths.append(round(now[i][2],2))
        assert all(w[2]<now[i][2] for j,w in enumerate(now) if j!=i)
    expected=list(range(len(geom)))+list(reversed(range(len(geom))))
    info=dict(version=pg.evaluate('Lampa.Manifest.app_version'),sweeps=rows,chosen=chosen,actualHits=after,expandedWidths=widths,state=state())
    print(json.dumps(info,ensure_ascii=False),flush=True)
    assert rows==[list(range(len(geom))),list(reversed(range(len(geom))))] and chosen==expected and after==expected and len(set(widths))==1,info
    # Hover exactly one pixel inside each newly entered button after the row
    # changes, then keep the pointer parked; check actual DOM hit, not a class.
    for direction in (1,-1):
        order=list(range(len(geom)))[::direction];pg.mouse.move(*center(order[0]));pg.wait_for_timeout(90)
        for i in order[1:]:
            left,top,w,h=boxes()[i];xy=[left+(1 if direction==1 else w-1),top+h/2]
            pg.mouse.move(*xy);pg.wait_for_timeout(240)
            assert pg.evaluate("xy=>__buttons.indexOf(document.elementFromPoint(...xy)?.closest('.full-start__button'))",xy)==i,(i,xy,boxes(),state())
            assert state()['focus']==i
    for i,label in enumerate(state()['labels']):
        if label in ('Торрент','YouTube'):
            x,y=center(i);pg.mouse.move(x,y);pg.wait_for_timeout(100);pg.mouse.click(x,y);pg.wait_for_timeout(380)
    assert pg.evaluate('__hits')==['view--torrent','view--trailer'],pg.evaluate('__hits')
    pg.evaluate("()=>__buttons[2].querySelector('span').textContent='Очень длинная русская подпись к действию с этим фильмом'")
    pg.mouse.move(*center(2));pg.wait_for_timeout(170)
    assert abs(boxes()[2][2]-widths[0])<0.1
    m=pg.evaluate("()=>{__sampleLabels=false;return __labelFrames}")
    assert m['samples'] and not (m['multiple'] or m['wrong'] or m['clipped']),m
    print('captions',m,flush=True)
    assert not errors,errors

run(go, viewport=(int(os.environ.get('WIDTH','1280')),int(os.environ.get('HEIGHT','720'))))

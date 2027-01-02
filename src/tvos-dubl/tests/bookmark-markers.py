"""Actual Lampa favorites -> card context action, no account / live catalogue."""
import os
from native import R, run

def check(p):
    ev, wait = p.evaluate, p.wait_for_timeout
    err=[]; p.on('pageerror',lambda e:err.append(str(e)))
    p.add_script_tag(path=str(R/'lampa-tv-os-glass-duplicate.js'))
    p.wait_for_selector('.tvd-home-shelf'); wait(300)
    # Compare floating left drawer on the home screen and within bookmarks.
    def left():
        ev("Lampa.Controller.toggle('menu')"); wait(360)
        return p.locator('.wrap__left').bounding_box()
    on_home=left()
    ev("""()=>{for(let n=0;n<6;n++)Lampa.Favorite.add('book',__qaCard(n),false);
              Lampa.Utils.trigger(document.querySelector('.wrap__left .menu__item[data-action="favorite"]'),'hover:enter')}""")
    p.wait_for_selector('.activity--active.tvd-catalog-skin'); wait(300)
    on_books=left()
    for k in ['x','y','width','height']: assert abs(on_home[k]-on_books[k])<1.5,(k,on_home,on_books)
    p.keyboard.press('Escape');wait(350)
    # Context-click the same type of poster a viewer bookmarks, not a folder.
    card=p.locator('.activity--active .card:not(.bookmarks-folder):not(.card-more)').first
    card.wait_for(state='visible')
    card.dispatch_event('contextmenu', {'button': 2});wait(400)
    if not p.locator('body.selectbox--open').count():
        # Legacy builds can bind long-press on key instead of DOM contextmenu.
        card.evaluate("(e)=>Lampa.Utils.trigger(e,'hover:long')");wait(350)
    p.wait_for_selector('.selectbox__body .selectbox-item__checkbox')
    assert ev("document.querySelector('.selectbox__title').innerText").strip()=='Действие'
    rows=ev("""()=>[...document.querySelectorAll('.selectbox__body .selectbox-item')].map(e=>{
        const m=e.querySelector('.selectbox-item__checkbox,.selectbox-item__lock');if(!m)return null;
        const t=e.querySelector('.selectbox-item__title'),r=e.getBoundingClientRect(),b=m.getBoundingClientRect();
        let range=document.createRange();range.selectNodeContents(t);const z=range.getBoundingClientRect();
        return [t.innerText,m.className,b.top-r.top,r.bottom-b.bottom,(b.top+b.bottom-r.top-r.bottom)/2,r.right-b.right,b.left-z.right]
    }).filter(Boolean)""")
    print("before/after drawers",on_home,on_books,"markers",rows,flush=True)
    assert len(rows)>=4
    for label,kind,top,bottom,delta,right,gap in rows:
        assert top>=0 and bottom>=0 and abs(delta)<1 and right>0 and gap>=0,(label,kind,top,bottom,delta,right,gap)
    # A click must still toggle a native checkbox; do not activate any purchase.
    like=p.locator('.selectbox-item--checkbox').nth(1)
    old=like.evaluate("(e)=>e.classList.contains('selectbox-item--checked')")
    like.evaluate("(e)=>Lampa.Utils.trigger(e,'hover:enter')");wait(120)
    assert like.evaluate("(e)=>e.classList.contains('selectbox-item--checked')") != old
    p.keyboard.press('Escape');wait(400)
    assert not p.locator('body.selectbox--open').count() and not err,err
    print("PASS native bookmarks drawer, checkbox/lock and native toggle/Back",flush=True)
if __name__=='__main__':
    run(check, viewport=tuple(map(int,os.getenv('VIEWPORT','2048x828').split('x'))))

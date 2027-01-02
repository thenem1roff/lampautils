"""Lampa 3.5.8 native Schedule -> day -> series -> Back; local fixture only."""
from native import R,run
def test(p):
 errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
 p.add_script_tag(path=str(R/'lampa-tv-os-glass-duplicate.js'));p.wait_for_selector('.tvd-home-shelf');p.wait_for_timeout(300)
 p.evaluate("""()=>{let tv=__qaCard(1);delete tv.backdrop_path;delete tv.images;delete tv.logo_path;
  let today=new Date(),date=[today.getFullYear(),('0'+(today.getMonth()+1)).slice(-2),('0'+today.getDate()).slice(-2)].join('-');
  // Favorite stores a compact bookmark; a real Full fetch returns its own
  // detailed metadata rather than treating that compact record as the payload.
  let getFull=Lampa.Api.full;Lampa.Api.full=(o,ok,no)=>getFull(o,d=>{d.movie=Object.assign({},tv);ok(d)},no);
  Lampa.Favorite.add('book',tv);
  Lampa.TimeTable.all().push({id:tv.id,episodes:[{air_date:date,episode_number:1,season_number:1,name:'Серия',still_path:'/poster-timetable.png'}]});
  Lampa.Activity.push({component:'timetable',title:Lampa.Lang.translate('title_timetable')})}""")
 day=p.locator('.activity--active .timetable__item--any').first;day.wait_for(state='visible',timeout=6500)
 day.evaluate("el=>Lampa.Utils.trigger(el,'hover:enter')")
 entry=p.locator('.modal .selector').filter(has_text='Северный экспресс').first
 entry.wait_for(state='visible',timeout=5500);entry.evaluate("el=>Lampa.Utils.trigger(el,'hover:enter')")
 p.wait_for_selector('.activity--active .tvd-feature.tvd-no-landscape',timeout=6500)
 t=p.locator('.activity--active .tvd-feature .tvd-detail-info .tvd-home-title-text').inner_text();assert 'Северный экспресс' in t,t
 assert not p.locator('.activity--active .tvd-feature .button--reaction').is_visible()
 p.keyboard.press('Escape');p.wait_for_function("()=>Lampa.Activity.active().component==='timetable'")
 assert not errors,errors;print('PASS: native Schedule -> day modal -> series without landscape -> Back to schedule',flush=True)
run(test)

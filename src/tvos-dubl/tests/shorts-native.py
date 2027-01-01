"""Simulate the documented already-initialized CUB Shots add-on locally."""
from native import *
def verify(p):
 errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
 p.evaluate("""()=>{window.plugin_shots_ready=true;Lampa.Storage.set('shots_in_card',true);
  Lampa.Storage.set('shots_in_player',true);window.nativeGet=Lampa.Storage.get;window.nativeField=Lampa.Storage.field;
  window.shotClicks=0;Lampa.Menu.addButton('<svg><use xlink:href="#sprite-shots"></use></svg>','Shots',()=>window.shotClicks++);
  Lampa.Menu.addButton('<svg><use xlink:href="#sprite-movie"></use></svg>','Shots',()=>window.shotClicks+=10);
 }""")
 p.add_script_tag(path=str(R/'lampa-tv-os-glass-duplicate.js'));p.wait_for_timeout(350)
 def rows():
  return p.evaluate("""()=>[...document.querySelectorAll('.menu__item')].filter(e=>e.textContent.trim()==='Shots').map(e=>[getComputedStyle(e).display,e.classList.contains('selector'),e.querySelector('use')?.getAttribute('xlink:href')])""")
 result=rows();print('late menu',result)
 assert result[0][0]=='none' and not result[0][1] and result[1][0]!='none' and result[1][1],result
 p.evaluate("""()=>Lampa.Menu.addButton('<svg><use xlink:href="#sprite-shots"></use></svg>','Динамический',()=>window.shotClicks++)""");p.wait_for_timeout(80)
 assert p.evaluate("""()=>[...document.querySelectorAll('.menu__item')].find(e=>e.textContent.trim()==='Динамический').classList.contains('tvd-shots-muted')""")
 assert p.evaluate("()=>Lampa.Storage.field('shots_in_card')===false&&Lampa.Storage.field('shots_in_player')===false")
 assert not errors,errors
 print('PASS native late Shots')
run(verify)

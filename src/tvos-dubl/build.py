#!/usr/bin/env python3
"""Build a single offline plugin, deterministically, without dependencies."""
from pathlib import Path
import json
base=Path(__file__).resolve().parent
def read(n): return (base/n).read_text(encoding="utf-8").replace("\r\n","\n")
sources="\n".join(read(n) for n in ("performance-profile.js","visual-effects.js","ratings.js","rating-enrichment.js","home-scales.js","home.js","home-history.js","home-paging.js","detail.js","menu.js","shorts.js","nav-source.js","player.js","player-session.js","catalog-shell.js","feed-layout.js","card-caption.js","torrent.js"))
css="\n".join(read(n) for n in ("ratings.css","home.css","detail.css","material.css","menu.css","shorts.css","catalog-shell.css","feed-layout.css","card-caption.css","torrent.css","visual-effects.css"))
for n in [100,110,120,130]:
    f="blur(18px)" + ((" saturate(%d%%)" % n) if n != 100 else "")
    h = f'body.tvd-glass[data-tvd-saturation="{n}"]'
    surfaces = h + ' .head .tvd-material,' + h + ':not(.settings--open):not(.selectbox--open) div.activity.activity--active:not(.activity--load) .tvd-feature .full-start-new__buttons.tvd-material' + ',' + h + '.tvd-captions:not(.settings--open):not(.selectbox--open):not(.menu--open) .tvd-card-caption'
    css += f'\n{surfaces} {{ -webkit-backdrop-filter:{f}; backdrop-filter:{f}; }}\n'
    if n != 140:
        for selector in ('settings--open:not(.selectbox--open) .settings__content',
                         'selectbox--open .selectbox__content',
                         'tvd-select-on-settings.selectbox--open .settings .settings__content',
                         'menu--open:not(.menu--always):not(.light--version):not(.settings--open):not(.selectbox--open) .wrap__left'):
            guard, surface = selector.split(' ',1)
            drawer = 'blur(22px)' + ((' saturate(%d%%)' % n) if n != 100 else '')
            rule = f'body.tvd-glass.{guard}[data-tvd-saturation="{n}"] {surface} {{ -webkit-backdrop-filter:{drawer}!important; backdrop-filter:{drawer}!important; }}'
            css += ('\n@media (min-width:768px) and (orientation:landscape){' + rule + '}') if surface in ('.wrap__left','.settings .settings__content') else ('\n'+rule)
src=read("runtime.js").replace("/*@MODULES@*/",sources).replace("/*@STYLE@*/''",json.dumps(css,ensure_ascii=False))
out=base/"lampa-tv-os-glass-duplicate.js"
out.write_bytes(src.encode("utf-8"))

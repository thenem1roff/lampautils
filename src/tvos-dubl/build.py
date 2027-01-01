#!/usr/bin/env python3
"""Build a single offline plugin, deterministically, without dependencies."""
from pathlib import Path
import json
base=Path(__file__).resolve().parent
def read(n): return (base/n).read_text(encoding="utf-8").replace("\r\n","\n")
sources="\n".join(read(n) for n in ("home.js","detail.js"))
css="\n".join(read(n) for n in ("home.css","detail.css","material.css"))
for n in [100,110,120,130]:
    f="blur(18px)" + ((" saturate(%d%%)" % n) if n != 100 else "")
    css+=f'\nbody.tvd-glass[data-tvd-saturation="{n}"] .tvd-material {{ -webkit-backdrop-filter:{f}; backdrop-filter:{f}; }}\n'
src=read("runtime.js").replace("/*@MODULES@*/",sources).replace("/*@STYLE@*/''",json.dumps(css,ensure_ascii=False))
out=base/"lampa-tv-os-glass-duplicate.js"
out.write_bytes(src.encode("utf-8"))

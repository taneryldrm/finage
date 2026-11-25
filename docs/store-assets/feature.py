# Play feature graphic (1024x500). Needs poppins.ttf, inter.ttf (Inter_500Medium), icon.png (play-icon-512.png) and
# screens/01_ask.png next to it. Run: python3 feature.py -13 -3 -3 1  (vertical nudges that match the v1.0 layout), then
# headless Chrome --window-size=1024,500 --force-device-scale-factor=1 --screenshot feature.html
import sys
dy = [float(v) for v in (sys.argv[1:] or ['0','0','0','0'])]
s = 313 / 1220
html = f'''<!doctype html><html><head><meta charset="utf-8"><style>
@font-face {{ font-family: P; src: url(poppins.ttf); }} @font-face {{ font-family: I; src: url(inter.ttf); }}
html,body {{ margin:0; width:1024px; height:500px; background:#0e0f12; overflow:hidden; }}
.t {{ position:absolute; left:64px; white-space:nowrap; line-height:1; }}
.logo {{ position:absolute; left:64px; top:96px; width:96px; height:96px; border-radius:22px; overflow:hidden; }}
.logo img {{ width:96px; height:96px; }}
.frame {{ position:absolute; left:637px; top:57px; width:313px; height:600px; border:2px solid #36373f; border-radius:34px; overflow:hidden; }}
.frame img {{ position:absolute; left:0; top:{-78*s+2}px; width:313px; }}
</style></head><body>
<div class="logo"><img src="icon.png"></div>
<div class="t" style="top:{226+dy[0]}px; font:61.6px P; color:#fff; letter-spacing:0">Finage</div>
<div class="t" style="top:{306+dy[1]}px; font:33.3px P; color:#fff">Harcamalarını yaz,</div>
<div class="t" style="top:{349+dy[2]}px; font:33.6px P; color:#ef233c">Finage biriktirsin.</div>
<div class="t" style="top:{410+dy[3]}px; font:19.8px I; color:#8e9098">AI ile bütçe · tasarruf · varlık takibi</div>
<div class="frame"><img src="01_ask.png"></div>
</body></html>'''
open('feature.html','w').write(html)

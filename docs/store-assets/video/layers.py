# Promo video, step 1: caption overlays + end card. Recordings: adb screenrecord --size 864x1920 on the magaza_telefon
# emulator (wm size 1220x2712, density 520, dark) with the dev store demo. Render L_*/E_* HTML with headless Chrome
# (--default-background-color=00000000, window 1080x1920 for play_*, 886x1920 for appstore_*), then run build.py.
# Caption overlays (opaque except a transparent rounded "screen" hole) + end card, for two canvases.
beats = [
 ('add', 'Harcamalarını yaz,', 'Finage kaydetsin'),
 ('ask', 'Paranı sor,', 'Finage cevaplasın'),
 ('reports', 'Paran nereye gidiyor,', 'tek bakışta'),
 ('subscriptions', 'Unutulan abonelikleri', 've zamları yakala'),
 ('assets', 'Altın, döviz, fon', 'hepsi tek yerde'),
 ('limits', 'Limit koy,', 'aşmadan haber al'),
 ('goals', 'Hedeflerine', 'adım adım ulaş'),
]
import json
geo = {}
for fmt, W, H in [('play', 1080, 1920), ('appstore', 886, 1920)]:
  k = W / 1080
  top = 0
  holeL, holeT, holeW, rad = 86*k, 393*k+top, 907*k, 50*k
  geo[fmt] = dict(W=W, H=H, x=round(holeL), y=round(holeT), w=round(holeW))
  css = f'''@font-face {{ font-family: P; src: url(poppins.ttf); }} @font-face {{ font-family: I; src: url(inter.ttf); }}
html,body {{ margin:0; width:{W}px; height:{H}px; background:transparent; overflow:hidden; }}
.hole {{ position:absolute; left:{holeL}px; top:{holeT}px; width:{holeW}px; height:{H*2}px; border-radius:{rad}px; box-shadow:0 0 0 {W*3}px #0e0f12; }}
.frame {{ position:absolute; left:{83*k}px; top:{390*k+top}px; width:{907*k}px; height:{H*2}px; border:{3*k}px solid #3c3e46; border-radius:{60*k}px; }}
.bar {{ position:absolute; left:{(W-83*k)/2}px; top:{96*k+top}px; width:{83*k}px; height:{13*k}px; border-radius:{7*k}px; background:#ef233c; }}
.h {{ position:absolute; left:0; right:0; top:{150*k+top}px; text-align:center; color:#fff; font-family:P; font-size:{78*k}px; line-height:{96*k}px; letter-spacing:{-0.5*k}px; }}'''
  for name, l1, l2 in beats:
    open(f'L_{fmt}_{name}.html','w').write(f'<!doctype html><html><head><meta charset="utf-8"><style>{css}</style></head><body><div class="hole"></div><div class="frame"></div><div class="bar"></div><div class="h">{l1}<br>{l2}</div></body></html>')
  s = W / 1080
  end = f'''<!doctype html><html><head><meta charset="utf-8"><style>@font-face {{ font-family: P; src: url(poppins.ttf); }} @font-face {{ font-family: I; src: url(inter.ttf); }}
html,body {{ margin:0; width:{W}px; height:{H}px; background:#0e0f12; overflow:hidden; }}
.c {{ position:absolute; left:0; right:0; top:{H/2 - 330*s}px; text-align:center; }}
img {{ width:{240*s}px; height:{240*s}px; border-radius:{54*s}px; }}
.n {{ font-family:P; color:#fff; font-size:{150*s}px; line-height:1; margin-top:{50*s}px; }}
.a {{ font-family:P; color:#fff; font-size:{70*s}px; line-height:{88*s}px; margin-top:{50*s}px; }}
.b {{ color:#ef233c; }}
.g {{ font-family:I; color:#8e9098; font-size:{40*s}px; margin-top:{44*s}px; }}
</style></head><body><div class="c"><img src="icon.png"><div class="n">Finage</div><div class="a">Harcamalarını yaz,<br><span class="b">Finage biriktirsin.</span></div><div class="g">AI ile bütçe · tasarruf · varlık takibi</div></div></body></html>'''
  open(f'E_{fmt}.html','w').write(end)
json.dump(geo, open('geo.json','w'))
print(json.dumps(geo))

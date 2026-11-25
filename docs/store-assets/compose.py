# Store screenshot compositor (v1.0.1). Raw 1220x2712 phone screenshots in docs/store-assets/screens/
# Usage: copy screens/*.png + Poppins_600SemiBold.ttf (as poppins.ttf) next to this script, run it, then render each
# HTML with headless Chrome: --window-size=1080,1920 (android_*) or 1320,2868 (ios_*) --force-device-scale-factor=1 --screenshot
import sys
heads = {
 '01_ask': ('Harcamalarını yaz,', 'Finage biriktirsin'),
 '02_reports': ('Paran nereye gidiyor,', 'tek bakışta'),
 '03_subscriptions': ('Unutulan abonelikleri', 've zamları yakala'),
 '04_assets': ('Altın, döviz, fon', 'hepsi tek yerde'),
 '05_limits': ('Limit koy,', 'aşmadan haber al'),
 '06_goals': ('Hedeflerine', 'adım adım ulaş'),
 '07_upcoming': ('Yaklaşan ödemeleri', 'kaçırma'),
 '08_debts': ('Kime ne verdin,', 'unutma'),
}
# Layout in Android units (1080 wide), measured from the v1.0 assets. iOS = ×1320/1080 on a taller canvas.
for plat, W, H, top in [('android', 1080, 1920, 0), ('ios', 1320, 2868, 26)]:
  k = W / 1080
  for name, (l1, l2) in heads.items():
    sw = 907 * k                      # screenshot width = frame inner width
    s = sw / 1220                     # raw Xiaomi screenshot is 1220×2712
    crop_top, crop_bot = 78, 72       # status bar / gesture pill (emulator magaza_telefon at 1220x2712, 520 dpi; the Xiaomi needs 126)
    vis_h = (2712 - crop_top - crop_bot) * s
    html = f'''<!doctype html><html><head><meta charset="utf-8"><style>
@font-face {{ font-family: P; src: url(poppins.ttf); }}
html,body {{ margin:0; width:{W}px; height:{H}px; background:#0e0f12; overflow:hidden; }}
.bar {{ position:absolute; left:{(W-83*k)/2}px; top:{96*k+top}px; width:{83*k}px; height:{13*k}px; border-radius:{7*k}px; background:#ef233c; }}
.h {{ position:absolute; left:0; right:0; top:{150*k+top}px; text-align:center; color:#fff; font-family:P; font-size:{78*k}px; line-height:{96*k}px; letter-spacing:{-0.5*k}px; }}
.frame {{ position:absolute; left:{83*k}px; top:{390*k+top}px; width:{(913-6)*k}px; height:{H*2}px; border:{3*k}px solid #3c3e46; border-radius:{60*k}px; overflow:hidden; }}
.shot {{ position:absolute; left:0; top:{3*k}px; width:{sw}px; height:{vis_h}px; overflow:hidden; border-radius:{50*k}px {50*k}px 0 0; }}
.shot img {{ position:absolute; left:0; top:{-crop_top*s}px; width:{sw}px; }}
</style></head><body><div class="bar"></div><div class="h">{l1}<br>{l2}</div>
<div class="frame"><div class="shot"><img src="{name}.png"></div></div></body></html>'''
    open(f'{plat}_{name}.html','w').write(html)

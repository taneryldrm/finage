# Promo video, step 2: cuts, framing, crossfades, silent stereo track. Segment times refer to the raw recordings.
import json, subprocess, sys
geo = json.load(open('geo.json'))
SRC = ['ask2', 'ask', 'reports', 'subscriptions', 'assets', 'limits', 'goals']
beats = [
 ('add', [('ask2', 0.9, 2.2), ('ask2', 4.9, 7.2)]),
 ('ask', [('ask', 2.0, 3.4), ('ask', 10.2, 12.8)]),
 ('reports', [('reports', 1.0, 2.6), ('reports', 3.9, 6.0)]),
 ('subscriptions', [('subscriptions', 1.0, 3.6)]),
 ('assets', [('assets', 1.5, 2.6), ('assets', 4.2, 6.2)]),
 ('limits', [('limits', 1.0, 3.6)]),
 ('goals', [('goals', 1.0, 3.6)]),
]
END, XF, FPS = 3.0, 0.35, 30
def run(cmd):
  r = subprocess.run(cmd, capture_output=True, text=True)
  if r.returncode: print(r.stderr[-2000:]); sys.exit(1)
# constant-frame-rate copies with the last frame held, so trims past a static end still have frames
for s in SRC:
  run(['ffmpeg','-v','error','-y','-i',f'{s}.mp4','-vf',f'fps={FPS},tpad=stop_mode=clone:stop_duration=10','-an','-c:v','libx264','-crf','12','-preset','fast',f'{s}_cfr.mp4'])
for fmt, g in geo.items():
  W, H, x, y, w = g['W'], g['H'], g['x'], g['y'], g['w']
  crop = round(56 * w / 864)  # emulator status bar (78 px at 1220 wide) in the 864-wide recording
  outs, durs = [], []
  for name, segs in beats:
    inputs, fc, labels = [], [], []
    for i, (src, a, b) in enumerate(segs):
      inputs += ['-i', f'{src}_cfr.mp4']
      fc.append(f'[{i}:v]trim={a}:{b},setpts=PTS-STARTPTS[s{i}]'); labels.append(f'[s{i}]')
    n = len(segs)
    inputs += ['-i', f'L_{fmt}_{name}.png']
    fc.append(f'{"".join(labels)}concat=n={n}:v=1:a=0,scale={w}:-2,crop={w}:ih-{crop}:0:{crop}[v]')
    fc.append(f'color=c=0x0e0f12:s={W}x{H}:r={FPS}[bg]')
    fc.append(f'[bg][v]overlay={x}:{y}:shortest=1[b1]')
    fc.append(f'[b1][{n}:v]overlay=0:0,format=yuv420p[out]')
    o = f'beat_{fmt}_{name}.mp4'
    run(['ffmpeg','-v','error','-y',*inputs,'-filter_complex',';'.join(fc),'-map','[out]','-r',str(FPS),'-c:v','libx264','-crf','14','-preset','medium',o])
    outs.append(o); durs.append(sum(b - a for _, a, b in segs))
  # end card
  run(['ffmpeg','-v','error','-y','-loop','1','-t',str(END),'-i',f'E_{fmt}.png','-vf',f'fps={FPS},format=yuv420p','-c:v','libx264','-crf','14',f'beat_{fmt}_end.mp4'])
  outs.append(f'beat_{fmt}_end.mp4'); durs.append(END)
  # crossfade chain
  inputs = sum((['-i', o] for o in outs), [])
  fc, prev, t = [], '[0:v]', 0.0
  for i in range(1, len(outs)):
    t += durs[i-1] - XF
    lab = f'[x{i}]'
    fc.append(f'{prev}[{i}:v]xfade=transition=fade:duration={XF}:offset={t:.3f}{lab}')
    prev = lab
  total = sum(durs) - XF * (len(outs) - 1)
  out = f'finage_{fmt}.mp4'
  run(['ffmpeg','-v','error','-y',*inputs,'-f','lavfi','-t',f'{total:.3f}','-i','anullsrc=channel_layout=stereo:sample_rate=44100',
       '-filter_complex',';'.join(fc),'-map',prev,'-map',f'{len(outs)}:a','-r',str(FPS),'-c:v','libx264','-profile:v','high','-pix_fmt','yuv420p',
       '-crf','16','-preset','slow','-c:a','aac','-b:a','128k','-movflags','+faststart','-shortest',out])
  print(fmt, f'{total:.2f}s', out)

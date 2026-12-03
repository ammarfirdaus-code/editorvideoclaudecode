"""Semak video siap: lompatan frame, babak beku dan frame kosong.

Guna: python3 check_smooth.py video.mp4 timeline.json
- Lompatan > 25 pada titik yang bukan cut = cacat (objek melompat / frame rosak).
- Beku >= 0.8 s = babak kaku (tambah gerakan kamera atau watak).
- Frame rata (> 70% piksel sama warna) dalam babak terang = frame kosong
  (biasanya kamera menembusi objek, contohnya lampu siling).
"""
import json
import subprocess
import sys

import numpy as np

video, tl = sys.argv[1], sys.argv[2]
scenes = json.load(open(tl))['scenes']


def where(t):
    s = scenes[0]
    for x in scenes:
        if t >= x['start']:
            s = x
    return s['id'], round(t - s['start'], 2)


raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', video, '-vf', 'scale=54:96,format=gray',
                      '-f', 'rawvideo', '-'], capture_output=True).stdout
f = np.frombuffer(raw, dtype=np.uint8).reshape(-1, 96, 54).astype(int)
diff = np.abs(np.diff(f, axis=0)).mean(axis=(1, 2))
print('frames', len(f))
print('LOMPATAN (>25):')
for i, d in enumerate(diff):
    if d > 25:
        print('  ', round((i + 1) / 30, 2), round(float(d), 1), where((i + 1) / 30))
print('BEKU (>=0.8s):')
run = 0
for i, d in enumerate(list(diff) + [99]):
    if d < 0.15:
        run += 1
    else:
        if run >= 24:
            print('  ', round((i - run) / 30, 2), '->', round(i / 30, 2), where((i - run) / 30))
        run = 0
print('FRAME RATA:')
for i, fr in enumerate(f):
    r = fr[10:80]
    m = np.bincount(r.ravel()).argmax()
    if (abs(r - m) < 5).mean() > 0.7 and m > 60:
        print('  ', round(i / 30, 2), where(i / 30))

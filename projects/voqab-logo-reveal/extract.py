# Cut the VOQAB logo into one transparent PNG per glyph, plus layout.json.
# python3 -I extract.py
import json, os
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
src = Image.open(os.path.join(HERE, 'assets/voqab-logo.jpg')).convert('RGB')
a = np.asarray(src).astype(np.float32)
W, H = src.size
lum = a.max(axis=2)  # background is black
out = os.path.join(HERE, 'assets/glyphs')
os.makedirs(out, exist_ok=True)

def segments(mask_cols, min_gap):
    cols = np.where(mask_cols)[0]
    segs, start, prev = [], cols[0], cols[0]
    for c in cols[1:]:
        if c - prev > min_gap:
            segs.append((start, prev)); start = c
        prev = c
    segs.append((start, prev))
    return segs

def save(name, x0, x1, y0, y1, color=None):
    pad = 3
    x0, y0 = max(0, x0 - pad), max(0, y0 - pad)
    x1, y1 = min(W - 1, x1 + pad), min(H - 1, y1 + pad)
    crop = a[y0:y1 + 1, x0:x1 + 1]
    l = crop.max(axis=2)
    alpha = np.clip((l - 18) / (200 - 18), 0, 1)
    if color is None:
        rgb = np.where(alpha[..., None] > 0, crop / np.maximum(alpha[..., None], 1e-3), 0)
        rgb = np.clip(rgb, 0, 255)
    else:
        rgb = np.broadcast_to(np.array(color, np.float32), crop.shape)
    img = np.dstack([rgb, alpha * 255]).astype(np.uint8)
    Image.fromarray(img, 'RGBA').save(os.path.join(out, name + '.png'))
    return dict(name=name, x=int(x0), y=int(y0), w=int(x1 - x0 + 1), h=int(y1 - y0 + 1))

layout = dict(W=W, H=H, letters=[], tag=[])
# Main letters: rows 150..540
band = lum[150:540] > 60
segs = segments(band.any(axis=0), 25)
names = ['V', 'O', 'Q', 'A', 'B']
assert len(segs) == 5, segs
for n, (x0, x1) in zip(names, segs):
    rows = np.where((lum[:, x0:x1 + 1] > 60)[150:540].any(axis=1))[0] + 150
    color = None
    if n == 'Q':
        px = a[rows[0]:rows[-1], x0:x1][lum[rows[0]:rows[-1], x0:x1] > 120]
        color = px.mean(axis=0).tolist()
        layout['orange'] = '#%02x%02x%02x' % tuple(int(c) for c in color)
    layout['letters'].append(save(n, x0, x1, rows[0], rows[-1], color))

# Tagline: rows 545..620, gray, split per glyph
tb = lum[545:620] > 50
trows = np.where(tb.any(axis=1))[0] + 545
for i, (x0, x1) in enumerate(segments(tb.any(axis=0), 3)):
    layout['tag'].append(save('t%02d' % i, x0, x1, trows[0], trows[-1]))

json.dump(layout, open(os.path.join(HERE, 'layout.json'), 'w'), indent=1)
print(layout['orange'], [l['name'] for l in layout['letters']], len(layout['tag']), 'tag glyphs')

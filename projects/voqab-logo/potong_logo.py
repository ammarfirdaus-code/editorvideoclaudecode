# Potong huruf dari fail logo RASMI (tiada lukis semula): hitam -> lutsinar.
from PIL import Image
import numpy as np, json
src = np.asarray(Image.open('assets/logo-voqab-asal.jpg').convert('RGB')).astype(float)
def cut(name, x0, y0, x1, y1):
    a = src[y0:y1, x0:x1]
    mx = a.max(2)
    peak = np.percentile(mx[mx > 60], 90) if (mx > 60).any() else 255
    alpha = np.clip((mx - 18) / (peak - 18), 0, 1)
    rgb = np.where(alpha[..., None] > 0.02, np.clip(a / np.maximum(alpha[..., None], 0.02), 0, 255), 0)
    rgb = np.minimum(rgb, a.max() if a.max() > 0 else 255)
    out = np.dstack([rgb, alpha * 255]).astype(np.uint8)
    Image.fromarray(out, 'RGBA').save(f'assets/{name}.png')
    return dict(x=x0, y=y0, w=x1 - x0, h=y1 - y0)
pos = {}
for n, (a, b) in zip('V O Q A B'.split(), [(196, 351), (419, 573), (659, 847), (898, 1053), (1140, 1291)]):
    pos[n] = cut('huruf-' + n, a - 6, 165, b + 6, 536)
pos['tag'] = cut('tagline', 205, 556, 1295, 606)
pos['full'] = cut('logo-penuh', 190, 165, 1298, 606)
json.dump(pos, open('assets/pos.json', 'w'), indent=1)
print(pos)

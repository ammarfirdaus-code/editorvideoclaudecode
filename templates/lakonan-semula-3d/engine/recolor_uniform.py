"""Tukar tekstur Rocketbox Male_Child_01 jadi pelajar sekolah Malaysia.

Baju sejuk biru -> baju putih, jeans -> seluar hijau gelap, logo dibuang,
kulit dan rambut digelapkan sedikit. Hasil: uniform_body.png dan head_tan.png.

Guna: python3 recolor_uniform.py assets/Male_Child_01
"""
import sys
import numpy as np
from PIL import Image

d = sys.argv[1].rstrip('/')
im = np.asarray(Image.open(f'{d}/cm001_body_color.png').convert('RGB')).astype(float)
H = im.shape[0]
r, g, b = im[..., 0], im[..., 1], im[..., 2]
L = (0.3 * r + 0.59 * g + 0.11 * b) / 255
yy, xx = np.mgrid[0:H, 0:H] / H
blue = (b > r + 25) & (b > g)
pants = ((xx < 0.32) | (xx > 0.68)) & (yy < 0.42)
shirt = blue & ~pants
out = im.copy()
sh = np.clip(L / np.percentile(L[shirt], 70), 0, 1.2)
for c, v in enumerate((238, 240, 242)):
    out[..., c] = np.where(shirt, np.clip(v * (0.55 + 0.45 * sh), 0, 255), out[..., c])
logo = (xx > 0.34) & (xx < 0.66) & (yy > 0.6) & (yy < 0.85) & ~blue
for c, v in enumerate((236, 238, 240)):
    out[..., c] = np.where(logo, v * 0.95, out[..., c])
pm = pants & (yy < 0.40)
ps = np.clip(L / np.percentile(L[pm], 60), 0, 1.4)
for c, v in enumerate((34, 74, 60)):
    out[..., c] = np.where(pm, np.clip(v * (0.6 + 0.55 * ps), 0, 255), out[..., c])
# tampal sisa logo dengan kain dari atas
y0, y1, x0, x1 = int(.53 * H), int(.70 * H), int(.40 * H), int(.60 * H)
out[y0:y1, x0:x1] = out[y0 - int(.30 * H):y1 - int(.30 * H), x0:x1]
# seluar lebih gelap, tangan lebih sawo matang
out[pm] *= np.array([0.55, 0.6, 0.6])
skin = (out[..., 0] > out[..., 2] + 25) & (yy > 0.8)
out[skin] *= np.array([0.86, 0.72, 0.58])
Image.fromarray(np.clip(out, 0, 255).astype('uint8')).save(f'{d}/uniform_body.png')

hd = np.asarray(Image.open(f'{d}/cm001_head_color.png').convert('RGB')).astype(float)
skinh = (hd[..., 0] > hd[..., 2] + 15)[..., None]
hd = np.where(skinh, hd * np.array([0.86, 0.72, 0.58]), hd * np.array([0.55, 0.5, 0.45]))
Image.fromarray(np.clip(hd, 0, 255).astype('uint8')).save(f'{d}/head_tan.png')
print('ok', d)

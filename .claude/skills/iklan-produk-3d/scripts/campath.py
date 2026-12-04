# Jana laluan kamera per-frem (koordinat Blender, Z ke atas) untuk S1 & S7.
# Dikongsi oleh scene.py (Blender) dan rooms.js (Three.js) supaya dua versi sama.
import json
import numpy as np

def pchip(xs, ys, x):
    xs = np.asarray(xs, float); ys = np.asarray(ys, float)
    h = np.diff(xs); d = np.diff(ys) / h; n = len(xs)
    m = np.zeros(n)
    for k in range(1, n - 1):
        if d[k - 1] * d[k] > 0:
            w1 = 2 * h[k] + h[k - 1]; w2 = h[k] + 2 * h[k - 1]
            m[k] = (w1 + w2) / (w1 / d[k - 1] + w2 / d[k])
    m[0] = d[0]; m[-1] = d[-1]  # hujung: kekalkan halaju (kamera tak berhenti)
    i = np.clip(np.searchsorted(xs, x) - 1, 0, n - 2)
    t = (x - xs[i]) / h[i]
    h00 = 2 * t**3 - 3 * t**2 + 1; h10 = t**3 - 2 * t**2 + t; h01 = -2 * t**3 + 3 * t**2; h11 = t**3 - t**2
    return h00 * ys[i] + h10 * h[i] * m[i] + h01 * ys[i + 1] + h11 * h[i] * m[i + 1]

def path(keys, nframes):
    ts = [k[0] for k in keys]
    out = []
    for f in range(nframes):
        t = f / 30.0
        P = [float(pchip(ts, [k[1][j] for k in keys], t)) for j in range(3)]
        L = [float(pchip(ts, [k[2][j] for k in keys], t)) for j in range(3)]
        lens = float(pchip(ts, [k[3] for k in keys], t))
        out.append({'P': P, 'L': L, 'lens': lens})
    return out

# S1 (134 frem, 0–4.43 s): hanyut kiri->kanan, tolak laju & dekat ke monitor,
# rayap perlahan semasa notifikasi pop, kemudian pecut masuk skrin.
S1 = [
    (0.00, (-0.72, -1.15, 1.42), (-0.30, 2.3, 1.40), 30),
    (0.55, (-0.42, -0.95, 1.40), (-0.12, 2.3, 1.36), 30),
    (1.45, (0.05, 0.98, 1.225), (0.02, 2.3, 1.21), 35),
    (3.00, (0.0, 1.13, 1.212), (0.0, 2.3, 1.20), 35),
    (3.85, (0.0, 1.28, 1.205), (0.0, 2.3, 1.20), 36),
    (4.43, (0.0, 1.80, 1.20), (0.0, 2.3, 1.20), 38),
]
# S7 (82 frem, 0–2.7 s): dekat dengan skrin, track kanan -> kiri.
S7 = [
    (0.00, (1.02, 0.70, 1.06), (0.76, 1.62, 0.95), 52),
    (1.35, (0.06, 0.66, 1.10), (0.0, 1.92, 0.97), 50),
    (2.70, (-0.98, 0.74, 1.08), (-0.76, 1.62, 0.95), 52),
]
json.dump({'s1': path(S1, 134), 's7': path(S7, 82)}, open('cam.json', 'w'))
print('ok')

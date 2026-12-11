# Reka bunyi sintetik (tiada lesen diperlukan): drone, riser, whoosh, hentakan, pad. Selari dengan masa GSAP.
import numpy as np, wave
SR = 48000; DUR = 20.0; N = int(SR * DUR)
rng = np.random.default_rng(3)
L = np.zeros(N); R = np.zeros(N)
t_all = np.arange(N) / SR
def add(sig, at, pan=0.0, g=1.0):
    i = int(at * SR); n = min(len(sig), N - i)
    if n <= 0: return
    L[i:i+n] += sig[:n] * g * (1 - max(0, pan)); R[i:i+n] += sig[:n] * g * (1 + min(0, pan))
def env(n, a, d):
    t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
def lp(x, k):  # one-pole lowpass, k in 0..1
    y = np.zeros_like(x); s = 0.0
    for i in range(len(x)): s += k * (x[i] - s); y[i] = s
    return y
def boom(d=2.5, f0=55, g=1.0):
    n = int(SR * d); t = np.arange(n) / SR
    f = f0 + 90 * np.exp(-t * 18); ph = 2 * np.pi * np.cumsum(f) / SR
    sub = np.sin(ph) * env(n, .003, d / 3.2)
    click = rng.normal(0, 1, n) * env(n, .0005, .02) * .6
    noise = lp(rng.normal(0, 1, n), .08) * env(n, .002, .35) * 1.2
    return (sub + click + noise) * g
def whoosh(d=.6, rev=False, g=.6):
    n = int(SR * d); t = np.arange(n) / SR; x = rng.normal(0, 1, n)
    k = .02 + .25 * np.sin(np.pi * t / d) ** 2
    y = np.zeros(n); s = 0
    for i in range(n): s += k[i] * (x[i] - s); y[i] = s
    e = np.sin(np.pi * t / d) ** 2
    y = y * e
    return (y[::-1] if rev else y) * g * 2.5
def riser(d, g=.5):
    n = int(SR * d); t = np.arange(n) / SR; p = t / d
    f = 80 + 900 * p ** 2.2; ph = 2 * np.pi * np.cumsum(f) / SR
    tone = (np.sin(ph) + .5 * np.sin(2.01 * ph)) * p ** 2
    nz = lp(rng.normal(0, 1, n), .05) * p ** 3 * 3
    return (tone * .4 + nz) * g
def tick(g=.5):
    n = int(SR * .25); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 2200 * t) * .3 + rng.normal(0, 1, n) * .5) * env(n, .0005, .025) * g
def shimmer(d=2.5, g=.25):
    n = int(SR * d); t = np.arange(n) / SR; y = np.zeros(n)
    for f in [1318.5, 1760, 2093, 2637, 3136]:
        y += np.sin(2 * np.pi * f * t + rng.random() * 6) * np.exp(-t / (d / 2.5)) * (.5 + .5 * np.sin(2 * np.pi * 7 * t + f))
    return y * env(n, .15, 9) * g / 3

# drone dasar sepanjang video (D minor, gelap)
for f, a in [(36.71, .35), (73.42, .18), (110.0, .08)]:
    L += np.sin(2 * np.pi * f * t_all) * a * .5; R += np.sin(2 * np.pi * f * 1.003 * t_all) * a * .5
drone_env = np.clip(t_all / 2, 0, 1) * np.where(t_all > 18.8, np.clip((20 - t_all) / 1.2, 0, 1), 1)
L *= drone_env; R *= drone_env

add(riser(2.6, .6), 0.0)                       # babak 1: tarikan partikel
add(boom(2.8, 48, 1.0), 2.6)                   # kilat
for i, t0 in enumerate([2.6, 3.6, 4.6, 5.6]):  # perkataan kinetik
    add(whoosh(.4, False, .5), t0 - .05, pan=(-.4 if i % 2 else .4))
    add(boom(.9, 70, .45), t0 + .05)
    for k in range(6): add(tick(.18), t0 + k * .03)
    add(whoosh(.25, True, .4), t0 + .78, pan=(.5 if i % 2 else -.5))
# babak komuniti 6.6 - 12.6
add(whoosh(.9, False, .7), 6.45)               # telefon naik
add(boom(1.6, 55, .7), 6.6)
for k in range(28): add(tick(.12 * (1 - k / 40)), 7.0 + 1.4 * (k / 28) ** 1.6)   # kaunter 0 -> 20K
add(boom(1.0, 80, .4), 8.4)
for k, t0 in enumerate([7.8, 7.95, 8.1, 8.25, 8.4]):  # kad terbang keluar
    add(whoosh(.5, False, .35), t0 - .1, pan=(-.6 if k % 2 == 0 else .6))
add(whoosh(1.0, False, .3), 8.6); add(whoosh(1.0, False, .3), 10.0)  # skrol feed
add(riser(1.6, .6), 11.0)                      # selam ke cover
add(whoosh(.7, True, .8), 11.9)
add(boom(2.0, 50, .9), 12.55)
# logo reveal 12.6 -
for t0, p in [(13.1, -.5), (13.1, .5), (13.65, -.3), (13.65, .3)]:
    add(whoosh(.5, True, .45), t0 - .45, pan=p)
    add(boom(1.2, 62, .5), t0, pan=p * .5)
add(whoosh(.6, True, .7), 14.0)                # Q jatuh
add(boom(3.5, 40, 1.4), 14.55)                 # hentakan utama Q
add(shimmer(3.0, .5), 14.6)
add(whoosh(1.1, False, .35), 15.4)             # kilauan
add(shimmer(2.5, .35), 15.9)                   # tagline
add(whoosh(1.0, False, .25), 17.7)
# pad hangat 10 - 20 s (Dm9)
pt = t_all
pad_env = np.clip((pt - 6.6) / 2.0, 0, 1) * (1 - .5 * np.clip((pt - 11.4) / .6, 0, 1) * np.clip((14.6 - pt) / .6, 0, 1)) * np.clip((20 - pt) / 1.8, 0, 1)
for f in [146.83, 220.0, 261.63, 329.63, 349.23]:
    L += np.sin(2 * np.pi * f * pt) * .05 * pad_env * (.7 + .3 * np.sin(pt * .7 + f))
    R += np.sin(2 * np.pi * f * 1.004 * pt) * .05 * pad_env * (.7 + .3 * np.cos(pt * .6 + f))

st = np.stack([L, R], 1); st /= np.abs(st).max() * 1.12
w = wave.open('renders/audio_raw.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((st * 32767).astype('<i2').tobytes()); w.close()
print('ok')

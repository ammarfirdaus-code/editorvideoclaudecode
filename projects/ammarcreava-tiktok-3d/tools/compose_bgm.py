"""Original 15 s background track for the TikTok cut, synthesised from scratch (no samples, no model).
100 BPM (0.6 s a beat), A minor, Am-F-C-G. Transitions get a short riser + impact."""
import numpy as np, wave, sys
SR = 48000; DUR = 15.0; BPM = 100; B = 60 / BPM
N = int(SR * DUR); L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(7)
t_all = np.arange(N) / SR

def add(sig, t0, gain=1.0, pan=0.0):
    i = int(t0 * SR); j = min(N, i + len(sig))
    if i >= N or j <= i: return
    s = sig[: j - i] * gain
    L[i:j] += s * np.sqrt(0.5 * (1 - pan)); R[i:j] += s * np.sqrt(0.5 * (1 + pan))

def env(n, a, d):
    e = np.ones(n); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na)
    e[na:] = np.exp(-np.arange(n - na) / (d * SR)); return e

def hz(m): return 440 * 2 ** ((m - 69) / 12)

def kick():
    n = int(0.35 * SR); t = np.arange(n) / SR
    f = 45 + 110 * np.exp(-t * 35); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 9) + 0.15 * np.tanh(4 * np.sin(ph)) * np.exp(-t * 30)

def clap():
    n = int(0.25 * SR); t = np.arange(n) / SR; x = rng.standard_normal(n)
    e = sum(np.exp(-np.clip(t - d, 0, None) * 60) * (t >= d) for d in (0, 0.01, 0.022)) + 0.6 * np.exp(-t * 14)
    x = np.convolve(x, [1, -0.9], "same"); return x * e * 0.35

def hat(open_=False):
    n = int((0.22 if open_ else 0.05) * SR); x = rng.standard_normal(n)
    x = np.diff(np.concatenate([[0], x])); return x * env(n, 0.001, 0.07 if open_ else 0.012) * 0.25

def saw(f, n, det=(0,)):
    t = np.arange(n) / SR
    return sum(2 * ((t * f * 2 ** (d / 1200)) % 1) - 1 for d in det) / len(det)

def lp(x, cut):  # one-pole low-pass, cut may be an array
    y = np.zeros_like(x); a = np.exp(-2 * np.pi * np.broadcast_to(cut, x.shape) / SR); s = 0.0
    for i in range(len(x)): s = (1 - a[i]) * x[i] + a[i] * s; y[i] = s
    return y

chords = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]  # Am F C G
roots = [45, 41, 36, 43]
bar = 4 * B; GROOVE0, END = 0.9, 12.6

# pad (whole track), side-chained under the kick
pad = np.zeros(N)
for k in range(int(np.ceil(DUR / bar))):
    t0 = k * bar; n = int(bar * SR) + int(0.3 * SR)
    sig = sum(saw(hz(m), n, (-9, 0, 8)) for m in chords[k % 4]) / 3
    sig = lp(sig, 1400) * env(n, 0.25, 3.0)
    i = int(t0 * SR); j = min(N, i + n); pad[i:j] += sig[: j - i]
duck = np.ones(N)
for b in np.arange(GROOVE0, END, B):
    i = int(b * SR); n = int(0.25 * SR); j = min(N, i + n)
    duck[i:j] = np.minimum(duck[i:j], 1 - 0.7 * np.exp(-np.arange(j - i) / (0.06 * SR)))
L += pad * duck * 0.22; R += pad * duck * 0.22

# drums + bass + pluck in the groove
for idx, b in enumerate(np.arange(GROOVE0, END - 1e-6, B)):
    beat = idx % 4
    add(kick(), b, 0.9)
    if beat in (1, 3): add(clap(), b, 0.8, 0.05)
    add(hat(), b + B / 2, 0.8, 0.3); add(hat(), b + B / 4, 0.35, -0.3); add(hat(), b + 3 * B / 4, 0.35, -0.3)
    if beat == 3: add(hat(True), b + B / 2, 0.5, 0.25)
for k, b in enumerate(np.arange(GROOVE0, END - 1e-6, B / 2)):
    if k % 2 == 1:  # offbeat bass
        ch = int(b // bar) % 4; n = int(B / 2 * SR * 0.9)
        s = saw(hz(roots[ch]), n, (-5, 5)); s = lp(s, 380) * env(n, 0.004, 0.12)
        add(np.tanh(2.2 * s), b, 0.55)
arp_pat = [0, 1, 2, 1, 2, 0, 1, 2]
for k, b in enumerate(np.arange(GROOVE0, END - 1e-6, B / 2)):
    ch = int(b // bar) % 4; m = chords[ch][arp_pat[k % 8]] + 12; n = int(0.35 * SR)
    t = np.arange(n) / SR; s = saw(hz(m), n, (-6, 6)); s = lp(s, 600 + 4500 * np.exp(-t * 18)) * env(n, 0.002, 0.11)
    add(s, b, 0.16, 0.45 if k % 2 else -0.45)

# intro: filtered hook pulse before the groove
for b in (0.0, 0.3, 0.6):
    n = int(0.25 * SR); add(lp(saw(hz(81), n), 900) * env(n, 0.002, 0.08), b, 0.15)

# morph transitions: only the three big ones get a sound, a slow soft swell (dark, no hiss) and a gentle low thump
for tc in (1.8, 6.0, 12.6):
    n = int(1.0 * SR); t = np.arange(n) / SR; x = rng.standard_normal(n)
    sw = (t / t[-1]) ** 1.6
    r = lp(lp(x, 200 + 1800 * sw), 200 + 1800 * sw) * sw * np.minimum(1, (t[-1] - t) / 0.06 + 0.0)
    add(r, tc - 1.0, 0.16, 0.0)
    m = int(0.6 * SR); tt = np.arange(m) / SR
    add(np.sin(2 * np.pi * np.cumsum(60 - 20 * tt / tt[-1]) / SR) * env(m, 0.01, 0.18), tc, 0.18)

# ending: drums stop, bell on the final chord, pad tail
for i_, m in enumerate([69, 72, 76, 81]):
    n = int(2.4 * SR); t = np.arange(n) / SR
    s = (np.sin(2 * np.pi * hz(m) * t) + 0.3 * np.sin(2 * np.pi * hz(m) * 2.01 * t)) * env(n, 0.003, 0.7)
    add(s, END + 0.35 + i_ * 0.06, 0.12, (-0.3, 0.3, -0.15, 0.15)[i_])

fade = np.clip((DUR - t_all) / 1.6, 0, 1) ** 1.5; fade[: int(0.02 * SR)] *= np.linspace(0, 1, int(0.02 * SR))
L *= fade; R *= fade
st = np.stack([L, R], 1); st = np.tanh(st * 1.3) / 1.3; st /= np.max(np.abs(st)) / 0.89
out = sys.argv[1]
with wave.open(out, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((st * 32767).astype("<i2").tobytes())
print("wrote", out)

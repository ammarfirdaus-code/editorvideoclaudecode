# Muzik asal + SFX untuk iklan ebook (numpy sahaja). 135 BPM, 29.33 s, 48 kHz stereo.
import numpy as np, wave, sys, json
SR = 48000; DUR = 29.34; N = int(SR * DUR)
BPM = 135; B = 60 / BPM; BAR = 4 * B
DROP = 10 * B  # 4.444 s
rng = np.random.default_rng(3)
L = np.zeros(N); R = np.zeros(N)
T = json.load(open(sys.argv[1]))  # masa SFX dari composition

def add(sig, t0, gain=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N: return
    s = sig[:N - i] * gain
    L[i:i + len(s)] += s * np.sqrt(0.5 * (1 - pan)) * 1.414
    R[i:i + len(s)] += s * np.sqrt(0.5 * (1 + pan)) * 1.414

def env(n, a, d, s=0.0, r=0.0, total=None):
    total = total or n
    e = np.zeros(total); ai = int(a * SR); di = int(d * SR)
    e[:ai] = np.linspace(0, 1, ai, endpoint=False) if ai else []
    e[ai:ai + di] = np.linspace(1, s, len(e[ai:ai + di]))
    e[ai + di:] = s
    if r:
        ri = int(r * SR); e[-ri:] *= np.linspace(1, 0, ri)
    return e

def lp(x, cutoff):  # one-pole low-pass, cutoff can be array
    c = np.broadcast_to(np.asarray(cutoff, float), x.shape)
    a = np.exp(-2 * np.pi * c / SR); y = np.zeros_like(x); z = 0.0
    for i in range(len(x)):
        z = (1 - a[i]) * x[i] + a[i] * z; y[i] = z
    return y

def hz(m): return 440 * 2 ** ((m - 69) / 12)
def saw(f, n, det=0.0):
    t = np.arange(n) / SR; out = 0
    for d in (-det, 0, det):
        ph = (t * f * (1 + d)) % 1; out = out + (2 * ph - 1)
    return out / 3
def tri(f, n):
    t = np.arange(n) / SR; ph = (t * f) % 1; return 4 * np.abs(ph - 0.5) - 1
def sine(f, n, t0=0):
    return np.sin(2 * np.pi * f * (np.arange(n) / SR + t0))

# ---------- progression (C mayor terang): Fmaj7 | G6 | Em7 | Am9 ----------
CH = [[53, 57, 60, 64], [55, 59, 62, 64], [52, 55, 59, 62], [57, 60, 64, 71]]
ROOT = [41, 43, 40, 45]

def chord_at(t):
    k = int(np.floor((t - DROP) / BAR)) % 4 if t >= DROP else 0
    return k

# ---------- PAD sepanjang lagu ----------
padL = np.zeros(N); padR = np.zeros(N)
starts = [0.0] + [DROP + i * BAR for i in range(14)]
for si, t0 in enumerate(starts):
    t1 = starts[si + 1] if si + 1 < len(starts) else DUR
    if t0 >= DUR: break
    k = 0 if si == 0 else (si - 1) % 4
    n = int((min(t1, DUR) - t0 + 0.6) * SR)
    sigL = sum(saw(hz(m), n, 0.004) for m in CH[k]) / 4
    sigR = sum(saw(hz(m + (12 if m == CH[k][-1] else 0)), n, 0.006) for m in CH[k]) / 4
    e = env(n, 0.25 if si else 0.5, 0.1, 1.0, 0.5)
    i = int(t0 * SR); j = min(N, i + n)
    padL[i:j] += (sigL * e)[:j - i]; padR[i:j] += (sigR * e)[:j - i]
tt = np.arange(N) / SR
cut = np.where(tt < DROP, 900 + 1400 * (tt / DROP) ** 2, 1500 + 500 * np.sin(tt * 0.7))
cut = np.where(tt > 24.0, 1400 * np.exp(-(tt - 24) * 0.12) + 600, cut)
padL = lp(lp(padL, cut), cut); padR = lp(lp(padR, cut), cut)
# sidechain (pump) dari kick
pump = np.ones(N)
kick_times = []
for bar in range(14):
    t0 = DROP + bar * BAR
    if t0 >= 27.5: break
    for off in (0, 2.5 * B):  # half-time feel: 1 dan "&" of 3
        kick_times.append(t0 + off)
for kt in kick_times:
    i = int(kt * SR); n = int(0.35 * SR); j = min(N, i + n)
    pump[i:j] = np.minimum(pump[i:j], (0.35 + 0.65 * (np.linspace(0, 1, n) ** 0.6))[:j - i])
L += padL * 0.22 * pump; R += padR * 0.22 * pump

# ---------- DRUM ----------
def kick():
    n = int(0.45 * SR); t = np.arange(n) / SR
    f = 48 + 110 * np.exp(-t * 28); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 7) + 0.3 * np.sin(ph * 2) * np.exp(-t * 30)
def clap():
    n = int(0.3 * SR); t = np.arange(n) / SR; nz = rng.standard_normal(n)
    e = np.exp(-t * 18) * (1 + 0.6 * ((t % 0.011) < 0.004) * (t < 0.035))
    x = nz * e; x = x - lp(x, 900); return x * 0.6
def hat(open_=False):
    n = int((0.25 if open_ else 0.06) * SR); t = np.arange(n) / SR; nz = rng.standard_normal(n)
    x = nz - lp(nz, 7000); return x * np.exp(-t * (14 if open_ else 70)) * 0.35
def shaker():
    n = int(0.09 * SR); t = np.arange(n) / SR; nz = rng.standard_normal(n)
    x = nz - lp(nz, 5000); return x * np.sin(np.pi * t / t[-1]) ** 2 * 0.18

K, CL = kick(), clap()
for kt in kick_times: add(K, kt, 0.9)
for bar in range(14):
    t0 = DROP + bar * BAR
    if t0 >= 27.5: break
    add(CL, t0 + 2 * B, 0.55, 0.05)
    for s in range(16):
        st = t0 + s * B / 4 + (0.018 if s % 2 else 0)  # swing
        if st >= 27.5: break
        add(hat(open_=(s == 14)), st, (0.5 if s % 4 == 2 else 0.28) * (0.8 + 0.4 * rng.random()), 0.25)
# intro shaker (lembut)
for s in range(int(DROP / (B / 2))):
    add(shaker(), s * B / 2 + (0.02 if s % 2 else 0), 0.7 + 0.4 * s / 20, -0.2)

# ---------- SUB BASS ----------
for bar in range(13):
    t0 = DROP + bar * BAR; k = bar % 4
    for off, ln in ((0, 2.3 * B), (2.5 * B, 1.4 * B)):
        n = int(ln * SR); f = hz(ROOT[k])
        x = sine(f, n) + 0.25 * tri(f * 2, n) * 0.4
        add(x * env(n, 0.005, 0.05, 0.85, 0.08), t0 + off, 0.42)

# ---------- PLUCK ARP (melodi terang) ----------
def pluck(m, ln=0.32):
    n = int(ln * SR); f = hz(m); t = np.arange(n) / SR
    x = saw(f, n, 0.003) * 0.6 + sine(f * 2, n) * 0.3
    x = lp(x, 900 + 5000 * np.exp(-t * 14))
    return x * np.exp(-t * 9)
pattern = [0, 2, 3, 1, 2, 3, 0, 3]
for bar in range(11):
    t0 = DROP + bar * BAR; k = bar % 4; notes = [m + 12 for m in CH[k]]
    for s in range(8):
        st = t0 + s * B / 2 + (0.015 if s % 2 else 0)
        if st >= 24.0: break
        add(pluck(notes[pattern[s]]), st, 0.16, -0.35 if s % 2 else 0.35)

# ---------- BELL melodi outro (logo) ----------
def bell(m, ln=2.2):
    n = int(ln * SR); f = hz(m); t = np.arange(n) / SR
    return (sine(f, n) + 0.4 * sine(f * 2.76, n) * np.exp(-t * 3) + 0.2 * sine(f * 5.4, n) * np.exp(-t * 6)) * np.exp(-t * 2.2)
for i, (m, dt) in enumerate([(76, 0), (79, 0.45), (84, 0.9), (83, 1.8), (79, 2.25)]):
    add(bell(m), 24.0 + dt, 0.2, (-0.3, 0.3)[i % 2])

# ---------- SFX ----------
def whoosh(ln=0.7, up=True):
    n = int(ln * SR); t = np.arange(n) / SR; nz = rng.standard_normal(n)
    c = (400 + 6000 * (t / ln) ** 2) if up else (6000 - 5600 * (t / ln) ** 0.5)
    x = lp(nz, c) - lp(nz, c * 0.25)
    return x * np.sin(np.pi * t / ln) ** 2 * 0.5
def riser(ln):
    n = int(ln * SR); t = np.arange(n) / SR; nz = rng.standard_normal(n)
    x = lp(nz, 300 + 7000 * (t / ln) ** 3); x = x - lp(x, 200)
    return x * (t / ln) ** 2.5 * 0.5 + 0.12 * saw(220 * 2 ** (2 * t / ln), n) * (t / ln) ** 3
def click():
    n = int(0.035 * SR); t = np.arange(n) / SR; nz = rng.standard_normal(n)
    x = nz - lp(nz, 2500); return x * np.exp(-t * 160) * 0.5 + sine(1800, n) * np.exp(-t * 200) * 0.25
def typekey():
    n = int(0.05 * SR); t = np.arange(n) / SR; nz = rng.standard_normal(n)
    x = lp(nz, 3500) - lp(nz, 600); return x * np.exp(-t * 110) * 0.6
def pop(m=84):
    n = int(0.18 * SR); t = np.arange(n) / SR
    f = hz(m) * (1 + 0.5 * np.exp(-t * 60)); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 22) * 0.35
def impact():
    n = int(2.0 * SR); t = np.arange(n) / SR; nz = rng.standard_normal(n)
    boom = np.sin(2 * np.pi * np.cumsum(40 + 60 * np.exp(-t * 10)) / SR) * np.exp(-t * 2.5)
    air = (lp(nz, 3000) - lp(nz, 300)) * np.exp(-t * 4) * 0.25
    return boom * 0.7 + air

add(riser(DROP - 0.3), 0.3, 0.55)
# arpeggio lembut dalam intro (supaya intro tak senyap)
for s_ in range(int(DROP / B)):
    add(pluck(CH[0][s_ % 4] + 12, 0.5), s_ * B, 0.09, (-0.3, 0.3)[s_ % 2])
# riser zoom-in ke bar arahan
r0, r1 = T['riser2']; add(riser(r1 - r0), r0, 0.45)
for tn in T['notif']: add(pop(86), tn, 0.5, 0.2)
add(pop(72), T['morphPop'] - 0.05, 0.6)
for tw in T['whoosh']: add(whoosh(0.6), tw - 0.35, 0.5, rng.uniform(-0.4, 0.4))
for tk in T['type']: add(typekey(), tk, 0.45 * (0.8 + 0.4 * rng.random()), rng.uniform(-0.2, 0.2))
for tc in T['click']: add(click(), tc, 0.8)
for i, tp in enumerate(T['pop']): add(pop(79 + 3 * (i % 3)), tp, 0.7, (-0.3, 0, 0.3)[i % 3])
add(impact(), 24.0, 0.55)

# ---------- reverb ringkas (konvolusi IR hingar) ----------
def reverb(x, secs=1.6, mix=0.18, seed=1):
    r = np.random.default_rng(seed); n = int(secs * SR); t = np.arange(n) / SR
    ir = r.standard_normal(n) * np.exp(-t * 4.0); ir = lp(ir, 5000); ir /= np.sqrt((ir ** 2).sum())
    m = len(x) + n; F = 1 << (m - 1).bit_length()
    y = np.fft.irfft(np.fft.rfft(x, F) * np.fft.rfft(ir, F), F)[:len(x)]
    return x + y * mix
L = reverb(L, seed=1); R = reverb(R, seed=2)

ig = np.interp(tt, [0, DROP - 0.4, DROP], [2.6, 2.0, 1.0]); L *= ig; R *= ig
# master: fade in/out, soft clip, normalise
fade = np.ones(N)
fi = int(0.05 * SR); fade[:fi] = np.linspace(0, 1, fi)
fo0 = int(27.6 * SR); fade[fo0:] = np.linspace(1, 0, N - fo0) ** 1.5
L *= fade; R *= fade
pk = max(np.abs(L).max(), np.abs(R).max()); L /= pk; R /= pk
L = np.tanh(L * 1.4) / np.tanh(1.4) * 0.89; R = np.tanh(R * 1.4) / np.tanh(1.4) * 0.89
out = (np.stack([L, R], 1) * 32767).astype(np.int16)
w = wave.open(sys.argv[2], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(out.tobytes()); w.close()
print('music ok', DUR)

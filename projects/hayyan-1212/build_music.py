# Procedural royalty-free score + SFX synced to index.html timings. usage: python3 build_music.py
import numpy as np, scipy.io.wavfile as w
from scipy.signal import lfilter
SR = 44100; L = 24.6; N = int(L * SR)
rng = np.random.default_rng(7)
def tt(n): return np.arange(n) / SR
def env(n, a=0.005, r=0.3): t = tt(n); return np.minimum(1, t / a) * np.exp(-t / r)
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def lp(x, a): return lfilter([a], [1, a - 1], x)
def add(buf, s, t, g=1.0):
    i = int(t * SR); j = min(len(buf), i + len(s))
    if 0 <= i < len(buf): buf[i:j] += s[:j - i] * g
def pluck(f, d=0.6, r=0.35, amp=1):
    n = int(d * SR); t = tt(n)
    s = np.sin(2*np.pi*f*t) + 0.45*np.sin(2*np.pi*2*f*t)*np.exp(-t*6) + 0.2*np.sin(2*np.pi*3*f*t)*np.exp(-t*10)
    return s * env(n, 0.002, r) * amp
def piano(f, d=1.6, amp=1):
    n = int(d * SR); t = tt(n)
    s = sum(np.sin(2*np.pi*f*k*t*(1+0.0004*k)) * np.exp(-t*(1.2+k*0.9)) / k for k in range(1, 7))
    return s * np.minimum(1, t/0.003) * amp
def pad(f, d, amp=1):
    n = int(d * SR); t = tt(n)
    s = sum(np.sin(2*np.pi*f*(1+dt)*t) for dt in (-0.005, 0, 0.004, 0.009)) / 4 + 0.25*np.sin(2*np.pi*2*f*t)
    e = np.minimum(1, t/0.6) * np.minimum(1, (d - t)/0.6).clip(0, 1)
    return s * e * amp
def kick(): n = int(0.35*SR); t = tt(n); f = 48 + 110*np.exp(-t*28); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*8)
def clap(): n = int(0.22*SR); x = rng.standard_normal(n); x = np.diff(x, prepend=0); return x*np.exp(-tt(n)*22)*0.3
def hat(): n = int(0.05*SR); x = np.diff(rng.standard_normal(n), prepend=0); return x*np.exp(-tt(n)*70)*0.18
def pop(f0=900):  # bubbly pop for letters
    n = int(0.12*SR); t = tt(n); f = f0*(1+2.5*np.exp(-t*60)); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*35)
def boing(d=0.55, f0=180):
    n = int(d*SR); t = tt(n); f = f0*(1 + 0.6*np.sin(2*np.pi*14*t)*np.exp(-t*4)) * (1 + 1.2*t)
    return np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t*5) * np.minimum(1, t/0.005)
def thud(): n = int(0.25*SR); t = tt(n); f = 90+120*np.exp(-t*40); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*14)
def whoosh(d=0.5, up=True):
    n = int(d*SR); x = rng.standard_normal(n); e = np.linspace(0, 1, n)**2 if up else np.linspace(1, 0, n)**2
    ramp = np.linspace(0, 1, n) if up else np.linspace(1, 0, n)
    return (lp(x, 0.05)*(1-ramp) + lp(x, 0.4)*ramp) * e * 0.9
def sparkle(d=0.8):
    out = np.zeros(int(d*SR))
    for k in range(10): add(out, pluck(hz(84 + rng.integers(0, 12)), 0.3, 0.12, 0.25), k*0.06)
    return out
def impact():
    n = int(1.4*SR); t = tt(n); return (np.sin(2*np.pi*45*t)*np.exp(-t*3) + lp(rng.standard_normal(n), 0.2)*np.exp(-t*6)*0.6)

music = np.zeros(N); drums = np.zeros(N); sfx = np.zeros(N)
bpm = 120; b = 60 / bpm
prog = [(48, [60, 64, 67]), (43, [59, 62, 67]), (45, [57, 60, 64]), (41, [57, 60, 65])]  # C G Am F
def chord_at(t): return prog[int(t / (4*b)) % 4]

# HOOK 0-3.3: playful pluck bounce + light beat
for i in range(int(3.3 / (b/2))):
    t = i * b/2; root, ch = chord_at(t)
    add(music, pluck(hz(ch[i % 3] + 12), 0.4, 0.18, 0.16), t)
    if i % 2 == 0: add(drums, kick(), t, 0.7)
    else: add(drums, hat(), t)
    add(music, pluck(hz(root - 12), 0.5, 0.25, 0.25), t) if i % 2 == 0 else None
# SFX for hook
for t, g in [(0.24, 1), (0.47, 0.6), (0.58, 0.35)]: add(sfx, thud(), t, g)
add(sfx, boing(0.5, 220), 0.25, 0.35)
for i in range(4): add(sfx, pop(700 + i*90), 0.42 + i*0.06, 0.5)
for i in range(6): add(sfx, pop(950 + i*70), 0.66 + i*0.05, 0.45)
add(sfx, boing(0.7, 150), 1.05, 0.55); add(sfx, sparkle(), 1.12, 0.6)
for k in range(5): add(sfx, pop(600), 1.62 + k*0.48, 0.18)
add(sfx, whoosh(0.35), 2.85, 0.5)

# NAME 3.3-6.6: emotional pad + piano
for k, t in enumerate(np.arange(3.3, 6.6, 4*b)):
    root, ch = chord_at(t - 3.3 + 8*b)
    for n_ in ch: add(music, pad(hz(n_ - 12), 4*b + 0.6, 0.08), t)
    add(music, pad(hz(root - 12), 4*b + 0.6, 0.12), t)
for i, t in enumerate(np.arange(3.5, 6.5, b/2)):
    root, ch = chord_at(t - 3.3 + 8*b); arp = [ch[0]+12, ch[1]+12, ch[2]+12, ch[1]+12]
    add(music, piano(hz(arp[i % 4]), 1.2, 0.12), t)
add(sfx, sparkle(1.0), 3.5, 0.35)
add(sfx, whoosh(0.9), 5.7, 0.6)

# COLOR 1 6.6-11 & COLOR 2 16.6-19.9: full beat
def beat_section(a, z):
    for i in range(int((z - a) / (b/2))):
        t = a + i * b/2; root, ch = chord_at(t)
        if i % 2 == 0: add(drums, kick(), t)
        else: add(drums, hat(), t)
        if i % 4 == 2: add(drums, clap(), t)
        add(music, pluck(hz(root - 12), 0.45, 0.2, 0.35), t)
        arp = [ch[0]+12, ch[2]+12, ch[1]+12, ch[2]+12, ch[0]+24, ch[2]+12]
        add(music, pluck(hz(arp[i % 6]), 0.35, 0.16, 0.14), t)
        add(music, pluck(hz(arp[(i+3) % 6]), 0.35, 0.16, 0.08), t + b/4)
        if i % 8 == 0:
            for n_ in ch: add(music, pad(hz(n_), 4*b + 0.4, 0.05), t)
beat_section(6.6, 11.0); beat_section(16.6, 19.9)
add(sfx, impact(), 6.6, 0.8)
for t in (10.6, 16.15): add(sfx, whoosh(0.4), t, 0.5)

# ARCHIVE 11-16.6: nostalgic, filtered, no drums
arc = np.zeros(N)
for t in np.arange(11.0, 16.6, 4*b):
    root, ch = chord_at(t)
    for n_ in ch: add(arc, pad(hz(n_ - 12), 4*b + 0.5, 0.08), t)
    add(arc, pad(hz(root - 24), 4*b + 0.5, 0.14), t)
for i, t in enumerate(np.arange(11.0, 16.6, b/2)):
    root, ch = chord_at(t); arp = [ch[0]+12, ch[2]+12, ch[1]+12, ch[2]+12]
    add(arc, piano(hz(arp[i % 4]), 1.3, 0.12), t)
for t in np.arange(11.0, 16.6, 0.93): add(arc, pluck(hz(96), 0.1, 0.03, 0.05), t)  # shutter tick on each photo
music += lp(arc, 0.35)
add(sfx, sparkle(0.6), 11.0, 0.3); add(sfx, sparkle(0.6), 16.6, 0.3)

# FINAL 19.9-24.6: resolve
for t, c in [(19.9, 0), (21.9, 3), (23.0, 0)]:
    root, ch = prog[c]
    for n_ in ch: add(music, pad(hz(n_ - 12), 2.6, 0.09), t)
    add(music, pad(hz(root - 12), 2.6, 0.14), t)
for i, t in enumerate(np.arange(20.1, 24.0, b)):
    root, ch = prog[0 if t < 21.9 else 3] if t < 23 else prog[0]
    add(music, piano(hz([ch[0]+12, ch[1]+12, ch[2]+12, ch[0]+24][i % 4]), 1.8, 0.13), t)
add(sfx, impact(), 19.9, 0.5); add(sfx, sparkle(1.0), 21.1, 0.35)

mix = music + drums * 0.55 + sfx * 0.6
fade = int(1.4 * SR); mix[-fade:] *= np.linspace(1, 0, fade)
mix = mix / np.abs(mix).max() * 0.9
st = np.stack([mix, np.roll(mix, int(0.011 * SR))], 1)
w.write('music.wav', SR, (st * 32767).astype(np.int16)); print('music.wav ok', L)

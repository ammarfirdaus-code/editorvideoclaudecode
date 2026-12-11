# Procedural royalty-free scores + SFX synced to index.html (40s cut).
# usage: python3 build_music.py            -> music_ceria.wav, music_sinematik.wav
import numpy as np, scipy.io.wavfile as w
from scipy.signal import lfilter
SR = 44100; L = 40.0; N = int(L * SR)
rng = np.random.default_rng(7)
# section boundaries (seconds) — keep in step with index.html
HOOK, NAME, C1, ARCH, SALE, MOM, C2, FIN = 0, 3.3, 7.3, 13.7, 21.3, 25.3, 31.0, 34.4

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
def uke(f, d=0.5, amp=1):  # nylon-ish string: Karplus-Strong
    n = int(d * SR); p = max(2, int(SR / f)); buf = rng.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]; buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * 0.994
    return out * amp
UKE = {}
def uke_c(m, d=0.5):
    k = (m, d)
    if k not in UKE: UKE[k] = uke(hz(m), d)
    return UKE[k]
def glock(f, d=1.2, amp=1):
    n = int(d * SR); t = tt(n)
    return (np.sin(2*np.pi*f*t) + 0.35*np.sin(2*np.pi*2.76*f*t)*np.exp(-t*8) + 0.2*np.sin(2*np.pi*5.4*f*t)*np.exp(-t*14)) * env(n, 0.001, 0.5) * amp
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
def tom(f0=110): n = int(0.5*SR); t = tt(n); f = f0*(1+0.6*np.exp(-t*20)); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*6)
def clap(): n = int(0.22*SR); x = np.diff(rng.standard_normal(n), prepend=0); return x*np.exp(-tt(n)*22)*0.3
def hat(): n = int(0.05*SR); x = np.diff(rng.standard_normal(n), prepend=0); return x*np.exp(-tt(n)*70)*0.18
def shaker(): n = int(0.08*SR); x = np.diff(rng.standard_normal(n), prepend=0); return x*np.sin(np.pi*np.arange(n)/n)*0.12
def snap(): n = int(0.06*SR); x = np.diff(rng.standard_normal(n), prepend=0); return x*np.exp(-tt(n)*90)*0.4
def pop(f0=900):
    n = int(0.12*SR); t = tt(n); f = f0*(1+2.5*np.exp(-t*60)); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*35)
def boing(d=0.55, f0=180):
    n = int(d*SR); t = tt(n); f = f0*(1 + 0.6*np.sin(2*np.pi*14*t)*np.exp(-t*4)) * (1 + 1.2*t)
    return np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t*5) * np.minimum(1, t/0.005)
def thud(): n = int(0.25*SR); t = tt(n); f = 90+120*np.exp(-t*40); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*14)
def whoosh(d=0.5, up=True):
    n = int(d*SR); x = rng.standard_normal(n); ramp = np.linspace(0, 1, n) if up else np.linspace(1, 0, n)
    return (lp(x, 0.05)*(1-ramp) + lp(x, 0.4)*ramp) * ramp**2 * 0.9
def sparkle(d=0.8):
    out = np.zeros(int(d*SR))
    for k in range(10): add(out, pluck(hz(84 + rng.integers(0, 12)), 0.3, 0.12, 0.25), k*0.06)
    return out
def impact():
    n = int(1.4*SR); t = tt(n); return (np.sin(2*np.pi*45*t)*np.exp(-t*3) + lp(rng.standard_normal(n), 0.2)*np.exp(-t*6)*0.6)
def tick(): return pluck(hz(100), 0.04, 0.01, 0.3)
def chaching():
    out = np.zeros(int(0.9*SR))
    add(out, snap(), 0, 1.5)
    for k, m in enumerate([88, 93, 96, 100]): add(out, glock(hz(m), 0.8, 0.35), 0.05 + k*0.05)
    return out

def build_sfx():
    s = np.zeros(N)
    for t, g in [(0.24, 1), (0.47, 0.6), (0.58, 0.35)]: add(s, thud(), t, g)
    add(s, boing(0.5, 220), 0.25, 0.35)
    for i in range(4): add(s, pop(700 + i*90), 0.42 + i*0.06, 0.5)
    for i in range(6): add(s, pop(950 + i*70), 0.66 + i*0.05, 0.45)
    add(s, boing(0.7, 150), 1.05, 0.55); add(s, sparkle(), 1.12, 0.6)
    for k in range(5): add(s, pop(600), 1.62 + k*0.48, 0.18)
    add(s, whoosh(0.35), 2.85, 0.5)
    add(s, sparkle(1.0), 3.5, 0.35); add(s, whoosh(0.9), 6.5, 0.55)
    add(s, impact(), C1, 0.7)
    add(s, whoosh(0.4), ARCH - 0.4, 0.5); add(s, sparkle(0.6), ARCH, 0.3)
    add(s, whoosh(0.4), SALE - 0.4, 0.5); add(s, chaching(), SALE, 0.8)
    for i in range(11): add(s, pop(800 + i*40), SALE + 0.2 + i*0.04, 0.3)
    add(s, boing(0.4, 260), 21.8, 0.35)
    for i in range(3): add(s, whoosh(0.3), 22.0 + i*0.3 - 0.25, 0.35); add(s, thud(), 22.3 + i*0.3, 0.5)
    for k in range(20): add(s, tick(), 22.1 + k*0.05, 0.6)
    add(s, thud(), 23.95, 0.9); add(s, chaching(), 24.0, 0.7)
    for t in (MOM, 27.2, 29.1): add(s, whoosh(0.3), t - 0.2, 0.4); add(s, whoosh(0.3), t - 0.08, 0.3)
    add(s, impact(), C2, 0.5); add(s, impact(), FIN, 0.55); add(s, sparkle(1.0), 35.6, 0.35)
    return s

def ceria():
    """A: cheerful ukulele + glockenspiel, 112 bpm, F major (F Dm Bb C)."""
    bpm = 112; b = 60 / bpm; m = np.zeros(N); dr = np.zeros(N)
    prog = [(53, [65, 69, 72]), (50, [62, 65, 69]), (46, [58, 62, 65]), (48, [60, 64, 67])]
    ch_at = lambda t: prog[int(t / (4*b)) % 4]
    melody = [0, 2, 1, 2, 0, None, 2, 1]  # chord-tone index per 8th, original motif
    def strum(t, ch, g=1.0, down=True):
        notes = [ch[0]-12, ch[1]-12, ch[2]-12, ch[0]] if down else [ch[0], ch[2]-12, ch[1]-12, ch[0]-12]
        for k, n_ in enumerate(notes): add(m, uke_c(n_), t + k*0.012, 0.28*g)
    def section(a, z, energy):
        i = 0; t = a
        while t < z - 0.05:
            root, ch = ch_at(t)
            pat = [1, 0, 0.6, 0.8, 0, 0.6, 1, 0.6]  # island strum pattern per 8th
            if pat[i % 8]: strum(t, ch, pat[i % 8] * (0.7 + 0.3*energy), down=(i % 2 == 0))
            if i % 2 == 0: add(m, pluck(hz(root - 12), 0.5, 0.25, 0.45*energy), t)
            if energy > 0.6:
                if i % 4 == 0: add(dr, kick(), t, 0.8)
                if i % 4 == 2: add(dr, clap(), t, 1.0)
                add(dr, shaker(), t + b/4, 1.0)
                mi = melody[i % 8]
                if mi is not None: add(m, glock(hz(ch[mi] + 12), 0.9, 0.14), t)
            t += b/2; i += 1
    # hook: bouncy glock + strum
    section(HOOK, NAME, 0.8)
    # name: soft glock arpeggio + pad
    for i, t in enumerate(np.arange(NAME + 0.2, C1, b/2)):
        root, ch = ch_at(t); add(m, glock(hz(ch[i % 3] + 12), 1.2, 0.1), t)
        if i % 8 == 0: [add(m, pad(hz(n_ - 12), 4*b, 0.05), t) for n_ in ch]
    section(C1, ARCH, 1.0)
    # archive: music box only
    for i, t in enumerate(np.arange(ARCH, SALE, b/2)):
        root, ch = ch_at(t); arp = [ch[0], ch[2], ch[1], ch[2]]
        add(m, glock(hz(arp[i % 4] + 12), 1.5, 0.11), t)
        if i % 8 == 0: add(m, pad(hz(root - 12), 4*b, 0.08), t)
    section(SALE, MOM, 1.0)
    section(MOM, C2, 0.9)
    section(C2, FIN, 1.0)
    # finale: slow strums + glock resolve on F
    for k, t in enumerate(np.arange(FIN, L - 1.0, b*2)):
        root, ch = prog[[0, 2, 3, 0][min(k // 2, 3)]]
        strum(t, ch, 0.8); add(m, pluck(hz(root - 12), 1.2, 0.6, 0.4), t)
        add(m, glock(hz(ch[k % 3] + 12), 1.6, 0.1), t + b)
    return m + dr * 0.55

def sinematik():
    """B: cinematic piano + pads + big drums, 96 bpm, A minor -> C (Am F C G)."""
    bpm = 96; b = 60 / bpm; m = np.zeros(N); dr = np.zeros(N)
    prog = [(45, [57, 60, 64]), (41, [57, 60, 65]), (48, [55, 60, 64]), (43, [55, 59, 62])]
    ch_at = lambda t: prog[int(t / (4*b)) % 4]
    def pads(a, z, g):
        for t in np.arange(a, z, 4*b):
            root, ch = ch_at(t)
            for n_ in ch: add(m, pad(hz(n_ - 12), min(4*b + 0.6, z - t + 0.4), 0.07*g), t)
            add(m, pad(hz(root - 12), min(4*b + 0.6, z - t + 0.4), 0.12*g), t)
    def arps(a, z, g, step=0.5):
        for i, t in enumerate(np.arange(a, z, b*step)):
            root, ch = ch_at(t); arp = [ch[0]+12, ch[1]+12, ch[2]+12, ch[1]+12, ch[0]+24, ch[2]+12]
            add(m, piano(hz(arp[i % 6]), 1.4, 0.12*g), t)
    def drums(a, z, big):
        for i, t in enumerate(np.arange(a, z - 0.05, b/2)):
            if i % 4 == 0: add(dr, kick(), t)
            if i % 4 == 2: add(dr, clap(), t, 0.9)
            add(dr, hat(), t, 0.8)
            if big and i % 8 == 7: add(dr, tom(95), t, 0.6); add(dr, tom(75), t + b/4, 0.6)
            if i % 2 == 0: add(m, pluck(hz(ch_at(t)[0] - 12), 0.5, 0.3, 0.35), t)
    # hook: staccato piano + kick pulse
    for i, t in enumerate(np.arange(HOOK, NAME, b/2)):
        root, ch = ch_at(t); add(m, piano(hz(ch[i % 3] + 12), 0.4, 0.12), t)
        if i % 2 == 0: add(dr, kick(), t, 0.7)
    pads(NAME, C1, 1.0); arps(NAME + 0.2, C1, 0.9)
    pads(C1, ARCH, 0.7); arps(C1, ARCH, 1.0); drums(C1, ARCH, True)
    pads(ARCH, SALE, 1.0); arps(ARCH, SALE, 0.9, 1.0)
    arps(SALE, MOM, 1.0); drums(SALE, MOM, False)
    pads(MOM, C2, 0.7); arps(MOM, C2, 1.0); drums(MOM, C2, True)
    pads(C2, FIN, 0.8); arps(C2, FIN, 1.0); drums(C2, FIN, True)
    for t, c in [(FIN, 2), (FIN + 2.5, 1), (FIN + 4.0, 2)]:
        root, ch = prog[c]
        for n_ in ch: add(m, pad(hz(n_ - 12), 2.8, 0.09), t)
        add(m, pad(hz(root - 12), 2.8, 0.14), t)
    for i, t in enumerate(np.arange(FIN + 0.2, L - 1.2, b)):
        add(m, piano(hz([67, 72, 76, 79, 76, 72][i % 6]), 1.8, 0.13), t)
    return m + dr * 0.55

sfx = build_sfx()
for name, fn in [('ceria', ceria), ('sinematik', sinematik)]:
    mix = fn() + sfx * 0.6
    fade = int(1.4 * SR); mix[-fade:] *= np.linspace(1, 0, fade)
    mix = mix / np.abs(mix).max() * 0.9
    st = np.stack([mix, np.roll(mix, int(0.011 * SR))], 1)
    w.write(f'music_{name}.wav', SR, (st * 32767).astype(np.int16)); print(f'music_{name}.wav ok')

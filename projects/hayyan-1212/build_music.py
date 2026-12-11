# Procedural royalty-free scores + SFX synced to index.html (40s cut).
# usage: python3 build_music.py [ceria sinematik lofi kotakmuzik chiptune]  -> music_<name>.wav
import numpy as np, scipy.io.wavfile as w
from scipy.signal import lfilter
SR = 44100; L = 48.0; N = int(L * SR)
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


def rhodes(f, d=1.5, amp=1):
    n = int(d * SR); t = tt(n)
    s = np.sin(2*np.pi*f*t + 1.2*np.sin(2*np.pi*f*t)*np.exp(-t*3)) + 0.3*np.sin(2*np.pi*2*f*t)*np.exp(-t*4)
    trem = 1 + 0.15*np.sin(2*np.pi*4.5*t)
    return s * env(n, 0.004, 0.9) * trem * amp
def square(f, d, amp=1, duty=0.5, r=0.12):
    n = int(d * SR); t = tt(n); ph = (f*t) % 1
    return np.where(ph < duty, 1.0, -1.0) * env(n, 0.002, r) * amp
def tri(f, d, amp=1, r=0.2):
    n = int(d * SR); t = tt(n); ph = (f*t) % 1
    return (4*np.abs(ph - 0.5) - 1) * env(n, 0.002, r) * amp
def nkick(): n = int(0.12*SR); t = tt(n); f = 180*np.exp(-t*30) + 40; return np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*np.exp(-t*25)*0.6
def nsnare(): n = int(0.1*SR); return np.sign(rng.standard_normal(n))*np.exp(-tt(n)*30)*0.25
def vinyl(n):
    x = lp(rng.standard_normal(n), 0.05)*0.02
    cr = np.zeros(n); idx = rng.integers(0, n, int(n/SR*6)); cr[idx] = rng.uniform(-0.3, 0.3, len(idx))
    return x + cr

def lofi():
    """C: lofi chill, 84 bpm swing, Rhodes 7th chords (Fmaj7 Em7 Dm7 Cmaj7)."""
    bpm = 84; b = 60 / bpm; m = np.zeros(N); dr = np.zeros(N)
    prog = [(41, [64, 69, 72, 76]), (40, [62, 67, 71, 74]), (38, [60, 65, 69, 72]), (36, [59, 64, 67, 71])]
    ch_at = lambda t: prog[int(t / (4*b)) % 4]
    def keys(a, z, g):
        for t in np.arange(a, z, 2*b):
            root, ch = ch_at(t)
            for k, n_ in enumerate(ch): add(m, rhodes(hz(n_ - 12), 2*b + 0.3, 0.09*g), t + k*0.015)
            add(m, tri(hz(root - 12), 2*b, 0.35*g, r=0.8), t)
    def beat(a, z):
        for i, t in enumerate(np.arange(a, z - 0.05, b/2)):
            sw = 0.06 if i % 2 else 0
            if i % 8 in (0, 5): add(dr, kick(), t + sw, 0.8)
            if i % 4 == 2: add(dr, lp(clap(), 0.4), t, 1.3)
            add(dr, hat(), t + sw, 0.6)
    def melody(a, z, g):
        mot = [76, None, 74, 72, None, 74, 69, None]
        for i, t in enumerate(np.arange(a, z - 0.1, b/2)):
            n_ = mot[i % 8]
            if n_ and (i // 8) % 2 == 0: add(m, rhodes(hz(n_), 1.0, 0.09*g), t + (0.06 if i % 2 else 0))
    keys(HOOK, NAME, 0.8); beat(HOOK + 0.9, NAME)
    keys(NAME, C1, 1.0); melody(NAME + 0.3, C1, 0.8)
    keys(C1, ARCH, 1.0); beat(C1, ARCH); melody(C1, ARCH, 1.0)
    keys(ARCH, SALE, 1.0); melody(ARCH, SALE, 0.7)
    keys(SALE, FIN, 1.0); beat(SALE, FIN); melody(MOM, FIN, 1.0)
    keys(FIN, L - 0.5, 0.9); melody(FIN + 0.5, L - 2, 0.7)
    out = lp(m + dr * 0.6, 0.35)
    return out + vinyl(N)

def kotak_muzik():
    """D: music-box waltz 3/4, 138 bpm, G major (G Em C D), lullaby feel."""
    bpm = 138; b = 60 / bpm; bar = 3*b; m = np.zeros(N); dr = np.zeros(N)
    prog = [(43, [67, 71, 74]), (40, [64, 67, 71]), (36, [60, 64, 67]), (38, [62, 66, 69])]
    ch_at = lambda t: prog[int(t / (2*bar)) % 4]
    tune = [[2, 1, 0], [1, 2, None], [0, 1, 2], [2, None, 1]]  # chord-tone index per beat, original
    def box(a, z, g, oct_=12):
        for i, t in enumerate(np.arange(a, z - 0.05, b)):
            root, ch = ch_at(t); bi = i % 3; row = tune[(i // 3) % 4]
            if bi == 0: add(m, glock(hz(root - 12 + oct_), 1.4, 0.16*g), t)
            else: add(m, glock(hz(ch[bi] - 12 + oct_), 0.8, 0.07*g), t)
            if row[bi] is not None: add(m, glock(hz(ch[row[bi]] + oct_), 1.6, 0.13*g), t)
    def strings(a, z, g):
        for t in np.arange(a, z, 2*bar):
            root, ch = ch_at(t)
            for n_ in ch: add(m, pad(hz(n_ - 12), min(2*bar + 0.5, z - t + 0.3), 0.06*g), t)
            add(m, pad(hz(root - 24), min(2*bar + 0.5, z - t + 0.3), 0.1*g), t)
    def soft_beat(a, z):
        for i, t in enumerate(np.arange(a, z - 0.05, b)):
            if i % 3 == 0: add(dr, kick(), t, 0.5)
            else: add(dr, shaker(), t, 1.0)
    box(HOOK, NAME, 1.0); soft_beat(HOOK + 0.5, NAME)
    box(NAME, C1, 0.9); strings(NAME, C1, 1.0)
    box(C1, ARCH, 1.0); strings(C1, ARCH, 0.8); soft_beat(C1, ARCH)
    box(ARCH, SALE, 0.8, 24); strings(ARCH, SALE, 1.0)
    box(SALE, FIN, 1.0); strings(SALE, FIN, 0.7); soft_beat(SALE, FIN)
    box(FIN, L - 1.0, 0.9); strings(FIN, L - 0.5, 1.1)
    return m + dr * 0.5

def chiptune():
    """E: bouncy 8-bit toy-pop, 128 bpm, C major (C Am F G)."""
    bpm = 128; b = 60 / bpm; m = np.zeros(N); dr = np.zeros(N)
    prog = [(48, [60, 64, 67]), (45, [57, 60, 64]), (41, [57, 60, 65]), (43, [55, 59, 62])]
    ch_at = lambda t: prog[int(t / (4*b)) % 4]
    lead = [2, 1, 2, 0, None, 1, 2, 1, 0, None, 2, 2, 1, 0, 1, None]  # 16ths-ish motif on 8ths, original
    def part(a, z, g, full=True):
        for i, t in enumerate(np.arange(a, z - 0.05, b/2)):
            root, ch = ch_at(t)
            add(m, tri(hz(root - 12 + (12 if i % 2 else 0)), b/2, 0.35*g, r=0.15), t)
            arp = [ch[0], ch[1], ch[2], ch[1]]
            add(m, square(hz(arp[i % 4] + 12), b/4, 0.05*g, duty=0.25, r=0.05), t)
            add(m, square(hz(arp[(i+2) % 4] + 12), b/4, 0.04*g, duty=0.25, r=0.05), t + b/4)
            if full:
                li = lead[i % 16]
                if li is not None: add(m, square(hz(ch[li] + 24), b/2, 0.06*g, duty=0.5, r=0.12), t)
                if i % 4 == 0: add(dr, nkick(), t)
                if i % 4 == 2: add(dr, nsnare(), t)
    part(HOOK, NAME, 1.0)
    for i, t in enumerate(np.arange(NAME, C1, b)):  # gentle 8-bit arp
        root, ch = ch_at(t); add(m, tri(hz(ch[i % 3] + 12), b, 0.25, r=0.4), t)
    part(C1, ARCH, 1.0)
    for i, t in enumerate(np.arange(ARCH, SALE, b/2)):
        root, ch = ch_at(t); add(m, tri(hz([ch[0], ch[2], ch[1], ch[2]][i % 4] + 12), b, 0.22, r=0.5), t)
        if i % 8 == 0: add(m, tri(hz(root - 12), 4*b, 0.25, r=1.5), t)
    part(SALE, FIN, 1.0)
    for i, t in enumerate(np.arange(FIN, L - 1.0, b)):
        root, ch = prog[0] if t < 37 else prog[3] if t < 38 else prog[0]
        add(m, tri(hz(ch[i % 3] + 12), 1.2, 0.25, r=0.6), t); add(m, tri(hz(root - 12), b, 0.25, r=0.5), t)
    return lp(m, 0.6) + dr * 0.55

def marimba(f, d=0.6, amp=1):
    n = int(d * SR); t = tt(n)
    return (np.sin(2*np.pi*f*t) + 0.25*np.sin(2*np.pi*4*f*t)*np.exp(-t*30)) * env(n, 0.001, 0.22) * amp
def whistle(f, d, amp=1):
    n = int(d * SR); t = tt(n)
    vib = 1 + 0.006*np.sin(2*np.pi*5.5*t)*np.minimum(1, t/0.15)
    s = np.sin(2*np.pi*np.cumsum(f*vib)/SR) + 0.08*rng.standard_normal(n)*0.2
    e = np.minimum(1, t/0.03) * np.minimum(1, (d - t)/0.05).clip(0, 1)
    return s * e * amp
def toy(f, d=0.5, amp=1):
    n = int(d * SR); t = tt(n)
    return (np.sin(2*np.pi*f*t) + 0.5*np.sin(2*np.pi*3.01*f*t)*np.exp(-t*12)) * env(n, 0.001, 0.25) * amp
def tamb(): n = int(0.09*SR); x = np.diff(rng.standard_normal(n), prepend=0); return (x*np.exp(-tt(n)*40) + 0.3*np.sin(2*np.pi*6800*tt(n))*np.exp(-tt(n)*30))*0.12
def shimmer():
    out = np.zeros(int(1.0*SR))
    for k, m in enumerate([84, 88, 91, 96]): add(out, glock(hz(m), 0.9, 0.12), k*0.03)
    return out

def kanak():
    """F: kids' song, 120 bpm locked to the video grid (every cut lands on a beat). Original tune, C F G C."""
    b = 0.5; m = np.zeros(N); dr = np.zeros(N); fx = np.zeros(N)
    H, NM, NB, A1, AR, SL, MO, A2, FI = 0, 3.5, 7.5, 15.5, 21.5, 29.5, 33.5, 39.5, 42.5
    CUTS = [1.0, 2.0, 2.5, NB, 9.5, 11.5, 13.0, A1, 16.5, 17.5, 18.5, 19.5, 20.5, AR, 23.0, 24.5, 25.5, 27.0, 28.5, SL, MO, 35.5, 37.5, A2, 40.5, 41.5, FI]
    chords = {0: (48, [60, 64, 67]), 1: (41, [57, 60, 65]), 2: (43, [55, 59, 62]), 3: (48, [60, 64, 67])}
    ch_at = lambda t: chords[int(round(t / 2.0 - 0.0001 + 0.0)) % 4 if False else int(t // 2.0) % 4]
    TUNE = [[72, None, 76, None, 79, 77, 76, None],
            [77, None, 81, None, 79, 77, 76, 74],
            [74, None, 79, None, 77, 76, 74, 72],
            [76, 74, 72, None, 72, None, None, None]]
    def tune(a, z, inst, g, oct_=0):
        for i, t in enumerate(np.arange(a, z - 0.01, b/2)):
            bar = int(t // 2.0) % 4; step = int(round((t % 2.0) / (b/2))) % 8
            n_ = TUNE[bar][step]
            if n_ is None: continue
            # hold length until next note
            d = b/2
            for k in range(step + 1, 8):
                if TUNE[bar][k] is None: d += b/2
                else: break
            add(m, inst(hz(n_ + oct_), min(d, 1.0) if inst is whistle else 0.6, g), t)
    def band(a, z, energy):
        for t in np.arange(a, z - 0.01, b/2):
            k = int(round(t / (b/2)))  # 8th index from 0
            root, ch = ch_at(t)
            beat = k % 2 == 0; bi = (k // 2) % 4
            if beat:
                add(m, tri(hz(root - 12 + (7 if bi in (1, 3) else 0)), 0.4, 0.4*energy, r=0.2), t)  # oom-pah bass
                if energy > 0.5:
                    if bi in (0, 2): add(dr, kick(), t, 0.9)
                    else: add(dr, clap(), t, 1.2); add(dr, snap(), t + 0.01, 0.6)
            if energy > 0.5: add(dr, tamb(), t, 1.0 if not beat else 0.6)
            if not beat:  # ukulele off-beat chop
                for j, n_ in enumerate(ch): add(m, uke_c(n_ - 12, 0.25), t + j*0.01, 0.18*energy)
            add(m, marimba(hz(ch[k % 3] + 12), 0.4, 0.10*energy), t)
    def fill(t0):  # 8th-note tom fill over one beat
        for k, f0 in enumerate([150, 130, 110, 90]): add(dr, tom(f0), t0 + k*0.125, 0.7)
    # --- sections ---
    band(H, NM, 0.9); tune(H + 2.0, NM, toy, 0.16, 12)
    tune(NM, A1, toy, 0.15, 0)                                    # name: soft toy piano, no drums
    for t in np.arange(NM, A1, 2.0):
        root, ch = ch_at(t)
        for n_ in ch: add(m, pad(hz(n_ - 12), 2.3, 0.06), t)
    # newborn: tender toy piano tune + pad + soft shaker, builds into a fill
    for t in np.arange(NB, A1, 2.0):
        root, ch = ch_at(t)
        for n_ in ch: add(m, pad(hz(n_ - 12), 2.3, 0.07), t)
        add(m, tri(hz(root - 12), 1.8, 0.3, r=0.9), t)
    for t in np.arange(NB, A1 - 0.01, b/2):
        k = int(round(t / (b/2))); root, ch = ch_at(t)
        add(m, marimba(hz([ch[0], ch[2], ch[1], ch[2]][k % 4] + 12), 0.5, 0.08), t)
        if k % 2: add(dr, shaker(), t, 0.7)
    tune(NB + 2.0, A1, toy, 0.14, 12)
    fill(NB - 0.5); fill(A1 - 0.5)
    band(A1, AR, 1.0); tune(A1, AR, whistle, 0.13, 0); fill(AR - 0.5)
    for t in np.arange(AR, SL - 0.01, b/2):                       # archive: gentle marimba + shaker
        root, ch = ch_at(t); k = int(round(t / (b/2)))
        add(m, marimba(hz([ch[0], ch[2], ch[1], ch[2]][k % 4] + 12), 0.5, 0.11), t)
        if k % 4 == 0: add(m, tri(hz(root - 12), 0.9, 0.3, r=0.5), t)
        add(dr, shaker(), t, 0.8)
    tune(AR + 2.0, SL, toy, 0.12, 0); fill(SL - 0.5)
    band(SL, MO, 1.0); tune(SL, MO, toy, 0.17, 12)
    band(MO, FI, 1.0); tune(MO, FI, whistle, 0.13, 0); tune(MO, FI, marimba, 0.12, 12); fill(FI - 0.5)
    for t in np.arange(FI, L - 2.0, 2.0):                            # outro
        root, ch = ch_at(t)
        for n_ in ch: add(m, pad(hz(n_ - 12), 2.4, 0.07), t)
        add(m, tri(hz(root - 12), 1.8, 0.3, r=0.9), t)
    tune(FI, L - 2.0, toy, 0.15, 0)
    for j, n_ in enumerate([48, 60, 64, 67, 72]): add(m, toy(hz(n_), 2.5, 0.14), L - 2.0 + j*0.04)
    add(m, glock(hz(84), 2.0, 0.12), L - 2.0)
    # --- sound effects on the grid ---
    for t in CUTS: add(dr, kick(), t, 0.5); add(fx, shimmer(), t, 0.35)
    add(fx, thud(), 0.18, 1.0); add(fx, boing(0.45, 220), 0.2, 0.35)
    for i in range(4): add(fx, pop(700 + i*90), 0.25 + i*0.0625, 0.55)
    for i in range(6): add(fx, pop(950 + i*70), 0.5 + i*0.0625, 0.5)
    add(fx, boing(0.7, 150), 1.0, 0.6); add(fx, sparkle(), 1.05, 0.6)
    for k in range(6): add(fx, pop(650 + (k % 2)*200), 2.0 + k*0.25, 0.22)   # letters bouncing on the beat
    add(fx, whoosh(0.3), 3.2, 0.5); add(fx, sparkle(1.0), NM, 0.35); add(fx, whoosh(0.8), A1 - 0.8, 0.5)
    add(fx, chaching(), SL, 0.8)
    for i in range(11): add(fx, pop(800 + i*40), SL + i*0.0625, 0.3)
    for i in range(3): add(fx, whoosh(0.25), SL + 0.7 + i*0.5 - 0.2, 0.35); add(fx, thud(), SL + 1.0 + i*0.5, 0.6)
    for k in range(16): add(fx, tick(), SL + 0.75 + k*0.0625, 0.5)
    add(fx, thud(), SL + 2.5, 0.9); add(fx, chaching(), SL + 2.5, 0.7)
    for t in (MO, MO + 2.0, MO + 4.0): add(fx, whoosh(0.25), t - 0.2, 0.35); add(fx, pop(700), t + 0.5, 0.3)
    add(fx, sparkle(1.0), FI + 1.5, 0.35); add(fx, sparkle(0.8), NB + 0.5, 0.25)
    return m + dr * 0.55 + fx * 0.6

import sys
ALL = {'ceria': ceria, 'sinematik': sinematik, 'lofi': lofi, 'kotakmuzik': kotak_muzik, 'chiptune': chiptune, 'kanak': kanak}
want = sys.argv[1:] or list(ALL)
sfx = build_sfx()
for name, fn in [(k, ALL[k]) for k in want]:
    mix = fn() + (0 if name == 'kanak' else sfx * 0.6)
    fade = int(1.4 * SR); mix[-fade:] *= np.linspace(1, 0, fade)
    mix = mix / np.abs(mix).max() * 0.9
    st = np.stack([mix, np.roll(mix, int(0.011 * SR))], 1)
    w.write(f'music_{name}.wav', SR, (st * 32767).astype(np.int16)); print(f'music_{name}.wav ok')

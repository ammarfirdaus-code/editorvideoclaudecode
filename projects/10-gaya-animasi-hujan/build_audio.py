# Procedural, royalty-free audio bed: lo-fi chords + soft drums + rain + a tick on every style switch.
# usage: python3 build_audio.py   -> audio.wav (55 s, 44.1 kHz stereo). Needs numpy only.
import wave, numpy as np
SR, L = 44100, 55.0
T0, D = 6.0, 4.1
N = int(L * SR)
rng = np.random.default_rng(7)
mix = np.zeros((N, 2))

def add(sig, t, pan=0.0, gain=1.0):
    i = int(t * SR); j = min(N, i + len(sig))
    if i >= N: return
    s = sig[: j - i] * gain
    mix[i:j, 0] += s * (1 - pan) / 1.0
    mix[i:j, 1] += s * (1 + pan) / 1.0

def lp(x, a):  # one-pole lowpass
    y = np.empty_like(x); acc = 0.0
    for k in range(len(x)): acc += a * (x[k] - acc); y[k] = acc
    return y

def hz(m): return 440 * 2 ** ((m - 69) / 12)

def keys(f, dur):
    t = np.arange(int(dur * SR)) / SR
    s = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 3) + 0.15 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t * 5)
    env = np.minimum(1, t / 0.01) * np.exp(-t * 1.1)
    return s * env * (1 + 0.003 * np.sin(2 * np.pi * 5 * t))

def kick():
    t = np.arange(int(0.4 * SR)) / SR; f = 45 + 90 * np.exp(-t * 28)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 8)

def hat():
    n = int(0.06 * SR); x = np.diff(rng.standard_normal(n + 1)); return x * np.exp(-np.arange(n) / SR * 70) * 0.2

def snare():
    n = int(0.25 * SR); t = np.arange(n) / SR
    return (rng.standard_normal(n) * 0.5 + np.sin(2 * np.pi * 190 * t)) * np.exp(-t * 18) * 0.35

bpm = 84; b = 60 / bpm
prog = [[62, 65, 69, 72], [58, 62, 65, 69], [60, 64, 67, 70], [57, 60, 64, 67]]  # Dm9-ish, Bb, C7, Am7
bars = int(L / (4 * b)) + 1
for bar in range(bars):
    t0 = bar * 4 * b
    for k, m in enumerate(prog[bar % 4]):
        add(keys(hz(m - 12), 4 * b), t0 + k * 0.025, pan=(k - 1.5) * 0.2, gain=0.09)
    add(keys(hz(prog[bar % 4][0] - 24), 4 * b) * 1.4, t0, gain=0.12)
    if t0 < 1.0: continue
    for beat in range(4):
        tb = t0 + beat * b
        if beat in (0, 2): add(kick(), tb, gain=0.55)
        if beat in (1, 3): add(snare(), tb, gain=0.45)
        for h in range(2): add(hat(), tb + h * b / 2 + (0.02 if h else 0), pan=0.3, gain=0.6)
# fade drums/music into the outro a little
# rain: filtered noise with slow swell
rain = rng.standard_normal(N)
rain = lp(rain, 0.35) - lp(rain, 0.02)
swell = 0.8 + 0.2 * np.sin(np.arange(N) / SR * 0.4)
mix[:, 0] += rain * swell * 0.11
mix[:, 1] += np.roll(rain, 2205) * swell * 0.11

def tick():
    t = np.arange(int(0.12 * SR)) / SR
    return (np.sin(2 * np.pi * 1800 * t) + 0.5 * np.sin(2 * np.pi * 2700 * t)) * np.exp(-t * 45)

def whoosh(d=0.45):
    n = int(d * SR); x = lp(rng.standard_normal(n), 0.25); env = np.sin(np.linspace(0, np.pi, n)) ** 2
    return x * env

for i in range(10):
    ts = T0 + i * D
    add(whoosh(), ts - 0.3, gain=0.5)
    add(tick(), ts, gain=0.25)
for ts in (T0 + 10 * D, T0 + 10 * D + 4.1):
    add(whoosh(0.6), ts - 0.2, gain=0.6); add(tick(), ts + 0.3, gain=0.25)

# fades + normalise
fade = np.ones(N); fi = int(0.6 * SR); fo = int(1.5 * SR)
fade[:fi] = np.linspace(0, 1, fi); fade[-fo:] = np.linspace(1, 0, fo)
mix *= fade[:, None]
mix /= np.max(np.abs(mix)) / 0.89
with wave.open('audio.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype('<i2').tobytes())
print('audio.wav', L, 's')

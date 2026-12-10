# Synthesised SFX bed for the reveal (no samples). python3 -I build_sfx.py
import numpy as np, wave, os
SR, DUR = 48000, 6.5
t = np.arange(int(SR * DUR)) / SR
mix = np.zeros((len(t), 2))
rng = np.random.default_rng(7)

def lp(x, a):  # one-pole low-pass
    y = np.empty_like(x); acc = 0.0
    for i, v in enumerate(x): acc += a * (v - acc); y[i] = acc
    return y

def place(sig, at, gain=1.0, pan=0.0):
    i = int(at * SR); n = min(len(sig), len(t) - i)
    mix[i:i + n, 0] += sig[:n] * gain * (1 - max(pan, 0))
    mix[i:i + n, 1] += sig[:n] * gain * (1 + min(pan, 0))

def whoosh(d, rise=0.7):
    n = int(d * SR); x = rng.standard_normal(n)
    env = np.sin(np.pi * np.clip(np.linspace(0, 1, n) / rise, 0, 1) / 2) * np.linspace(1, 0, n) ** 1.5
    sweep = np.linspace(0.02, 0.25, n)
    y = np.empty(n); acc = 0.0
    for i in range(n): acc += sweep[i] * (x[i] - acc); y[i] = acc
    return y * env / (np.abs(y).max() + 1e-9)

def impact():
    n = int(1.6 * SR); tt = np.arange(n) / SR
    f = 38 + 90 * np.exp(-tt * 22)
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 3.2)
    click = rng.standard_normal(n) * np.exp(-tt * 60) * 0.5
    return np.tanh((boom + lp(click, 0.3)) * 1.6)

def shimmer(d=1.2):
    n = int(d * SR); tt = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * f * tt + k) / (k + 1) for k, f in enumerate([2093, 2637, 3136, 4186]))
    return s * np.sin(np.pi * tt / d) ** 2 * np.exp(-tt * 1.5)

def riser(d):
    n = int(d * SR); tt = np.arange(n) / SR
    return lp(rng.standard_normal(n), 0.08) * (tt / d) ** 2

place(riser(0.85), 0.05, 0.25)
place(whoosh(0.6, 0.9), 0.3, 0.55)          # Q falling
place(impact(), 0.85, 0.9)                  # landing
place(whoosh(0.7, 0.2), 1.0, 0.45, -0.4)    # tail swoosh
place(whoosh(0.6, 0.15), 1.05, 0.35, 0.5)   # O / A slide
place(whoosh(0.6, 0.15), 1.25, 0.3, -0.5)   # V / B slide
place(shimmer(1.3), 2.1, 0.12)              # light sweep
place(whoosh(1.2, 0.3) * 0.6, 2.25, 0.25)   # tagline
# soft low pad to tail out
pad = (np.sin(2 * np.pi * 55 * t) + 0.5 * np.sin(2 * np.pi * 82.5 * t)) * np.clip((t - 0.9) / 0.5, 0, 1) * np.clip((DUR - t) / 1.5, 0, 1)
mix += (pad * 0.06)[:, None]
fade = np.clip((DUR - t) / 0.4, 0, 1)[:, None]
mix = mix * fade
mix = mix / np.abs(mix).max() * 0.89
os.makedirs('out', exist_ok=True)
with wave.open('out/sfx.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype('<i2').tobytes())
print('sfx ok')

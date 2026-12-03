import json, numpy as np, wave
d = json.load(open('timeline.json'))
SR = 48000
T = d['total'] + 0.5
N = int(T * SR)
t = np.arange(N) / SR
out = np.zeros((N, 2))
sc = {s['id']: s for s in d['scenes']}
S7 = sc['S7']['start']; S4 = sc['S4']['start']; S5 = sc['S5']['start']; S1 = sc['S1']['start']
rng = np.random.default_rng(3)

def env(a, b, fade=3.0):
    e = np.clip((t - a) / fade, 0, 1) * np.clip((b - t) / fade, 0, 1)
    return e

def note(f, start, dur, amp, decay=2.5, harm=(1, .5, .25, .12), pan=0.0):
    i0 = int(start * SR); n = int(dur * SR)
    if i0 >= N: return
    n = min(n, N - i0)
    tt = np.arange(n) / SR
    s = sum(h * np.sin(2 * np.pi * f * (k + 1) * tt) for k, h in enumerate(harm))
    s *= np.exp(-tt * decay) * np.clip(tt / 0.008, 0, 1) * amp
    out[i0:i0 + n, 0] += s * (1 - pan) * .7
    out[i0:i0 + n, 1] += s * (1 + pan) * .7

# --- dark drone (until S7) ---
dark = env(0, S7 + 2, 4)
lfo = 0.6 + 0.4 * np.sin(2 * np.pi * t / 9)
drone = (np.sin(2 * np.pi * 55 * t) * .5 + np.sin(2 * np.pi * 82.4 * t) * .25 + np.sin(2 * np.pi * 110.3 * t) * .12) * lfo
noise = rng.standard_normal(N)
# smoothed noise pad
k = 400; pad = np.convolve(noise, np.ones(k) / k, mode='same') * 3
intensity = 0.5 + 0.5 * np.clip((t - S4) / 20, 0, 1)
for c in range(2):
    out[:, c] += (drone * .16 + pad * .05) * dark * intensity

# --- ticking pulse 80bpm, faster in S4-S6 ---
beat = 60 / 80
x = 2.0
while x < S7:
    fast = S4 <= x < S7
    amp = .05 if not fast else .07
    i0 = int(x * SR); n = int(.03 * SR)
    if i0 + n < N:
        clk = rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 180) * amp
        out[i0:i0 + n, 0] += clk; out[i0:i0 + n, 1] += clk
    if fast:  # heartbeat thump
        if int(round(x / (beat / 2))) % 2 == 0:
            note(48, x, .5, .35, decay=9, harm=(1, .3))
    x += beat / 2 if fast else beat

# --- sparse dark piano (A minor) ---
seq = [220, 261.6, 329.6, 293.7, 220, 246.9, 196, 207.7]
x = 3.0; i = 0
while x < S7 - 2:
    f = seq[i % len(seq)]
    note(f, x, 4, .09, decay=1.2, pan=(-.3 if i % 2 else .3))
    if i % 4 == 0: note(f / 2, x, 5, .06, decay=.8)
    x += beat * 4; i += 1

# --- impact hits ---
hits = [sc['S0']['caps'][5]['t'], S4 + sc['S4']['caps'][3]['t'] + .8, S5 + sc['S5']['caps'][1]['t'], sc['S6']['start'] + sc['S6']['caps'][3]['t']]
for h in hits:
    note(41, h, 3, .7, decay=1.5, harm=(1, .6, .2))
    i0 = int(h * SR); n = int(1.2 * SR)
    if i0 + n < N:
        nn = rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 4) * .08
        out[i0:i0 + n, 0] += nn; out[i0:i0 + n, 1] += nn

# --- hopeful ending (S7): F - C - G - Am pad + arpeggio ---
chords = [[174.6, 220, 261.6], [130.8, 196, 261.6, 329.6], [196, 246.9, 293.7], [220, 261.6, 329.6]]
x = S7 - 0.5; ci = 0
while x < T - 1:
    ch = chords[ci % 4]
    for f in ch:
        note(f, x, 4.2, .05, decay=.35, harm=(1, .3, .1))
    for j, f in enumerate(ch + [ch[0] * 2]):
        note(f * 2, x + j * beat / 2, 2.5, .05, decay=1.8, pan=(.25 if j % 2 else -.25))
    x += beat * 4; ci += 1

# master fade + normalise
fade = np.clip(t / 1.5, 0, 1) * np.clip((T - .5 - t) / 3, 0, 1)
out *= fade[:, None]
out /= np.max(np.abs(out)) + 1e-9
out *= .8
with wave.open('audio/music.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((out * 32767).astype('<i2').tobytes())
print('ok', T)

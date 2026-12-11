# Sisip babak group ke dalam voqab-launch-v11.mp4 pada frame 915 (30.5 s, potongan putih -> "Dan").
# Audio: ulang 3 bar muzik sebelum titik sisip (bunyi diredam sikit) + klik/whoosh UI ikut gerakan.
import subprocess, sys, numpy as np, wave
SRC = sys.argv[1]; SEG = 'renders/babak-group.mp4'; OUT = 'renders/2026-12-11_voqab-launch-v11_dengan-group.mp4'
SR = 48000; FPS = 30; P_F = 915; L_F = 221
P = P_F / FPS; L = L_F / FPS
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', SRC, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True).stdout
a = np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
p, n = int(P * SR), int(round(L * SR))
loop = a[p - n:p].copy()
# redam ulangan: lowpass satu kutub + -4 dB supaya SFX asal tak menonjol
k = .25; y = np.zeros_like(loop); s = np.zeros(2)
for i in range(len(loop)): s += k * (loop[i] - s); y[i] = s
loop = (0.55 * y + 0.08 * loop) * 1.0
rng = np.random.default_rng(1)
def click(g=.35):
    m = int(SR * .06); t = np.arange(m) / SR
    c = (np.sin(2 * np.pi * 1800 * t) * .5 + rng.normal(0, 1, m) * .5) * np.exp(-t / .008) * g
    return np.stack([c, c], 1)
def whoosh(d=.6, g=.18):
    m = int(SR * d); t = np.arange(m) / SR; x = rng.normal(0, 1, m); out = np.zeros(m); s = 0
    kk = .02 + .2 * np.sin(np.pi * t / d) ** 2
    for i in range(m): s += kk[i] * (x[i] - s); out[i] = s
    out *= np.sin(np.pi * t / d) ** 2 * g * 3
    return np.stack([out, out], 1)
def add(sig, at):
    i = int(at * SR); j = min(len(loop), i + len(sig)); loop[i:j] += sig[:j - i]
add(whoosh(.7, .2), 0.0); add(click(.4), 1.44); add(click(.25), 1.52)
for t0 in (2.0, 2.85, 4.0, 5.55): add(whoosh(.8, .16), t0)
add(click(.45), 3.52); add(click(.25), 3.6)
add(whoosh(.5, .22), 6.85)
f = int(.015 * SR); ramp = np.linspace(0, 1, f)[:, None]
loop[:f] *= ramp; loop[-f:] *= ramp[::-1]
pre = a[:p].copy(); pre[-f:] *= ramp[::-1]
post = a[p:].copy(); post[:f] *= ramp
out = np.concatenate([pre, loop, post])
w = wave.open('renders/audio_cantum.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.clip(out, -1, 1) * 32767).astype('<i2').tobytes()); w.close()
fc = (f'[0:v]trim=end_frame={P_F},setpts=PTS-STARTPTS,format=yuv420p,setsar=1[a];'
      f'[1:v]setpts=PTS-STARTPTS,format=yuv420p,setsar=1[b];'
      f'[0:v]trim=start_frame={P_F},setpts=PTS-STARTPTS,format=yuv420p,setsar=1[c];[a][b][c]concat=n=3:v=1:a=0[v]')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', SRC, '-i', SEG, '-i', 'renders/audio_cantum.wav', '-filter_complex', fc,
  '-map', '[v]', '-map', '2:a', '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-r', '30', '-c:a', 'aac', '-b:a', '256k',
  '-shortest', '-movflags', '+faststart', OUT], check=True)
print(OUT)

# Sisip babak group ke dalam voqab-launch-v11.mp4 pada frame 915 (30.5 s, potongan putih -> "Dan").
# Audio: muzik asal bersambung (lompat 4 bar pada titik paling serupa, crossfade 80 ms) + bunyi klik kursor sahaja.
import subprocess, sys, numpy as np, wave
SRC = sys.argv[1]; SEG = 'renders/babak-group.mp4'; OUT = 'renders/2026-12-11_voqab-launch-v11_dengan-group.mp4'
SR = 48000; FPS = 30; P_F = 915; L_F = 236
P = P_F / FPS; L = L_F / FPS
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', SRC, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True).stdout
a = np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
p, n = int(P * SR), int(round(L * SR))
# Muzik bersambung: lompat balik tepat 4 bar (L) pada titik X dalam babak baru, di mana bunyi paling serupa.
# out(t) = A(t) untuk t < X, A(t - L) untuk t >= X  -> selepas babak, audio kembali selari dengan visual asal.
X = 33.35
xi = int(X * SR); cf = int(.08 * SR)
g = np.linspace(0, np.pi / 2, cf)[:, None]
head = a[:xi].copy(); tail = a[xi - n - cf:].copy()
mix = head[-cf:] * np.cos(g) + tail[:cf] * np.sin(g)
full = np.concatenate([head[:-cf], mix, tail[cf:]])
loop = full[p:p + n]          # bahagian audio di bawah babak baru (untuk letak klik)
rng = np.random.default_rng(1)
def click(g=.35):
    m = int(SR * .06); t = np.arange(m) / SR
    c = (np.sin(2 * np.pi * 1800 * t) * .5 + rng.normal(0, 1, m) * .5) * np.exp(-t / .008) * g
    return np.stack([c, c], 1)
def add(sig, at):
    i = int(at * SR); j = min(len(loop), i + len(sig)); loop[i:j] += sig[:j - i]
# klik sahaja (tiada bunyi slide/whoosh)
add(click(.4), 1.44); add(click(.25), 1.52)
add(click(.45), 3.52); add(click(.25), 3.6)
full[p:p + n] = loop
out = full
w = wave.open('renders/audio_cantum.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.clip(out, -1, 1) * 32767).astype('<i2').tobytes()); w.close()
fc = (f'[0:v]trim=end_frame={P_F},setpts=PTS-STARTPTS,format=yuv420p,setsar=1[a];'
      f'[1:v]setpts=PTS-STARTPTS,format=yuv420p,setsar=1[b];'
      f'[0:v]trim=start_frame={P_F},setpts=PTS-STARTPTS,format=yuv420p,setsar=1[c];[a][b][c]concat=n=3:v=1:a=0[v]')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', SRC, '-i', SEG, '-i', 'renders/audio_cantum.wav', '-filter_complex', fc,
  '-map', '[v]', '-map', '2:a', '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-r', '30', '-c:a', 'aac', '-b:a', '256k',
  '-af', 'apad', '-t', f'{(1314 + L_F) / FPS:.4f}', '-movflags', '+faststart', OUT], check=True)
print(OUT)

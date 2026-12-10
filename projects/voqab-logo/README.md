# VOQAB – Logo Reveal 20 s (1920x1080, 30 fps)

Huruf dipotong terus dari fail logo rasmi (`assets/logo-voqab-asal.jpg`) oleh `potong_logo.py`; tiada huruf dilukis semula.

| Saat | Babak |
|---|---|
| 0 – 2.6 | Partikel oren/putih berpusar masuk ke satu titik cahaya, garisan membelah skrin, kilat |
| 2.6 – 7.6 | Perkataan kinetik IMAGINE / PROMPT / CREATE / INSPIRE (satu huruf oren, gema huruf Q) |
| 7.6 – 9.5 | V & B, kemudian O & A terbang dari kedalaman, kamera gegar setiap hentakan |
| 9.55 | Q jatuh dari atas, hentakan, gelombang kejutan + letupan partikel, huruf lain terpelanting |
| 10.4 – 12 | Kilauan cahaya merentas logo, tagline CREATIVE A.i COMMUNITY terbuka dari tengah |
| 12 – 20 | Logo pegun, tolak masuk perlahan, debu terapung, glow Q berdenyut, pudar 19.2 s |

Bina semula:
```bash
python3 potong_logo.py      # potong huruf
python3 bina_audio.py       # bunyi sintetik -> renders/audio_raw.wav
ffmpeg -y -i renders/audio_raw.wav -af "volume=7.3dB,alimiter=limit=0.84:level=false,loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.1dB,alimiter=limit=0.84:level=false" -ar 48000 renders/audio.wav
node render.js              # -> renders/2026-12-10_VOQAB_Logo-Reveal.mp4  (--stills 1,9.6 untuk semak frame)
```
Pratonton dalam pelayar: `index.html?play` (perlu server http, contoh `npx serve`).

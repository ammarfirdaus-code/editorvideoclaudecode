# VOQAB – Logo Reveal 20 s (1920x1080, 30 fps)

Huruf dipotong terus dari fail logo rasmi (`assets/logo-voqab-asal.jpg`) oleh `potong_logo.py`; tiada huruf dilukis semula.

| Saat | Babak |
|---|---|
| 0 – 2.6 | Partikel oren/putih berpusar masuk ke satu titik cahaya, garisan membelah skrin, kilat |
| 2.6 – 6.6 | Perkataan kinetik IMAGINE / PROMPT / CREATE / INSPIRE (1 s setiap satu) |
| 6.6 – 12.6 | Komuniti: telefon dengan layout group FB VOQAB (gaya gelap), kaunter 0 → 20K, kad karya ahli terbang keluar, feed skrol, kamera selam ke dalam cover logo 3D |
| 12.6 – 14.5 | V & B, kemudian O & A terbang dari kedalaman, kamera gegar |
| 14.55 | Q jatuh, hentakan, gelombang kejutan + letupan partikel |
| 15.4 – 17 | Kilauan cahaya, tagline CREATIVE A.i COMMUNITY terbuka dari tengah |
| 17 – 20 | Logo pegun, tolak masuk perlahan, debu terapung, pudar 19.2 s |

Gambar komuniti (`assets/group/`) dipotong dari screenshot group Facebook VOQAB yang diberi. Nama ahli tidak dipaparkan (diganti "Admin" / "Ahli VOQAB").

Bina semula:
```bash
python3 potong_logo.py      # potong huruf
python3 bina_audio.py       # bunyi sintetik -> renders/audio_raw.wav
ffmpeg -y -i renders/audio_raw.wav -af "volume=7.3dB,alimiter=limit=0.84:level=false,loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.1dB,alimiter=limit=0.84:level=false" -ar 48000 renders/audio.wav
node render.js              # -> renders/2026-12-10_VOQAB_Logo-Reveal.mp4  (--stills 1,9.6 untuk semak frame)
```
Pratonton dalam pelayar: `index.html?play` (perlu server http, contoh `npx serve`).

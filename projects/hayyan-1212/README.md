# Baby Shopee 12.12 · Hayyan Thalhah (9:16, 24.6s)

Video kenangan setahun, struktur ikut rujukan template "A Year to Remember":

| Masa | Babak | Isi |
|---|---|---|
| 0–3.3s | Hook | Beg Shopee jatuh & melantun, huruf "BABY SHOPEE" melompat satu-satu, "12.12" elastik + percikan, gambar laju di belakang |
| 3.3–6.6s | Nama | "Hayyan" (skrip) + "THALHAH" (serif), 12 · 12 · 2025, gambar baru lahir kabur di belakang, light leak |
| 6.6–11s | Montaj warna | 6 gambar + klip berdiri (push-in, blur masuk) |
| 11–16.6s | ARCHIVED 2026 | 6 gambar hitam putih dalam bingkai bucu bulat |
| 16.6–19.9s | Montaj warna | Cameron (gambar + klip alpaka) |
| 19.9–24.6s | Penutup | Gambar keluarga, "SELAMAT HARI LAHIR / Hayyan Thalhah" |

Tiada gambar diulang. Gambar hampir serupa (p09/p10, p19/p20) hanya satu dipakai.

## Jana semula
Gambar dari folder Drive diletak di `assets/photos/pNN.jpg` (ikut susunan nama fail, EXIF diputar, max 1400px); frame klip di `assets/clip1|clip2/fNNN.jpg`. Folder ini tidak masuk git.

```bash
python3 build_music.py                         # music.wav (muzik + SFX prosedur, bebas royalti)
NODE_PATH=$(npm root -g) node render.js --stills 1,5,12   # semak frame
NODE_PATH=$(npm root -g) node render.js        # -> hayyan-thalhah-1212.mp4
```

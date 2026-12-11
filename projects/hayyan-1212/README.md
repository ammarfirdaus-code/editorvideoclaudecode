# Baby Shopee 12.12 · Hayyan Thalhah (9:16, 40s)

Video kenangan setahun, struktur ikut rujukan template "A Year to Remember":

| Masa | Babak | Isi |
|---|---|---|
| 0–3.5s | Hook | Beg Shopee jatuh & melantun, huruf "BABY SHOPEE" melompat, "12.12" elastik + percikan |
| 3.3–7.3s | Nama | "Hayyan" (skrip) + "THALHAH" (serif), 12 · 12 · 2025, gambar baru lahir di belakang |
| 7.3–13.6s | Montaj warna | 5 gambar + klip berdiri |
| 13.7–21.2s | ARCHIVED 2026 | 6 gambar hitam putih; bingkai bertukar bentuk supaya gambar landskap nampak penuh |
| 21.3–25.3s | Flash Sale Kenangan | Kad baucar gaya Shopee: 365 HARI, ∞ SENYUMAN, 1 HAYYAN |
| 25.3–31s | Momen Bersama | Gambar landskap bertindan / penuh atas latar kabur |
| 31–34.4s | Cameron | Klip alpaka + 2 gambar |
| 34.4–40s | Penutup | Gambar keluarga, ucapan + doa |

Setiap gambar dipakai sekali sahaja.

## Jana semula
Gambar dari folder Drive di `assets/photos/pNN.jpg` (ikut susunan nama fail, EXIF diputar, max 1400px); frame klip di `assets/clip1|clip2/fNNN.jpg`. Folder ini tidak masuk git.

```bash
python3 build_music.py                         # music_ceria.wav + music_sinematik.wav (prosedur, bebas royalti)
NODE_PATH=$(npm root -g) node render.js --stills 1,5,12   # semak frame
NODE_PATH=$(npm root -g) node render.js        # -> hayyan-thalhah-1212-<lagu>.mp4 (satu setiap lagu)
NODE_PATH=$(npm root -g) node render.js --remix  # tukar lagu sahaja, guna semula silent.mp4
```

## Lagu ikut beat
Semua potongan video berada atas grid 120 BPM (1 beat = 0.5s). Lagu `kanak` (marimba, toy piano, siulan, ukulele, tepukan) dibina atas grid yang sama dan meletakkan aksen pada setiap potongan:
`python3 build_music.py kanak && NODE_PATH=$(npm root -g) node render.js --remix`.
Lagu lain (`ceria`, `sinematik`, `lofi`, `kotakmuzik`, `chiptune`) dibuat untuk susunan masa sebelum ini.

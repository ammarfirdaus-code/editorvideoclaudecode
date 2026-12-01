---
name: iklan-produk-3d
description: Buat video iklan produk digital (ebook, kursus, SaaS) gaya motion 3D "SaaS launch" 30 saat dengan Three.js (dan Blender pilihan) — bilik kerja 3D, notifikasi pop, bar arahan taip, bar kemajuan, kad hasil, karusel produk 3D, meja pelbagai peranti, logo penutup, muzik asal disegerakkan. Guna bila Ammar minta iklan 3D macam rujukan motion (cth syabilmotion/Nimbra), iklan ebook ammarcreava.my, atau "buat video 3D jualan produk" — bukan untuk talking head atau poster.
---

# Iklan Produk 3D (Three.js + Blender)

Dibina daripada projek **Iklan Ebook Ammarcreava** (1 Dis 2026, 7 pusingan maklum balas Ammar).
Contoh siap: `My Drive/1. AMMARCREAVA CREATIVE/02_Projects/B_Produk_Sendiri/2026-11-30 Video Iklan Ebook 3D/` (`_ThreeJS.mp4` = versi akhir, dokumen `Analisis-Rujukan-dan-Storyboard.md`).

## Aliran kerja

1. **Analisis rujukan (jika ada video).** Ekstrak frem setiap 0.5 s (`ffmpeg -vf fps=2,scale=480:-1` + tile jadi helaian kenalan), catat setiap shot: masa, visual, gerakan kamera. Muzik: tempo (BPM), masa drop, di mana SFX jatuh. Tulis jadual dalam `Analisis-Rujukan-dan-Storyboard.md`.
2. **Storyboard ikut grid beat** (lalai 135 BPM, 1 beat = 0.444 s, 29.33 s). Struktur yang terbukti:

   | Masa | Shot | Isi |
   |---|---|---|
   | 0–4.4 | S1 bilik siang 3D | dolly kiri→kanan, tolak laju ke monitor penuh frem, **baru** 6 kad notifikasi pop (besar, 2 lajur, keluar melebihi tepi monitor) |
   | 4.4–8 | S2 laptop malam | zoom keluar dari skrin, pil logo pop → kembang jadi bar → taip |
   | 8–12 | S3 close-up taip | **bar sama saiz di skrin seperti S2** (pil skala 2×), kamera ikut caret, kursor klik butang hantar |
   | 12–15.5 | S4 teks kinetik | butang hantar morph jadi bar kemajuan, label Bab 1→2→3 menyala ikut isian |
   | 15.5–17.8 | S5 loader + kad | kad hasil pop dari 50% dengan lantunan; 3 kad mini pop dari 20% (eBack kuat) + gelang cahaya |
   | 17.8–21.3 | S6 karusel produk 3D | kamera **dekat** ke buku depan, putaran perlahan supaya tajuk cover terbaca; tajuk + pil harga |
   | 21.3–24 | S7 meja pelbagai peranti | lensa 50–52 mm, kamera dekat bergerak kanan→kiri supaya isi skrin terbaca |
   | 24–28 | S8 logo | syiling logo berpusing masuk, wordmark + sublogo + URL (blok teks **setentang tengah logo**, tepi kiri sebaris) |
   | 28–29.3 | S9 | pudar kelabu → hitam |

   Dapatkan kelulusan storyboard sebelum render penuh (ikut VGC Master Knowledge).
3. **Aset.** Cover sebenar dari PDF (`covers.mjs` + pdfjs), imej skrin (`screens.html`), PNG notifikasi (`notif.html` → `node notif.mjs`, deviceScaleFactor 2). Logo dalam petak ikon **mesti atas latar putih** (logo AF ada huruf putih — atas gradien ia pudar).
   **Logo rasmi Ammarcreava (Dis 2026):** `1. AMMARCREAVA CREATIVE/LOGO RASMI 2026-12/` — salin `PNG/Ammarcreava_Logo-Ikon_1024.png` jadi `af-logo.png` (notifikasi, skrin, pil, syiling). Wordmark penutup = bahagian teks `SVG/Ammarcreava_Logo-Mendatar.svg` (potong kumpulan `translate(1090,605.5)` hingga `<metadata>` → `wordmark_raw.svg`, `node wordmark_bbox.mjs` → `wordmark.svg` dipangkas), dilukis dengan `drawImage` — jangan taip semula nama dengan fon. `capture.mjs` perlu jenis MIME `.svg`. Selepas tukar logo, jana semula `node notif.mjs` dan `node shots.mjs`.
4. **Bina** dalam `scripts/` (salin ke folder kerja, `npm install`):
   - `film.html` — semua shot, frame-deterministik melalui `window.renderFrame(f)`. Ubah teks/warna/produk di sini.
   - `rooms.js` — bilik S1 & S7 dalam Three.js (versi tanpa Blender). `?mode=three`.
   - `scene.py` — bilik yang sama dalam Blender Cycles (pilihan, untuk rupa fotoreal).
   - `campath.py` → `cam.json` — laluan kamera S1/S7 dikongsi Blender & Three.js (PCHIP, cerun hujung dikekalkan supaya kamera tak berhenti). Koordinat Three.js: `V(x,y,z) = (x, z, -y)`.
   - `s1path.json` — kedudukan/saiz/masa kad notifikasi.
   - `timeline.json` + `music.py` — muzik asal numpy + SFX (taip, klik, whoosh, pop) disegerak dengan masa visual: `python music.py timeline.json music.wav`.
5. **Render.**
   - Three.js: `MODE=three node capture.mjs 0-879 framesT` (Chrome dipasang, playwright-core).
   - Blender: `powershell -File render_blender.ps1` → `bash plates_full.sh` (upscale 1080p sahaja) → `node capture.mjs 0-879 framesB`.
   - Render semula sebahagian: tangkap julat frem sahaja (`node capture.mjs 520-645,715-879 framesT`); frem terakhir ialah 0879.
   - Encode: `ffmpeg -framerate 30 -i framesT/%04d.jpg -i music.wav -c:v libx264 -crf 17 -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k -shortest out.mp4`
6. **Semak sebelum hantar.**
   - `python motion.py out.mp4` → `cut-like spikes: []` wajib kosong (tiada potongan keras). "Frozen runs" panjang = kamera berhenti → tambah drift.
   - Ambil frem pada setiap shot dan **baca teks**: notifikasi, tajuk cover, skrin laptop, teks logo mesti terbaca dan sejajar.
   - Nyatakan apa yang belum disemak (cth audio tak didengar).
7. **Hantar.** Simpan ke `02_Projects/<projek>/` dengan nama tetap `YYYY-MM-DD_<Nama>_ThreeJS.mp4` / `_Blender.mp4` (timpa, tiada v1/v2), salin skrip ke `sumber/`, kemas kini dokumen storyboard dengan bahagian semakan bertarikh.

## Peraturan gerakan (daripada maklum balas Ammar)

- **Kamera tak pernah berhenti dan tiada potongan keras.** Sambung setiap babak: zoom masuk skrin → keluar skrin lain, larut dengan teks selari, butang morph jadi elemen seterusnya, whip pan + blur. Easing hujung biar ada halaju (`0.65*eInOut + 0.35*linear`).
- **Zoom laju & dekat dahulu, baru elemen muncul** — penonton mesti nampak objek besar sebelum ia beranimasi.
- **Elemen kongsi (bar/pil) kekal saiz sama di skrin** merentas babak: kira jarak kamera supaya px-per-unit sepadan.
- **Taip laju**: ~0.085–0.1 s/huruf.
- **Pop mesti jelas**: skala dari 20–50% dengan overshoot kuat (`eBack` c1≈2.6), naik dari bawah, gelang cahaya/bayang.
- **Semua tulisan mesti terbaca**: besarkan kad melebihi bingkai peranti jika perlu, guna lensa panjang/kamera dekat untuk skrin dan cover.
- Lerai dissolve sekurang-kurangnya ±0.28 s bila kecerahan berubah besar (gelap → cerah) — kalau tidak motion.py kesan lonjakan.

## Perangkap yang pernah berlaku

- **minterpolate pada plat Blender → bayang berganda** (paralaks). Render setiap frem (`STEP=1`).
- **Blender keluar tanpa frem, tiada log**: jalankan dengan `*>` log penuh. Kod keluar `-1058471934` (0xC0E90002) = Windows Smart App Control/WDAC menyekat `blender.exe` — minta Ammar benarkan dalam Windows Security; teruskan dengan versi Three.js.
- `ffmpeg` di Windows tiada glob: guna senarai concat (laluan relatif kepada fail senarai).
- Skrip patch Python dengan petikan: tulis fail dengan Write tool, bukan heredoc bash.
- `music.py` perlukan 2 argumen.
- Fakta harga/bilangan bab mesti dari fail rujukan jualan; tiada janji pendapatan atau urgency palsu.

## Fail

`scripts/` — templat projek penuh: `film.html`, `rooms.js`, `scene.py`, `campath.py`, `s1path.json`, `timeline.json`, `music.py`, `capture.mjs`, `notif.html/.mjs`, `screens.html`, `covers.html/.mjs`, `shots.mjs`, `plates_full.sh`, `render_blender.ps1`, `motion.py`, `wordmark_bbox.mjs`, `package.json`.
Aset projek (cover PNG, `af-logo.png`, `screens/*.png`) tidak disertakan — jana semula untuk produk baharu.

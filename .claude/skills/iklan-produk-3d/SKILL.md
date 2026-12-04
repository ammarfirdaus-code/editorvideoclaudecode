---
name: iklan-produk-3d
description: Buat video iklan atau promo produk digital Ammarcreava (ebook, kursus, kelas AI, SaaS, app, template, servis) gaya motion graphic 3D "product launch" ~30 saat dengan Three.js. Isinya bilik kerja 3D, notifikasi pop, bar arahan taip, bar kemajuan, kad hasil, karusel produk 3D, meja pelbagai peranti, logo rasmi penutup dan muzik asal yang disegerakkan. Guna setiap kali Ammar minta "video iklan 3D", "video promo produk", "launch video", "motion 3D macam rujukan ni" (cth syabilmotion/Nimbra), "iklan ebook/kursus ammarcreava.my", "video jualan produk digital", "tiru gaya video SaaS ni", atau bagi video rujukan motion graphic untuk produk. Juga guna untuk ubah suai, render semula atau tukar teks/logo/produk dalam iklan 3D sedia ada. Bukan untuk talking head, poster statik atau video AI generatif (Seedance/Flow).
---

# Iklan Produk 3D (Three.js)

Dibina daripada projek **Iklan Ebook Ammarcreava** (30 Nov – 1 Dis 2026: 9 pusingan maklum balas Ammar, versi akhir dipuji "memang kemas").
Contoh siap: `My Drive/1. AMMARCREAVA CREATIVE/02_Projects/B_Produk_Sendiri/2026-11-30 Video Iklan Ebook 3D/`. `_ThreeJS.mp4` ialah versi akhir; `Analisis-Rujukan-dan-Storyboard.md` ialah contoh dokumen; `sumber/` mengandungi semua fail kerja.

**Lalai: Three.js sahaja.** Blender pilihan dan sedang disekat Windows (lihat Perangkap). Buat versi Blender hanya bila Ammar minta.

## Standard Ammar (wajib lulus sebelum hantar)

Setiap perkara di bawah datang daripada teguran sebenar. Semak semuanya pada frem sebenar, bukan andaian.

1. **Tiada potongan keras.** Setiap babak bersambung (zoom-through skrin, morph, larut selari, whip pan). Hasil `motion.py`, iaitu `cut-like spikes`, mesti `[]`.
2. **Kamera sentiasa bergerak.** Jangan berhenti pada hujung babak; gunakan easing yang masih berhalaju.
3. **Zoom dahulu, baru animasi.** Kamera tolak laju dan dekat sehingga objek penuh frem, baru elemen pop.
4. **Notifikasi/kad besar dan terbaca.** Boleh terkeluar dari bingkai peranti. Sediakan 2 lajur, PNG 2×, dan logo atas petak putih.
5. **Elemen kongsi kekal saiz sama di skrin** merentas babak (cth bar taip S2 → S3).
6. **Taip laju** (0.085–0.1 s/huruf). **Pop jelas**: skala dari 20–50%, lantunan kuat, gelang cahaya.
7. **Karusel dan skrin peranti dekat.** Tajuk cover dan isi skrin mesti boleh dibaca (lensa 50 mm, putaran perlahan).
8. **Teks ringkas dan tepat.** Jangan tambah frasa berlebihan (cth "Bahasa Melayu" dibuang). Fakta harga dan bab mesti dari fail jualan.
9. **Penutup kemas.** Blok teks setentang tengah logo dan tepi kiri sebaris. Guna **logo rasmi**, bukan logo ditaip dengan fon.
10. **Ikut arahan skop.** Bila Ammar kata "Three.js cukup", jangan buang masa pada versi lain.

## Jenama lalai Ammarcreava

- **Logo rasmi** di `1. AMMARCREAVA CREATIVE/LOGO RASMI 2026-12/` (lihat `PNG/Ammarcreava_PanduanLogo.png`).
  - Ikon: `PNG/Ammarcreava_Logo-Ikon_1024.png` → salin jadi `af-logo.png`.
  - Wordmark: bahagian teks `SVG/Ammarcreava_Logo-Mendatar.svg`. Potong kumpulan `translate(1090,605.5)` hingga `<metadata>` → `wordmark_raw.svg`. Jalankan `node wordmark_bbox.mjs` → `wordmark.svg` (dipangkas), kemudian lukis dengan `drawImage` di S8.
- **Warna:** #3B40F8 biru ungu, #923DE2 ungu tengah, #F742AE pink, #4A2A9A ungu gelap, #FFD6EC aksen. Dalam film: ungu #6049E8 → pink #C447B8, dakwat #1D1640.
- **Fon:** Poppins untuk UI/teks video. Jangan regang, putar atau tukar warna logo.
- Untuk klien atau jenama lain, minta logo dan warna mereka dahulu, kemudian ganti di tempat yang sama.

## Mula projek baru (produk lain)

1. Salin `scripts/` ke folder kerja (scratchpad), kemudian `npm install` (playwright-core; Chrome sudah dipasang).
2. Kumpul fakta produk daripada fail jualan/README: nama, harga, bilangan bab/modul, URL. Tiada janji pendapatan dan tiada urgency palsu.
3. Aset:
   - Cover sebenar dari PDF (`covers.html/.mjs` + pdfjs).
   - Skrin (`screens.html` → `node shots.mjs`).
   - Notifikasi (`notif.html` → `node notif.mjs`).
   - Logo (lihat Jenama).
4. Tukar teks dalam `film.html` (cari `fillText`): perkataan taip S2/S3, label Bab S4, kad S5, tajuk + harga S6, kapsyen S7, sublogo + URL S8.
5. Storyboard (jadual di bawah). Tulis `Analisis-Rujukan-dan-Storyboard.md` dan dapatkan kelulusan sebelum render penuh.
6. Muzik: `python music.py timeline.json music.wav` (masa SFX ikut `timeline.json`).
7. Render frem ujian dahulu (6 frem, satu setiap shot), kemudian jadikan helaian kenalan dan baca semua teks.
8. Render penuh di latar belakang, encode, `motion.py`, dan semak frem akhir.
9. Hantar ke Drive (lihat Hantar), dan kemas kini skill ini jika ada pelajaran baru.

## Aliran kerja

1. **Analisis rujukan (jika ada video).** Ekstrak frem setiap 0.5 s (`ffmpeg -vf fps=2,scale=480:-1`, tile jadi helaian kenalan). Catat setiap shot: masa, visual dan gerakan kamera. Untuk muzik, catat BPM, masa drop dan di mana SFX jatuh.
2. **Storyboard ikut grid beat** (lalai 135 BPM, 1 beat = 0.444 s, 29.33 s, 880 frem @30fps). Struktur yang terbukti:

   | Masa | Shot | Isi |
   |---|---|---|
   | 0–4.4 | S1 bilik siang 3D | Dolly kiri→kanan, tolak laju ke monitor penuh frem, **baru** 6 kad notifikasi pop (besar, 2 lajur, keluar melebihi tepi monitor) |
   | 4.4–8 | S2 laptop malam | Zoom keluar dari skrin; pil logo pop → kembang jadi bar → taip |
   | 8–12 | S3 close-up taip | **Bar sama saiz di skrin seperti S2** (pil skala 2×); kamera ikut caret; kursor klik butang hantar |
   | 12–15.5 | S4 teks kinetik | Butang hantar morph jadi bar kemajuan; label Bab 1→2→3 menyala ikut isian |
   | 15.5–17.8 | S5 loader + kad | Kad hasil pop dari 50% dengan lantunan; 3 kad mini pop dari 20% (eBack kuat) + gelang cahaya |
   | 17.8–21.3 | S6 karusel produk 3D | Kamera **dekat** ke buku depan, putaran perlahan supaya tajuk cover terbaca; tajuk + pil harga |
   | 21.3–24 | S7 meja pelbagai peranti | Lensa 50–52 mm; kamera dekat bergerak kanan→kiri supaya isi skrin terbaca |
   | 24–28 | S8 logo | Syiling logo berpusing masuk; wordmark rasmi + sublogo + URL (blok **setentang tengah logo**, tepi kiri sebaris) |
   | 28–29.3 | S9 | Pudar kelabu → hitam |

3. **Bina** dalam `scripts/`:
   - `film.html`: semua shot, frame-deterministik melalui `window.renderFrame(f)`.
   - `rooms.js`: bilik S1 & S7 dalam Three.js (`?mode=three`).
   - `campath.py` → `cam.json`: laluan kamera S1/S7 (PCHIP, cerun hujung dikekalkan). Koordinat Three.js: `V(x,y,z) = (x, z, -y)`.
   - `s1path.json`: kedudukan, saiz dan masa kad notifikasi.
   - `timeline.json` + `music.py`: muzik asal numpy + SFX (taip, klik, whoosh, pop).
   - `scene.py`, `render_blender.ps1`, `plates_full.sh`: laluan Blender (pilihan).
4. **Render.**
   - Ujian: `MODE=three node capture.mjs 75,170,300,500,760,800 chk`, kemudian `ffmpeg ... xstack` jadi satu helaian dan baca.
   - Penuh: `MODE=three node capture.mjs 0-879 framesT` mengambil **~24 minit** (~1.6 s/frem). Jalankan di latar belakang, dan beritahu Ammar anggaran masa serta kemajuan bila ditanya (semak `frame N` dalam log).
   - Sebahagian: `node capture.mjs 520-645,715-879 framesT` (frem terakhir 0879; padam frem lebihan).
   - Encode: `ffmpeg -framerate 30 -i framesT/%04d.jpg -i music.wav -c:v libx264 -crf 17 -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k -shortest out.mp4`
5. **Semak.**
   - `python motion.py out.mp4`: `cut-like spikes: []`. "Frozen runs" pada pegangan logo dan pudar akhir adalah normal; di tempat lain ia bermakna kamera berhenti.
   - Ambil frem setiap shot dan zoom (`crop`) pada teks kecil serta logo.
   - Nyatakan apa yang belum disemak (cth audio tidak didengar, versi Blender tidak dikemas kini).
6. **Hantar.**
   - Simpan ke `02_Projects/<projek>/` dengan nama tetap `YYYY-MM-DD_<Nama>_ThreeJS.mp4` (timpa, tiada v1/v2).
   - Salin skrip dan aset ke `sumber/`, kemudian tambah bahagian semakan bertarikh dalam dokumen storyboard.
   - Hantar fail kepada Ammar (SendUserFile).
   - Simpan sandaran versi lama dalam folder kerja sebelum menimpa (`film_v8.html`, `notif_v8/`).

## Peraturan gerakan

- Sambung setiap babak: zoom masuk skrin → keluar skrin lain, larut dengan teks selari, butang morph jadi elemen seterusnya, whip pan + blur. Easing hujung `0.65*eInOut + 0.35*linear`.
- Elemen kongsi: kira jarak kamera supaya px-per-unit sepadan.
- Lerai dissolve sekurang-kurangnya ±0.28 s bila kecerahan berubah besar (gelap → cerah), supaya motion.py tidak mengesan lonjakan.

## Perangkap yang pernah berlaku

- **Blender keluar tanpa frem dan tanpa log**: jalankan dengan `*>` log penuh. Kod keluar `-1058471934` (0xC0E90002) bermakna Windows Smart App Control/WDAC menyekat `blender.exe`. Ammar perlu benarkan dalam Windows Security sendiri; teruskan dengan Three.js.
- **minterpolate pada plat Blender menyebabkan bayang berganda**: render setiap frem (`STEP=1`).
- **SVG tidak dimuat dalam capture** kerana jenis MIME `.svg` tiada dalam pelayan `capture.mjs` (sudah ditambah, `image/svg+xml`).
- Logo bulat berlatar lutsinar sesuai untuk muka syiling (UV cap bulat). Untuk petak bersudut, letak atas latar putih.
- Gambar cover ebook membawa logo lama dalam PDF itu sendiri, jadi tidak boleh ditukar di sini. Maklumkan kepada Ammar.
- `ffmpeg` di Windows tiada glob: guna senarai concat. `tail -1` gagal dalam Git Bash; guna `tail -n 1`.
- Patch Python berpetikan: tulis fail dengan Write tool atau heredoc `'EOF'`, dan semak `count(old)==1` sebelum ganti.
- Carian fail di seluruh `My Drive` terlalu perlahan (>3 min); cari dalam `1. AMMARCREAVA CREATIVE` dahulu.

## Fail

`scripts/` ialah templat projek penuh: `film.html`, `rooms.js`, `scene.py`, `campath.py`, `s1path.json`, `timeline.json`, `music.py`, `capture.mjs`, `notif.html/.mjs`, `screens.html`, `covers.html/.mjs`, `shots.mjs`, `plates_full.sh`, `render_blender.ps1`, `motion.py`, `wordmark_bbox.mjs`, `package.json`.
Aset projek (cover PNG, `af-logo.png`, `wordmark.svg`, `screens/*.png`, `notif/*.png`) tidak disertakan. Salin dari `sumber/` projek contoh atau jana semula.

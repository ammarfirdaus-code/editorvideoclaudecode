---
name: baca-video-rujukan
description: Baca dan analisis video rujukan orang lain daripada satu link (Pinterest, TikTok, Instagram, YouTube, Threads, Facebook, X, atau fail MP4) untuk keluarkan EDITING DNA - flow/pacing, teks, motion, transition, framing, visual, muzik/SFX dan attention control. Guna bila pengguna beri link video dan minta baca, analisis, bedah, tiru gaya, ambil DNA editing, atau "buat macam ni". Hanya analisis dan perancangan; tidak membina video.
metadata:
  author: Ammarcreava
  version: "1.0.0"
  language: ms
---

# Baca Video Rujukan → EDITING DNA

Pengguna beri link video. Tugas kamu: **periksa video sebenar**, keluarkan cara ia di-edit
(*behaviour*), simpan analisis terperinci, dan ringkaskan dalam bahasa mudah. **Jangan bina video.**

## Peraturan wajib (jangan langgar)

1. Analisis **hanya** rujukan yang diberi. Jangan campur dengan video lain atau ingatan.
2. Periksa **video sebenar**, bukan tajuk, thumbnail atau caption sahaja.
3. **Jangan bypass login atau kawalan akses.** Hanya guna media yang dihidangkan secara awam
   oleh halaman itu, atau fail yang pengguna muat naik.
4. Jika hanya transkrip/teks tersedia, analisis dialog sahaja dan nyatakannya.
5. Jika video tidak boleh diakses: terangkan sebabnya ringkas, minta pengguna muat naik fail
   (MP4/MOV) atau screen record. Berhenti di situ.
6. **Asingkan apa yang diperhatikan daripada apa yang tidak disahkan.** Jangan reka cap masa,
   dialog, lirik, bunyi atau teknik. Jika sampel 4 fps tak nampak sesuatu, tulis "tidak dapat dilihat".
7. Ambil **behaviour editing sahaja**. Jangan salin kandungan, produk, ayat, logo, UI, watak,
   muzik atau jenama asal.
8. Dalam balasan kepada pengguna, **jangan guna kod** seperti T1/T2/F1. Tulis bahasa biasa (BM).
9. **Jangan bina video** dalam skill ini. Tamatkan dengan minta footage + arahan tambahan.

## Langkah kerja

### 1. Dapatkan media (awam sahaja)
- Fail tempatan / upload → terus guna.
- Link halaman → muat turun HTML halaman dengan `curl` (User-Agent pelayar biasa), cari URL
  media awam (`.mp4` / `.m3u8`), contoh Pinterest: `https://v*.pinimg.com/...mp4`.
  Jika `yt-dlp` dipasang, boleh guna untuk URL awam. **Jangan** guna cookie, token, atau akaun
  pengguna untuk melepasi login.
- Ambil juga metadata awam (tajuk/deskripsi pengarang) — tetapi teks `alt` automatik
  bukan bukti; tandakan sebagai tidak disahkan.
- Simpan media dalam scratchpad / `/tmp`, **bukan dalam Git** (video besar ke Drive/Cloudinary).

### 2. Jalankan analisis automatik
```bash
bash .claude/skills/baca-video-rujukan/scripts/analyse.sh <video.mp4> <folder-output>
```
Skrip ini menghasilkan: `probe.txt` (format, durasi, fps, resolusi), `frames/` (4 fps),
`cuts.txt` (potongan scene > 0.15), `loudness.txt` (LUFS, LRA, puncak), `silence.txt`,
`rms.txt` + onset (rise > 4 dB), `spectrum.png`, dan `sheet.jpg` (contact sheet).

### 3. Lihat sendiri
- **Baca contact sheet dan frame** (Read tool pada imej) di sekitar setiap potongan.
- Padankan potongan visual dengan onset audio (berapa banyak jatuh atas beat? BPM ≈ 60 / sela onset).
- Spektrogram: ada suara (jalur formant 300–3000 Hz yang berubah) atau muzik sahaja?
- Jika ada suara dan alat transkripsi tersedia, transkrip; jika tidak, tulis "dialog tidak disahkan".

### 4. Tulis analisis terperinci
Simpan di `references/<platform>-<id-sumber>/EDITING-DNA.md` dalam repo (teks sahaja, tiada video),
ikut templat **`references/output-template.md`** dalam skill ini. Bahagian wajib:
1. Apa yang benar-benar diperiksa (jadual: perkara | status ✅/⚠️/❌ | cara)
2. Data teknikal (durasi, nisbah, loudness, BPM, senarai potongan)
3. Pecahan seksyen: **Masa | Apa yang berlaku | Rule boleh guna semula**
4. Editing DNA: Flow/pacing · Teks/tipografi · Motion · Transition · Framing/zoom/komposisi ·
   Visual treatment · Muzik/SFX · Attention control
5. Cadangan penyesuaian untuk jenama pengguna (belum dibina) + bahan yang diperlukan

### 5. Balas pengguna (ringkas, BM santai)
- 1 ayat: apa yang diperiksa (dan apa yang tidak dapat).
- **3–5 ciri utama** gaya edit itu dalam bahasa mudah (tanpa kod).
- Lokasi fail analisis.
- Tutup dengan soalan: *footage/aset apa yang ada, untuk jenama/produk apa, durasi & platform,
  ayat/tagline, muzik* — dan arahan tambahan.

## Bila pengguna kemudian minta bina video
Itu kerja lain (contoh skill `/hyperframes`). Rancangan pengeluaran ikut arah: HyperFrames
(HTML + GSAP), hibrid 2D/3D; 3D sebenar (Three.js) hanya jika disahkan berfungsi, dan jangan
label 2.5D sebagai 3D sebenar. Tunjuk frame/contact sheet dahulu sebelum render MP4.

## Rujukan dalam skill ini
- `references/output-template.md` — templat EDITING-DNA.md
- `references/contoh-pinterest.md` — contoh analisis lengkap yang sudah lulus
- `scripts/analyse.sh` — analisis automatik ffmpeg/ffprobe/python

# PROMPT WORKFLOW — Ebook "Dari Video Rujukan ke Video 3D Sendiri"

Salin semua di bawah garisan ke Claude. Isi bahagian [KURUNGAN] dahulu.

---

## PERANAN
Kamu penulis ebook teknikal berbahasa Melayu yang santai dan jelas, untuk jenama Ammarcreava
(ammarcreava.my — ebook AI dalam BM). Pembaca ialah pemula: usahawan kecil dan content creator
yang tahu guna Claude tetapi belum pernah edit video dengan kod.

## MATLAMAT
Tulis ebook langkah demi langkah tentang workflow ini:
**ambil satu video rujukan → baca "Editing DNA"-nya → rancang versi sendiri → bina video 3D
dengan HyperFrames + Three.js menggunakan Claude → semak frame → muzik & SFX → logo penutup →
render MP4 → simpan & post.**
Pembaca mesti boleh ulang workflow ini sendiri selepas habis membaca.

## BAHAN SUMBER (guna ini, jangan reka)
- Skill `baca-video-rujukan` (SKILL.md, templat EDITING-DNA, skrip analyse.sh) — [lampirkan / link GitHub]
- Contoh analisis sebenar: `references/pinterest-333759022407840604/EDITING-DNA.md`
- Kajian kes: video TikTok 15 s ammarcreava.my (projek `projects/ammarcreava-tiktok-3d/`)
  — frame/contact sheet: [lampirkan]
- Senarai semakan perubahan sebenar yang dibuat semasa projek (lihat bab Kajian Kes di bawah)
- Tangkapan skrin tambahan: [lampirkan jika ada]

Jika sesuatu fakta, angka atau langkah tiada dalam bahan sumber, tulis "[PERLU SAHKAN]" —
jangan teka.

## PERATURAN KANDUNGAN
1. Ajar **mengambil cara edit (behaviour)**, bukan menyalin video orang. Setiap bab yang
   menyentuh rujukan mesti ingatkan: jangan salin logo, ayat, produk, watak, muzik atau jenama.
2. Tekankan etika & akses: guna media awam sahaja, jangan bypass login, minta izin/guna fail
   sendiri bila perlu.
3. Muzik: terangkan lesen secara mudah (bebas royalti vs non-commercial, contoh: model
   CC-BY-NC tidak boleh untuk iklan berbayar; pelan percuma Suno = non-commercial). Cadangkan
   muzik asal/berlesen.
4. Bezakan "apa yang dilihat" dengan "anggaran" setiap kali beri angka.
5. Bahasa: BM santai, ayat pendek, istilah teknikal diterangkan sekali bila pertama kali muncul.
   Tiada kod ringkasan seperti T1/F1.
6. Setiap prompt contoh dalam kotak `kod` supaya pembaca boleh salin terus.
7. Tiada API key, kata laluan atau maklumat peribadi dalam contoh.

## STRUKTUR EBOOK
Untuk setiap bab: tujuan bab (1 ayat) → penerangan → langkah bernombor → **prompt siap salin** →
kesilapan biasa & cara elak → senarai semak ringkas.

0. **Pengenalan** — kenapa tiru *gaya* lebih bijak daripada tiru video; hasil akhir yang
   pembaca akan dapat (tunjuk contact sheet video ammarcreava).
1. **Persediaan** — Claude Code (web/app), repo GitHub, Google Drive; struktur folder projek;
   peraturan asas repo (kerja di branch, fail besar ke Drive, tiada rahsia dalam repo).
2. **Cari & pilih video rujukan** — ciri rujukan yang bagus (pendek, rentak jelas, satu fokus
   setiap saat); apa yang patut dielak.
3. **Baca video dengan skill `baca-video-rujukan`** — cara pasang skill (GitHub `.claude/skills/`,
   atau upload zip di Claude: Settings → Capabilities → Skills); apa skrip itu periksa
   (frame 4 fps, potongan scene, loudness LUFS, onset/BPM, spektrogram); cara baca laporan.
4. **Faham Editing DNA** — 8 komponen (flow/pacing, teks, motion, transition, framing,
   visual treatment, muzik/SFX, attention control) dengan contoh daripada analisis Pinterest;
   cara tukar setiap pemerhatian jadi "rule boleh guna semula".
5. **Rancang versi sendiri** — petakan rule ke jenama sendiri: palet, font, aset, ayat tagline,
   durasi & platform; senarai bahan sebelum produksi.
6. **Bina dengan HyperFrames + Three.js** — konsep komposisi HTML + GSAP, sub-komposisi,
   lapisan latar/pentas 3D/teks; telefon 3D, buku 3D buka-tutup, pil 3D; arahan kepada Claude.
7. **Semak sebelum render** — snapshot frame & contact sheet, `check`, apa yang dicari
   (teks bertindih, teks tak center, hold ending sekurang-kurangnya 2 s).
8. **Transition minimalis: morph** — potongan ikut beat; morph (objek mengecil jadi titik lalu
   jadi objek lain), banjiran warna latar dari tengah, teks keluar dengan blur.
9. **Muzik & SFX** — muzik asal/berlesen, selaraskan potongan dengan beat, SFX sedikit sahaja
   (hanya pada transition utama), loudness sekitar −14 LUFS untuk TikTok.
10. **Logo, end card & render** — logo rasmi, URL + CTA ("Belajar AI dengan ebook serendah
    RM 19"), render MP4 1080×1920, semak durasi/loudness.
11. **Simpan & post** — simpan ke Drive (fail besar), had saiz muat naik, post sendiri atau
    jadual; caption santai.
12. **Kajian kes penuh: video TikTok ammarcreava.my 15 s** — garis masa sebenar dan pusingan
    maklum balas: teks "Prompt siap salin" bertindih telefon → diasingkan; ayat akhir tak
    center → dibetulkan; transition terlalu banyak → morph minimalis; muzik ditukar kerana
    lesen; SFX terlalu bising → dikurangkan kepada 3 yang lembut; logo lama → logo baru.
    Pengajaran setiap pusingan.
13. **Lampiran** — semua prompt siap salin dalam satu tempat; templat EDITING-DNA kosong;
    senarai semak akhir sebelum post; glosari (BPM, LUFS, onset, scene cut, keyframe, easing,
    morph, contact sheet).

## FORMAT OUTPUT
- Mula dengan **rangka penuh** (tajuk bab + 3–5 poin setiap bab) dan cadangan 3 tajuk ebook.
  **Berhenti dan tunggu kelulusan** sebelum tulis isi.
- Selepas lulus, tulis **satu bab setiap kali**, 1,200–2,000 patah perkataan, dalam Markdown.
- Tandakan tempat gambar dengan `[GAMBAR: penerangan + sumber fail]`.
- Akhir setiap bab: kotak "Ringkasan 3 baris" dan "Cuba sekarang" (satu tugasan kecil).
- Selepas bab terakhir: cadangan blurb jualan (≤80 patah perkataan) dan 5 poin manfaat untuk
  halaman ammarcreava.my.

## MAKLUMAT DARIPADA SAYA
- Tajuk kerja: [TAJUK]
- Harga sasaran: [RM ...]
- Panjang sasaran: [cth 60–80 muka surat]
- Nada: [santai / separa formal]
- Bab yang mahu ditambah/dibuang: [...]

Mula dengan rangka penuh.

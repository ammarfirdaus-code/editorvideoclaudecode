# Analisis frame demi frame: video rujukan → Tema D

Rujukan: video promo ebook "Motion Graphic with Claude" (dimuat turun dari Threads).
1280×720, 24fps, 28.16s, **muzik sahaja** (Whisper tidak mengesan suara). Tempo 80 BPM: satu ketukan 0.75s, satu bar 3s.
Tiada potongan keras: semua peralihan guna gerakan kamera, kabur gerakan (whip) atau kilat putih. Babak bertukar setiap 2 atau 4 ketukan.

## Babak rujukan

| Masa | Apa berlaku | Teknik | Versi Ammarcreava (Tema D) |
|---|---|---|---|
| 0.0–3.0 | Meja dilihat dari atas, kamera berpusing. Ebook terbuka, bekas pensel, kulit buku, kad "For beginners", kursor oren 3D | Kamera 3D melayang, objek terapung dalam Z, zarah putih | Meja ungu muda, ebook *Panduan Claude* terbuka, kad "Untuk pemula", "Salin prompt", "Bahasa Melayu" |
| 3.0–6.0 | Kad "Learn Prompt · Copy and paste, no coding" muncul, kursor besar menolak ke kamera | Close-up, latar kabur (depth of field) | Kad "Belajar Prompt · Salin & tampal, tanpa coding" |
| 6.0–9.0 | Bilik: tingkap terang, meja, kerusi. Zum masuk ke butang "Learn" 3D, kursor klik, butang bertukar oren pekat dan teks bercahaya | Zum + kabur, butang berlapis tebal, klik pada ketukan | Butang "Belajar" putih → ungu bercahaya, klik pada 7.88s. Teks kecil kiri: 28 ebook, dari RM15 |
| 9.0–12.0 | Penanda kuning menyerlahkan teks dalam halaman | Makro condong, jalur serlahan dari kiri ke kanan | Halaman "Sediakan projek", serlah "Tulis prompt pertama anda" |
| 12.0–15.0 | Buku terbuka dari atas (halaman Storyboard + kulit), nota "24 chapters step by step", garis oren melintas | Pandangan atas, garis dilukis, zum keluar | Halaman Storyboard + kulit *Combo Siri AI BM*, nota "28 ebook langkah demi langkah", sapuan pink-ungu |
| 15.0–16.5 | Nota melekit terbang, bola oren berkilat, garisan radial, kilat putih | Partikel 3D, ke garisan laju | Nota "Prompt siap", "Tanpa coding", "Idea konten", bola ungu/pink |
| 16.5–19.5 | Langit dan awan, nama "MrKokom" besar, buku berpusing di depan, "873K subscribers". Panel bawah: "One ebook Teaches Full Production" + kad bab bertindan + 3 poin | Tipografi besar + objek di hadapan teks, panel naik | "Ammarcreava", kiraan 160+ dilatih · 13+ institusi. Panel: "28 ebook. Ajar AI dari asas." + Claude / ChatGPT & Gemini / Canva & Nano Banana + 3 poin |
| 19.5–21.0 | Cincin oren, folder "motion-graphic" meluncur, fail .pdf/.epub keluar | Bentuk berputar, teks garis luar di belakang | Cincin ungu, folder "prompt-siap", .pdf, perkataan "Claude" bergaris luar |
| 21.0–22.5 | UI laman: bar sisi, "Go beyond templates." + baris kulit + cip | Mock UI, teks muncul, cip bertingkat | Bar sisi Ammarcreava (Ebook, Video AI, Coaching), "Lebih dari template." + 5 kulit + cip |
| 22.5–25.5 | Tipografi kinetik: "start!!!!" (oren → halftone → putih), "Creating", "Real" gergasi meluncur, "videos" mengecil | Tukar latar setiap separuh ketukan, kabur gerakan | "mula!!!!" (ungu → pink halftone → putih), "Hasilkan", "kerja" gergasi, "sebenar." |
| 25.5–28.2 | Penutup: bilik, tajuk 3D "Motion Graphic with Claude" huruf demi huruf, buku berdiri dengan konfeti, butang "Get it now" + kursor | Teks tersemperit (extrude), garis bawah dilukis, konfeti | "Belajar AI dalam Bahasa Kita", buku *Combo Siri AI BM*, "Dapatkan sekarang", ammarcreava.my |

## Gaya visual yang dikekalkan
- Palet satu warna hangat + krim (rujukan: oren/peach). Tema D tukar ke **ungu/lilac + pink** ikut kulit ebook Ammarcreava.
- Bintik halftone di tepi bingkai, vignet lembut, zarah putih terapung sepanjang video.
- Kursor 3D tebal sebagai "watak" yang berulang.
- Teks kecil di bawah tengah pada babak awal (kredit/tagline).
- Semua perubahan besar jatuh pada ketukan muzik.

## Beza dengan rujukan
- Rujukan dirender dalam 3D sebenar (Blender/three.js). Tema D guna HTML + CSS 3D + GSAP, jadi kedalamannya lebih rata tetapi boleh diedit sebagai teks.
- Muzik dijana secara prosedur (`build_music.py`, `theme_d`), 80 BPM sama dengan rujukan, termasuk bunyi whoosh, hentakan dan klik pada setiap peralihan.

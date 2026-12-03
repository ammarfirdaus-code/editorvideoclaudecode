# Template: Lakonan Semula 3D (dokumentari isu semasa)

Video dokumentari 9:16 gaya "lakonan semula 3D": watak manusia realistik, rakaman ala CCTV,
peta low-poly Semenanjung, dewan peperiksaan penuh calon, kad info dan chat "TULAR!".
Contoh siap: SPM 2026 bocor (`contoh-spm-2026/index.html`, projek `projects/2026-12-03-spm-2026-bocor`).

Video contoh: https://res.cloudinary.com/plymsrqe/video/upload/v1796270750/spm-bocor/dokumentari-spm-2026-bocor-lakonan-semula-3d.mp4

## Aliran kerja (6 langkah)

1. **Research + skrip.** Kronologi bertarikh, setiap fakta ada sumber. Tulis `SKRIP.md` ikut format
   `S0 TAJUK` + perenggan VO, S0 hingga S7 (hook, 6 bab, penutup). Suspek: "disyaki, belum didakwa".
2. **Suara (Google AI Studio TTS).** Satu klip setiap babak, simpan `vo/s0.wav` ... `vo/s7.wav`.
   Suara yang dipakai: **Riko** (Storyteller, deep), gaya **Narration**. Cara bawa fail keluar dari
   pelayar: lihat bahagian "Pindah audio" di bawah.
3. **Setup folder kerja.** `bash scripts/setup-lakonan-3d.sh /path/kerja` (muat turun watak, warnakan
   uniform, pasang three.js + Playwright). Salin `SKRIP.md` dan `vo/` ke situ.
4. **Garis masa.** `python3 timeline.py` -> `timeline.json` + `timeline.js` (masa babak, kapsyen ikut
   jeda suara). Bab ada kad 2.2 s di awal.
5. **Bina babak** dalam `index.html` (fungsi `S.S0` ... `S.S7`). Semak still dulu:
   `python3 -m http.server 8766 &` kemudian `node stills.mjs 5 40 120` (output `stills/t*.jpg`).
6. **Render + audio + semak.**
   - `node render.mjs S4 S1 S3 S7 &` dan `node render.mjs S6 S0 S5 S2 &` (2 pekerja, setiap babak satu MP4).
   - Gabung: concat `scenes/S0..S7.mp4` dengan `-c copy`, campur `vo_sfx.wav` + `music.wav`
     (`python3 music.py` untuk muzik sintetik, atau ElevenLabs bila ada kredit; jangan Suno).
   - `python3 check_smooth.py video.mp4 timeline.json` - pastikan tiada frame rata dan beku yang tak sengaja.

Masa render: lebih kurang 45 minit untuk 3:49 di mesin 2 CPU (dewan paling berat, ~1 s/frame).

## Perpustakaan babak (dalam contoh)

| Babak | Fungsi | Guna untuk |
|---|---|---|
| Peta | `buildMap`, `mapUpdate`, `LL(lon,lat)` | Lokasi kejadian, pin, denyut merah "seluruh Malaysia" |
| Bilik kebal + CCTV | `buildVault`, `vaultActors`, `cctv()` | Lakonan semula, REC, jam, tag "LAKONAN SEMULA" |
| Dewan peperiksaan | `buildHall`, `instStudents` | Ratusan calon (dibakar + instanced, 3 variasi pose) |
| Bilik + telefon | `buildRoom`, kad `#phone` | Chat tular, notifikasi |
| Balai polis | `buildPolice` | Tangkapan, lampu kereta polis berkelip, siluet tanpa muka |
| Meja + kertas | `buildDesk`, `paperTex(code=true)` | Kod keselamatan, imbasan laser |

Pose siap (`P`): `sitWrite`, `sitWorry`, `stand`, `phone`, `crouch`. Gerakan: `walkPose(jarak)`
(langkah ikut jarak, kaki tak meluncur), `walkBob`, `idlePose(t, seed)` (bernafas, toleh), `mix(a,b,x)`.
Paksi tulang Rocketbox (Bip02): paha Z+ = ke depan, betis Z- = bengkok lutut, lengan kiri Y+ / kanan Y- = turun,
lengan Z- = ke depan, `Spine1`/`Head` Z+ = tunduk.

## Peraturan supaya video smooth

- Kamera sentiasa bergerak (drift global dalam `renderAt`, `DRIFT` kecil untuk syot dekat). CCTV sahaja statik.
- Watak tak pernah kaku: guna `idlePose` bila berdiri, `walkPose(jarak)` bila bergerak, pusing guna `angLerp`.
- Cut dalam babak: daftar dalam `cutsFor()` supaya dapat whip-pan kabur. Tiada fade hitam antara bab.
- Jangan letak kamera dekat lampu siling dewan (y > 6.8): kamera menembusi lampu dan frame jadi kosong.
- Animasi guna `ease` linear di awal babak, bukan `eio`, supaya tiada babak beku 1-2 s.
- Semak fakta dalam kad (contoh: hari dalam kalendar - 1 Jan 2027 hari Jumaat).

## Pindah audio dari Google AI Studio ke workspace

Muat turun AI Studio pergi ke PC, jadi audio dihantar terus dari halaman ke Cloudinary:
1. `Cloudinary sign-upload` (public_id `projek/s0` ...).
2. Dalam tab AI Studio (Claude in Chrome), ambil `audio.src` (data URL WAV) yang terpanjang, `fetch` jadi blob,
   POST ke `https://api.cloudinary.com/v1_1/<cloud>/video/upload` dengan semua `upload_params` + `api_key` + `signature`.
3. Tunggu sehingga panjang data URL stabil sebelum upload (penjanaan masih mengalir), dan muat turun
   guna URL berversi untuk elak cache.

## Kredit & had

- Watak 3D: Microsoft Rocketbox (lesen MIT) - letak kredit di kad akhir.
- Peta: Natural Earth via datasets/geo-countries (ODC-PDDL).
- Watak tiada animasi tangkap gerak; gerakan ialah prosedural.
- Video besar disimpan di Cloudinary/Drive, bukan Git.

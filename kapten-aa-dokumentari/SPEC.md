# SPEC: Peta Terakhir

```text
GOAL:    Penonton tahu siapa Kapten AA, apa yang berlaku di Oman, dan berasa hormat, bukan sensasi.
OUTPUT:  HyperFrames, 1920 x 1080, 30 fps
TIME:    62 s x 30 = 1860 bingkai; tiada muzik dipasang (tiada sumber muzik), jadi tiada grid rentak
LOOK:    Dua dunia. (1) Peta: imej satelit Esri penuh bingkai, tolakan perlahan 1.00 -> 1.06.
         Teks di atas papak legap #14211D (dakwat hijau gelap), tiada lutsinar, tiada bayang.
         (2) Pasir: medan rata #E9DFC8, dakwat #14211D.
         Aksen #D9822B (jingga senja) hanya pada: pin peta, garis laluan, "6.58 PETANG", "AL-FATIHAH".
         Paparan: League Gothic huruf besar, 150-330 px, jarak huruf 0.01em.
         Badan: Inter 700, 40-46 px. Nota sumber: Inter 400, 28 px.
         Tiada bijian, tiada vignet, tiada cahaya.
OBJECTS: Bumi dari angkasa; peta satelit Kajang, Artik (Svalbard), Oman; pin = bulatan jingga 28 px
         dengan gelang dakwat 6 px; laluan Nizwa -> Muscat = garis jingga 6 px yang dilukis.
MOTION:  Masuk: power4.out / expo.out 0.4-0.6 s. Kamera dan banjir warna: power2.inOut.
         Keluar: power3.in 0.2 s. Perkataan: kabur 6 px -> 0, 0.13 s, jarak 0.07 s. Huruf nama: 0.05 s.
         Tajuk yang sudah mendarat tidak bergerak.
SHOTS:   0-9      Glob Malaysia -> Muscat (video bakar). Baca: MUSCAT, OMAN; tarikh dan masa; satu ayat.
         8.5-15   Banjir pasir dari bawah. Baca: AKHMAL ASYRAF; Kapten AA; pengacara RareTV.
         14.5-24  Sapuan dari kanan ke peta Kajang. Baca: RARETV, RPWP, hampir 2 juta tontonan sebulan.
         24-33    Potong celup ke Artik. Baca: KEMBARA ARTIK, Norway dan Svalbard, 20 hari, 13 episod.
         32.6-48  Sapuan dari kiri ke Oman. Pin Nizwa, laluan dilukis ke Muscat, 1.20 pagi, 6.58 petang.
         47.5-62  Banjir pasir. Petikan Saiful Nang, kemudian AL-FATIHAH, nama, tarikh, sumber.
BANNED:  kekosongan gelap dengan unsur kecil terapung; cahaya, zarah; kecerunan ungu/biru; kad kaca;
         serif di atas kertas krim; semua di tengah; semua pudar dan gelongsor naik; tajuk yang hanyut;
         label penjuru hiasan; tiga kad sebaris; logo di penjuru.
         Untuk filem ini juga: muzik dramatik atau kesan bunyi pada berita kematian; foto arwah tanpa
         izin keluarga; butiran perubatan dari satu sumber sahaja (henti jantung, CPR); nama isteri;
         sebarang dakwaan umur, kerjaya atau "juruterbang" yang tiada dalam sumber.
QA:      1.0 s glob kelihatan, bukan hitam; 6 s teks Muscat terbaca di atas papak; 11 s nama memenuhi
         >=70% lebar; 19 s pin di Kajang; 28 s pin di Svalbard; 40 s pin Nizwa + laluan separuh;
         46 s "6.58 PETANG" jingga; 51 s petikan; 59 s kad akhir lengkap dengan sumber.
```

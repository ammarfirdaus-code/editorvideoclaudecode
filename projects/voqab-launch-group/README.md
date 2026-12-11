# VOQAB launch v11 + babak halaman group (1080x1080, 51.2 s)

Babak baru 7.37 s (221 frame) disisip ke dalam `voqab-launch-v11.mp4` pada frame 915 (0:30.5),
selepas "1,000+ Ahli group" dan sebelum "Dan semua yang…". Gaya ikut video asal: latar putih bergrid,
Inter + Montserrat, label bawah Outfit, kursor klik.

| Saat dalam babak | Gerakan |
|---|---|
| 0 – 1.7 | Kad group VOQAB muncul (cover logo 3D, Joined / Invite, chip). Kursor klik Invite → "Dijemput ✓". Label "Group VOQAB" |
| 2.0 – 3.8 | Skrol ke post admin (poster skater + prompt Canva). Kursor tekan Suka 11 → 12. Label "Karya ahli" |
| 4.0 – 6.6 | Skrol ke post hijab (3 gambar) dan post ninja |
| 6.8 – 7.37 | Zum + kabur, pudar ke gelap, potong ke "Dan" |

Gambar dari screenshot group Facebook VOQAB. Nama ahli tidak dipaparkan ("Admin VOQAB" / "Ahli VOQAB").

Bina semula:
```bash
node render.js                       # -> renders/babak-group.mp4   (--stills 1,3.5 untuk semak)
python3 cantum.py <voqab-launch-v11.mp4>   # -> renders/2026-12-11_voqab-launch-v11_dengan-group.mp4
```
Audio: 3 bar muzik sebelum titik sisip diulang (diredam lowpass) + bunyi klik kursor sahaja (tiada bunyi slide); selebihnya audio asal.

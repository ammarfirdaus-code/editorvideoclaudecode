# 10 Claude Animation Styles: tema ungu putih

Reel 9:16 (1080×1920, 30fps, 55s). Satu babak hujan (gadis berpayung) dilukis dalam 10 gaya animasi. Format dan rentak ikut reel rujukan "Ek hi scene, 10 alag animation styles". Tema ditukar kepada ungu dan putih, dan pengendali ditukar kepada @ammarcreava.

| Masa | Babak |
|---|---|
| 0–6s | Hook: tajuk masuk, pratonton kad ("Wait for #8", "Same rain scene") |
| 6–47s | 10 gaya, 4.1s setiap satu: senarai kiri ditaip, kad kanan bertukar, pil kapsyen, titik kemajuan. "MY TOP 3" muncul pada #8 |
| 47–55s | Kolaj 10 thumbnail, "Want all 10 prompts?", kemudian "Comment “Rain”" dan "Sent straight to your DM" |

Gaya: 8-Bit Quest, Chalk Doodle, Golden Neon, Retro Console, Pop Comic, Flat Poster, Line Diagram, Cinematic 3D, Toy Bricks, Soft 3D. Semua dilukis dengan canvas dalam `scenes.js` (tiada aset luar). Payung ungu dalam setiap gaya.

## Jana semula
```bash
python3 build_audio.py          # audio.wav: lo-fi + hujan + tick setiap tukar gaya (numpy sahaja)
node render.js                  # -> 10-claude-animation-styles-ungu.mp4
node render.js --stills 8,37,50 # semak frame pantas
node render.js --lang ms        # versi BM -> 10-gaya-animasi-claude-ungu-ms.mp4
```
Buka `index.html` (atau `index.html?lang=ms`) dalam pelayar untuk pratonton langsung.

## Versi BM (`--lang ms`)
Semua teks dalam Bahasa Melayu ("10 Claude✳ Gaya animasi (Untuk Viral)", nama gaya, kapsyen dan label dalam babak). CTA penutup: "Nak belajar buat video macam ni?", kemudian "Komen “HUJAN”", "Ebook PERCUMA terus ke DM" dan butang **ammarcreava.my**, bersama kulit ebook *Panduan Claude Pemula* (`assets/panduan-claude-pemula.jpg`) dengan pelekat "EBOOK PERCUMA". Teks BM ada dalam `window.I18N.ms` dalam `index.html`.

Tukar teks: tajuk dan CTA dalam `index.html`, nama gaya dan kapsyen pil dalam `STYLES` di hujung `scenes.js`. Masa ditetapkan oleh `T0`, `D` dan `DURATION` dalam `index.html` dan `build_audio.py`.

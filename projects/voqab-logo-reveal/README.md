# VOQAB logo reveal

Animasi logo VOQAB (Creative A.i Community), 1920x1080, 6.5 s, gaya logo reveal After Effects.

1. `python3 -I extract.py`: potong logo (`assets/voqab-logo.jpg`) jadi PNG lutsinar per huruf + `layout.json`.
2. `python3 -I build_sfx.py`: jana bunyi (whoosh, impact, shimmer) ke `out/sfx.wav`.
3. `node render.js`: render ke `out/voqab-logo-reveal-1920x1080.mp4` (`--stills 1,2.5,6` untuk gambar pegun).

Turutan: Q jatuh dan mendarat (squash + gelang), ekor Q disapu masuk, O/Λ kemudian V/B meluncur keluar dari belakang Q, kilauan oren melintas, tagline masuk dari tengah, push-in perlahan.

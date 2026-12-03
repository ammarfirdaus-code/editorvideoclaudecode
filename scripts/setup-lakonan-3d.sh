#!/usr/bin/env bash
# Sediakan folder kerja untuk template Lakonan Semula 3D.
# Guna: bash scripts/setup-lakonan-3d.sh /path/folder-kerja
# Muat turun watak Microsoft Rocketbox (MIT) dari GitHub, tukar tekstur TGA ke PNG,
# warnakan semula pelajar jadi uniform sekolah, pasang three.js dan Playwright.
set -euo pipefail
REPO="$(cd "$(dirname "$0")/.." && pwd)"
T="$REPO/templates/lakonan-semula-3d"
W="${1:?beri folder kerja}"
mkdir -p "$W/assets" && cd "$W"

cp "$T"/engine/* "$W"/
cp "$T"/data/pen.json "$W"/
[ -f index.html ] || cp "$T"/contoh-spm-2026/index.html "$W"/index.html

if [ ! -d rb ]; then
  git clone --depth 1 --filter=blob:none --sparse https://github.com/microsoft/Microsoft-Rocketbox.git rb
  git -C rb sparse-checkout set --no-cone \
    'Assets/Avatars/Children/Male_Child_01/' 'Assets/Avatars/Adults/Male_Adult_01/' 'Assets/Avatars/Adults/Male_Adult_05/'
fi
for d in Children/Male_Child_01 Adults/Male_Adult_01 Adults/Male_Adult_05; do
  n=$(basename "$d"); mkdir -p "assets/$n"
  cp "rb/Assets/Avatars/$d/Export/$n.fbx" "assets/$n/"
  for t in rb/Assets/Avatars/$d/Textures/*color.tga; do
    ffmpeg -y -loglevel error -i "$t" "assets/$n/$(basename "$t" .tga).png"
  done
done
python3 recolor_uniform.py assets/Male_Child_01

[ -f package.json ] || npm init -y >/dev/null
npm i three@0.170.0 playwright >/dev/null
npx playwright install chromium >/dev/null
echo "Siap. Seterusnya: letak vo/s0.wav..s7.wav + SKRIP.md, jalankan python3 timeline.py, kemudian lihat README template."

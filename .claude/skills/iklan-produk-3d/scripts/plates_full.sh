#!/bin/bash
# plat Blender dirender setiap frem: hanya upscale ke 1080p (tiada interpolasi)
set -e
cd "$(dirname "$0")"
for shot in 1 7; do
  rm -rf plates/s${shot}f; mkdir -p plates/s${shot}f
  ffmpeg -v error -y -start_number 1 -i plates/s$shot/%04d.png -vf "scale=1920:1080:flags=lanczos,unsharp=5:5:0.6" -start_number 1 plates/s${shot}f/%04d.png
  echo "shot $shot: $(ls plates/s${shot}f | wc -l)"
done

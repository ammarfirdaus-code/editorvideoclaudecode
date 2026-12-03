#!/usr/bin/env bash
# Analisis automatik video rujukan: probe, frame 4 fps, potongan, loudness, RMS/onset, spektrogram, contact sheet.
# Guna: bash analyse.sh <video> <folder-output> [fps=4]
set -euo pipefail
V="${1:?video}"; O="${2:?folder output}"; FPS="${3:-4}"
mkdir -p "$O/frames"

ffprobe -v error -show_entries format=duration,size:stream=codec_type,codec_name,width,height,r_frame_rate,sample_rate,channels \
  -of compact "$V" | tee "$O/probe.txt"

ffmpeg -v error -y -i "$V" -vf "fps=$FPS,scale=270:-1" "$O/frames/%03d.jpg"
echo "frames: $(ls "$O/frames" | wc -l) @ ${FPS} fps"

ffmpeg -i "$V" -vf "select='gt(scene,0.15)',showinfo" -f null - 2>&1 \
  | grep -oE 'pts_time:[0-9.]+' | cut -d: -f2 | awk '{printf "%.2f\n",$1}' > "$O/cuts.txt" || true
echo "cuts: $(tr '\n' ' ' < "$O/cuts.txt")"

HAS_AUDIO=$(ffprobe -v error -select_streams a -show_entries stream=index -of csv=p=0 "$V" | head -1)
if [ -n "$HAS_AUDIO" ]; then
  ffmpeg -i "$V" -af "ebur128=peak=true" -f null - 2>&1 | grep -E "^\s+(I|LRA|Peak):" | tee "$O/loudness.txt"
  ffmpeg -i "$V" -af "silencedetect=n=-40dB:d=0.3" -f null - 2>&1 | grep -oE "silence_(start|end): [0-9.]+" > "$O/silence.txt" || true
  ffmpeg -v error -y -i "$V" -ac 1 -ar 16000 "$O/audio16k.wav"
  python3 -I - "$O/audio16k.wav" "$O/rms.txt" <<'EOF'
import sys, wave, struct, math
w = wave.open(sys.argv[1]); n = w.getnframes(); sr = w.getframerate()
d = struct.unpack('<%dh' % n, w.readframes(n)); win = int(sr * 0.1)
db = [20*math.log10(math.sqrt(sum(x*x for x in d[i:i+win])/win)/32768 + 1e-9) for i in range(0, n-win, win)]
on = [round(i/10, 1) for i in range(1, len(db)) if db[i] - db[i-1] > 4]
gaps = [round(b-a, 2) for a, b in zip(on, on[1:]) if 0.25 < b-a < 1.5]
gaps.sort(); med = gaps[len(gaps)//2] if gaps else None
with open(sys.argv[2], 'w') as f:
    f.write(' '.join(f"{i/10:.1f}:{v:.0f}" for i, v in enumerate(db)) + '\n')
    f.write('onsets ' + ' '.join(map(str, on)) + '\n')
    f.write(f"median_gap {med} bpm_est {round(60/med) if med else None}\n")
print('onsets', on); print('median_gap', med, 'bpm_est', round(60/med) if med else None)
EOF
  ffmpeg -v error -y -i "$V" -lavfi "showspectrumpic=s=1200x400:legend=1" "$O/spectrum.png"
else
  echo "no audio stream" | tee "$O/loudness.txt"
fi

ffmpeg -v error -y -i "$V" -vf "fps=2,scale=160:-1,tile=10x$(python3 -I -c "import math,sys;print(max(1,math.ceil(float(sys.argv[1])*2/10)))" \
  "$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$V")")" -frames:v 1 -q:v 3 "$O/sheet.jpg"
echo "done -> $O (sheet.jpg, frames/, cuts.txt, loudness.txt, rms.txt, spectrum.png)"

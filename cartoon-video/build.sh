#!/bin/bash
# Re-render everything after editing config.json / script.json.
#   ./build.sh [voice_model_dir]   (voice model only needed when script.json changed)
set -e; cd "$(dirname "$0")"; PY=${PYTHON:-python3}; F=${FRAMES:-frames}; W=${WORKERS:-4}
[ -n "$1" ] && $PY src/voice.py "$1"
mkdir -p out; $PY src/audio.py
N=$($PY -c "import json;t=json.load(open('timeline.json'));print(round(t['total']*t['fps']))")
for i in $(seq 0 $((W-1))); do node src/shot.mjs frames "$F" $i $N $W & done; wait
[ "$(ls "$F" | wc -l)" = "$N" ] || { echo "missing frames"; exit 1; }
ffmpeg -v error -y -framerate 30 -i "$F/%05d.jpg" -i audio/mix.wav -af loudnorm=I=-14:TP=-1.5 -ar 48000 -c:v libx264 -preset slow -crf 19 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -vf "scale=out_color_matrix=bt709:out_range=tv" -c:a aac -b:a 192k -shortest -movflags +faststart out/cartoon-ad-bangla.mp4
echo done

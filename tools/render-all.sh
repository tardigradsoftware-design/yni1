#!/usr/bin/env bash
# Tüm test videolarını render eder ve QA çalıştırır. Kullanım: tools/render-all.sh [VID001 VID003 ...]
set -e
ids=${@:-VID001 VID003 VID010 VID013}
node tools/plan-report.mjs
for id in $ids; do
  n=${id/VID/VID_}
  npx remotion render src/index.ts "$id-v2" "out/$id-v2.mp4" --concurrency=4 --browser-executable=/opt/pw-browsers/chromium --log=error
  # sosyal platform hedefi: -14 LUFS, true peak -1.5 dBTP (video akışı kopyalanır)
  ffmpeg -v error -y -i "out/$id-v2.mp4" -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:a aac -b:a 192k "out/$id-v2.norm.mp4" && mv "out/$id-v2.norm.mp4" "out/$id-v2.mp4"
  python3 tools/qa.py "out/$id-v2.mp4" --audio "public/audio/$n.mp3"
done

#!/usr/bin/env bash
# Kullanım: tools/stills.sh <Composition> <çıktı.png> kare1 kare2 ...  → yan yana tam çözünürlük karelerden şerit
comp=$1; out=$2; shift 2
dir=$(mktemp -d -p node_modules/.cache)
for f in "$@"; do npx remotion still src/index.ts "$comp" "$dir/$f.png" --frame="$f" --browser-executable=/opt/pw-browsers/chromium >/dev/null 2>&1 & done; wait
python3 - "$dir" "$out" "$@" <<'PY'
import sys
from PIL import Image, ImageDraw
d, out, fs = sys.argv[1], sys.argv[2], sys.argv[3:]
ims = [Image.open(f'{d}/{f}.png').resize((360, 640)) for f in fs]
g = Image.new('RGB', (360 * len(ims), 670), (10, 10, 12)); dr = ImageDraw.Draw(g)
for i, (im, f) in enumerate(zip(ims, fs)): g.paste(im, (i * 360, 30)); dr.text((i * 360 + 8, 8), f'f{f} {int(f)/30:.1f}s', fill=(240, 240, 240))
g.save(out)
PY
rm -rf "$dir"

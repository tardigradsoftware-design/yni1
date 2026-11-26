#!/usr/bin/env python3
"""
Render QA: python3 tools/qa.py out/VID001.mp4 [--audio public/audio/VID_001.mp3] [--every 0.5]
Kontroller: çözünürlük/en-boy/FPS, ses akışı, süre (ses ile), siyah kare, donma, ses yüksekliği (EBU R128),
platform butonu bölgesi (sağ alt) ve alt şerit doluluk analizi, kare farkı ile titreme, kontakt sayfası.
"""
import json, subprocess, sys, re, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont

def sh(*a): return subprocess.run(a, capture_output=True, text=True)

def main(path, audio=None, every=0.5):
    out = {'file': path, 'checks': [], 'warnings': []}
    ok = lambda name, cond, info='': out['checks'].append({'name': name, 'pass': bool(cond), 'info': info})
    pr = json.loads(sh('ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', path).stdout)
    v = [s for s in pr['streams'] if s['codec_type'] == 'video'][0]
    a = [s for s in pr['streams'] if s['codec_type'] == 'audio']
    W, H = v['width'], v['height']; fps = eval(v['r_frame_rate']); dur = float(pr['format']['duration'])
    ok('aspect 9:16', abs(W / H - 9 / 16) < 0.002, f'{W}x{H}')
    ok('1080x1920', (W, H) == (1080, 1920), f'{W}x{H}')
    ok('fps 30', abs(fps - 30) < 0.01, str(fps))
    ok('audio stream', len(a) > 0, a[0]['codec_name'] if a else 'yok')
    ok('codec h264', v['codec_name'] == 'h264', v['codec_name'])
    if audio:
        ad = float(sh('ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', audio).stdout)
        ok('süre ≥ anlatım', dur >= ad - 0.05, f'video {dur:.2f}s / anlatım {ad:.2f}s')
        ok('kuyruk ≤ 0.6 sn', dur - ad <= 0.6, f'{dur - ad:.2f}s')
    bd = sh('ffmpeg', '-v', 'info', '-i', path, '-vf', 'blackdetect=d=0.1:pix_th=0.06', '-an', '-f', 'null', '-').stderr
    blacks = re.findall(r'black_start:([\d.]+) black_end:([\d.]+)', bd)
    ok('siyah kare yok', not blacks, str(blacks))
    fd = sh('ffmpeg', '-v', 'info', '-i', path, '-vf', 'freezedetect=n=0.002:d=1.2', '-an', '-f', 'null', '-').stderr
    fr = re.findall(r'freeze_start: ([\d.]+)', fd)
    ok('1.2 sn+ donma yok', not fr, str(fr))
    if a:
        lo = sh('ffmpeg', '-i', path, '-af', 'ebur128=peak=true', '-vn', '-f', 'null', '-').stderr
        I = re.findall(r'I:\s+(-?[\d.]+) LUFS', lo); tp = re.findall(r'Peak:\s+(-?[\d.]+) dBFS', lo)
        I = float(I[-1]) if I else None; tp = float(tp[-1]) if tp else None
        ok('loudness -20..-12 LUFS', I is not None and -20 <= I <= -12, f'{I} LUFS')
        ok('true peak < -0.5 dBTP', tp is not None and tp < -0.5, f'{tp} dBTP')
    # tek karelik titreme (render/kompozit hatası): kare k, k-1 ve k+1'den çok farklı ama komşular birbirine benzer
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-vf', 'scale=54:96,format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
    fa = np.frombuffer(raw, np.uint8).reshape(-1, 96, 54).astype(np.float32)
    d1 = np.abs(fa[1:-1] - fa[:-2]).mean((1, 2)); d2 = np.abs(fa[1:-1] - fa[2:]).mean((1, 2)); d3 = np.abs(fa[2:] - fa[:-2]).mean((1, 2))
    spikes = (np.where((d1 > 6) & (d2 > 6) & (d3 < d1 * 0.4))[0] + 1).tolist()
    ok('tek-kare titreme yok', not spikes, str(spikes[:15]))
    # kare örnekleme
    tmp = os.path.join(os.path.dirname(path) or '.', '_qa_' + os.path.basename(path))
    os.makedirs(tmp, exist_ok=True)
    for f in os.listdir(tmp): os.remove(os.path.join(tmp, f))
    sh('ffmpeg', '-v', 'error', '-i', path, '-vf', f'fps={1 / every}', os.path.join(tmp, 'f%04d.png'))
    files = sorted(os.listdir(tmp)); frames = []
    sx, sy = W / 1080, H / 1920
    zone_hits, flick = [], []
    prev = None
    for i, fn in enumerate(files):
        im = Image.open(os.path.join(tmp, fn)).convert('RGB'); arr = np.asarray(im).astype(np.float32)
        g = arr.mean(2)
        # kenar yoğunluğu: platform butonu bölgesi (x>880,y>1180) ve alt şerit (y>1620)
        def edges(x0, y0, x1, y1):
            r = g[int(y0 * sy):int(y1 * sy), int(x0 * sx):int(x1 * sx)]
            if r.size == 0: return 0
            gx = np.abs(np.diff(r, axis=1)); gy = np.abs(np.diff(r, axis=0))
            return float(((gx > 40).mean() + (gy > 40).mean()) / 2)
        e_ui = edges(880, 1180, 1080, 1620); e_bot = edges(0, 1640, 1080, 1920)
        t = i * every
        if e_ui > 0.05: zone_hits.append((round(t, 1), 'sağ-alt', round(e_ui, 3)))
        if e_bot > 0.05: zone_hits.append((round(t, 1), 'alt şerit', round(e_bot, 3)))
        if prev is not None:
            d = float(np.abs(arr - prev).mean())
            flick.append(d)
        prev = arr
        frames.append(im)
    ok('sağ-alt/alt şerit temiz', len(zone_hits) == 0, str(zone_hits[:12]))
    if flick:
        f = np.array(flick)
        out['motion'] = {'mean_diff': round(float(f.mean()), 2), 'static_samples': int((f < 0.8).sum()), 'samples': len(f)}
        ok('görsel tazelenme (≤%15 durağan örnek)', (f < 0.8).mean() <= 0.15, f"{int((f < 0.8).sum())}/{len(f)} durağan")
    # kontakt sayfası
    cols = 8; tw = 180; th = int(tw * H / W)
    rows = (len(frames) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * tw, rows * (th + 26)), (12, 12, 14))
    d = ImageDraw.Draw(sheet)
    for i, im in enumerate(frames):
        x, y = (i % cols) * tw, (i // cols) * (th + 26)
        sheet.paste(im.resize((tw, th)), (x, y + 26)); d.text((x + 6, y + 6), f'{i * every:.1f}s', fill=(230, 230, 230))
    sp = path.rsplit('.', 1)[0] + '_contact.png'; sheet.save(sp); out['contact_sheet'] = sp
    for f in files: os.remove(os.path.join(tmp, f))
    os.rmdir(tmp)
    passed = sum(c['pass'] for c in out['checks'])
    print(f"QA {path}: {passed}/{len(out['checks'])} geçti")
    for c in out['checks']: print(f"  [{'✓' if c['pass'] else '✗'}] {c['name']:38s} {c['info']}")
    if 'motion' in out: print('  hareket:', out['motion'])
    json.dump(out, open(path.rsplit('.', 1)[0] + '_qa.json', 'w'), ensure_ascii=False, indent=1)

if __name__ == '__main__':
    args = sys.argv[1:]; audio = None; every = 0.5
    if '--audio' in args: audio = args[args.index('--audio') + 1]
    if '--every' in args: every = float(args[args.index('--every') + 1])
    main(args[0], audio, every)

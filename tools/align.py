#!/usr/bin/env python3
"""
Model gerektirmeyen Türkçe kelime hizalayıcı (forced-alignment yaklaşımı).

Neden: Bu ortamda Whisper/Vosk model sunucularına erişim yok. Metin elimizde
olduğu için transkripsiyon değil hizalama gerekiyor.

Yöntem:
 1) ffmpeg ile 16 kHz mono PCM, 10 ms RMS zarfı.
 2) Konuşma bölütleri = sessizlik (eşik: gürültü tabanına göre uyarlamalı) arası.
 3) Kelime ağırlığı = Türkçe hece sayısı (= ünlü sayısı; sayılar okunuşa çevrilir)
    + ünsüz kümesi için küçük ek.
 4) Dinamik programlama: kelimeleri bölütlere, konuşma hızı sabitliği ve
    noktalama-bölüt sınırı uyumunu en iyileyecek şekilde dağıt.
 5) Bölüt içinde ağırlıkla orantılı dağıt, sınırları ±70 ms içindeki enerji
    vadisine yapıştır.
Çıktı: data/timing/<ID>.json  {words:[{w,start,end}], segments:[...], duration}
Kullanım: python3 tools/align.py VID_001
"""
import json, re, subprocess, sys
import numpy as np

VOW = set('aeıioöuüAEIİOÖUÜâîû')
ONES = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz']
TENS = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan']

def num_tr(n: int) -> str:
    if n == 0: return 'sıfır'
    out = []
    if n >= 1000:
        k = n // 1000; out.append(('' if k == 1 else num_tr(k) + ' ') + 'bin'); n %= 1000
    if n >= 100:
        h = n // 100; out.append(('' if h == 1 else ONES[h] + ' ') + 'yüz'); n %= 100
    if n >= 10: out.append(TENS[n // 10]); n %= 10
    if n: out.append(ONES[n])
    return ' '.join(out)

def spoken(w: str) -> str:
    w = re.sub(r'\d+', lambda m: ' ' + num_tr(int(m.group())) + ' ', w)
    w = w.replace('SMS', 'se me se').replace('KVKK', 'ka ve ka ka')
    return w

def weight(w: str) -> float:
    s = spoken(w)
    v = sum(c in VOW for c in s)
    letters = sum(c.isalpha() for c in s)
    return max(1, v) + 0.12 * max(0, letters - 2 * max(1, v))

def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
    hop = 160
    n = len(x) // hop
    rms = np.sqrt((x[:n * hop].reshape(n, hop) ** 2).mean(1) + 1e-10)
    return len(x) / 16000, 20 * np.log10(rms)

def dips(db, frac=0.45, min_len=0.08):
    """Enerji vadileri: duraklama veya patlamalı ünsüz kapanması adayları."""
    floor = np.percentile(db, 8); peak = np.percentile(db, 95)
    th = floor + frac * (peak - floor)
    low = db < th; out = []; i = 0; n = len(low)
    while i < n:
        if low[i]:
            j = i
            while j < n and low[j]: j += 1
            if (j - i) / 100 >= min_len: out.append((i / 100, j / 100))
            i = j
        else: i += 1
    return out

def align(words, dps, dur):
    """DP: her kelime boşluğu (gap) ya bir vadiye atanır ya da atanmaz.
    gap 0 = ilk vadi (baş sessizlik), gap N = son vadi (son sessizlik)."""
    W = np.array([weight(w) for w in words]); N = len(words)
    cum = np.concatenate([[0], np.cumsum(W)])
    pstr = [0.0] * (N + 1)
    for k, w in enumerate(words):
        if re.search(r'[.!?;]$', w): pstr[k + 1] = 1.0
        elif re.search(r'[,:]$', w): pstr[k + 1] = 0.6
    D = len(dps); dlen = [b - a for a, b in dps]
    speech = sum(dps[d + 1][0] - dps[d][1] for d in range(D - 1))
    rate = W.sum() / speech
    for _ in range(3):
        INF = 1e18
        dp = np.full((N + 1, D), INF); bk = {}
        dp[0, 0] = 0
        for n in range(1, N + 1):
            for d in range(1, D):
                if n == N and d != D - 1: continue
                if n < N and d == D - 1: continue
                best = INF; arg = None
                for n0 in range(0, n):
                    for d0 in range(0, d):
                        if dp[n0, d0] >= INF: continue
                        actual = dps[d][0] - dps[d0][1]
                        if actual <= 0.05: continue
                        exp = (cum[n] - cum[n0]) / rate
                        c = 3.0 * ((exp - actual) / max(actual, 0.35)) ** 2
                        # atlanan vadiler: uzun olanı kelime içinde kalamaz
                        for dd in range(d0 + 1, d):
                            L = dlen[dd]; c += 0.0 if L < 0.13 else (L - 0.13) * 25
                        # atanmamış noktalama boşlukları
                        for g in range(n0 + 1, n): c += 1.6 * pstr[g]
                        # noktalamasız boşluğu uzun duraklamaya atamak hafif cezalı
                        if n < N and pstr[n] == 0 and dlen[d] > 0.2: c += 0.6
                        v = dp[n0, d0] + c
                        if v < best: best = v; arg = (n0, d0)
                if arg: dp[n, d] = best; bk[(n, d)] = arg
        path = [(N, D - 1)]
        while path[-1] != (0, 0): path.append(bk[path[-1]])
        path = path[::-1]
        sp = sum(dps[d][0] - dps[d0][1] for (n0, d0), (n, d) in zip(path, path[1:]))
        rate = W.sum() / sp
    return path, W, rate
def main(vid):
    text = json.load(open('data/scripts.json'))[vid]
    words = text.split()
    dur, db = load(f'public/audio/{vid}.mp3')
    dps = dips(db)
    if dps[0][0] > 0.05: dps.insert(0, (0.0, 0.0))
    if dps[-1][1] < dur - 0.05: dps.append((dur, dur))
    path, W, rate = align(words, dps, dur)
    out = []; segs = []
    for (n0, d0), (n, d) in zip(path, path[1:]):
        a, b = dps[d0][1], dps[d][0]; segs.append([round(a, 3), round(b, 3)])
        ws = W[n0:n]; tot = ws.sum(); t = a; bounds = [a]
        for w in ws[:-1]: t += (b - a) * w / tot; bounds.append(t)
        bounds.append(b)
        for m in range(1, len(bounds) - 1):
            c = int(bounds[m] * 100); lo, hi = max(0, c - 7), min(len(db), c + 8)
            bounds[m] = (lo + int(np.argmin(db[lo:hi]))) / 100
        for m in range(1, len(bounds)): bounds[m] = max(bounds[m], bounds[m - 1] + 0.06)
        for m, w in enumerate(words[n0:n]):
            out.append({'w': w, 'start': round(bounds[m], 3), 'end': round(bounds[m + 1], 3)})
    res = {'id': vid, 'duration': round(dur, 3), 'segments': segs, 'words': out,
           'rate_syll_per_s': round(rate, 2),
           'method': 'syllable-weighted DP over energy dips + valley snapping (approximate, no ASR model)'}
    import os; os.makedirs('data/timing', exist_ok=True)
    json.dump(res, open(f'data/timing/{vid}.json', 'w'), ensure_ascii=False, indent=1)
    print(f'{vid}: {dur:.2f}s, {len(segs)} bölüt, {len(words)} kelime, {rate:.2f} hece/sn')
    for (n0, d0), (n, d) in zip(path, path[1:]):
        print(f'  {dps[d0][1]:6.2f}-{dps[d][0]:6.2f}  {" ".join(words[n0:n])}')

if __name__ == '__main__':
    for v in sys.argv[1:]: main(v)

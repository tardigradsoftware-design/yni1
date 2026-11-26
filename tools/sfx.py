#!/usr/bin/env python3
"""Prosedürel SFX üretici: tamamen sentez, harici örnek/lisans yok. Çıktı: public/sfx/*.wav (48 kHz mono)."""
import numpy as np, wave, os
SR = 48000
rng = np.random.default_rng(7)  # deterministik

def env(n, a, d, curve=3.0):
    t = np.arange(n) / SR; e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) * curve / max(d, 1e-4))
    return e

def lp(x, cut):
    # tek kutuplu alçak geçiren (zamanla değişebilir kesim)
    cut = np.broadcast_to(cut, x.shape); y = np.zeros_like(x); s = 0.0
    for i in range(len(x)):
        a = 1 - np.exp(-2 * np.pi * cut[i] / SR); s += a * (x[i] - s); y[i] = s
    return y

def hp(x, cut):
    return x - lp(x, cut)

def save(name, x, gain_db=-3):
    x = x / (np.abs(x).max() + 1e-9) * 10 ** (gain_db / 20)
    fade = min(len(x), 480); x[-fade:] *= np.linspace(1, 0, fade)
    os.makedirs('public/sfx', exist_ok=True)
    with wave.open(f'public/sfx/{name}.wav', 'w') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())

def whoosh(dur=0.45, up=False):
    n = int(dur * SR); t = np.linspace(0, 1, n)
    shape = np.sin(np.pi * t) ** 2
    cut = (300 + 4200 * (t if up else np.sin(np.pi * t))) 
    return hp(lp(rng.standard_normal(n), cut), 120) * shape

def pop():
    n = int(0.09 * SR); t = np.arange(n) / SR
    f = 900 * np.exp(-t * 30) + 260
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.03, 4)

def click():
    n = int(0.03 * SR); return hp(rng.standard_normal(n), 2500) * env(n, 0.0005, 0.006, 5) + \
        0.5 * np.sin(2 * np.pi * 2200 * np.arange(n) / SR) * env(n, 0.0005, 0.01, 5)

def impact():
    n = int(0.6 * SR); t = np.arange(n) / SR
    body = np.sin(2 * np.pi * np.cumsum(55 + 90 * np.exp(-t * 18)) / SR) * env(n, 0.002, 0.35, 3)
    crack = lp(rng.standard_normal(n), 3000) * env(n, 0.001, 0.05, 4) * 0.5
    return body + crack

def stamp():
    n = int(0.35 * SR); t = np.arange(n) / SR
    thud = np.sin(2 * np.pi * np.cumsum(120 + 200 * np.exp(-t * 40)) / SR) * env(n, 0.001, 0.12, 4)
    slap = hp(rng.standard_normal(n), 800) * env(n, 0.0005, 0.03, 5) * 0.6
    return thud + slap

def paper():
    n = int(0.4 * SR); x = np.zeros(n)
    for k in range(9):
        s = int(rng.uniform(0, 0.33) * SR); m = int(0.04 * SR)
        x[s:s + m] += hp(rng.standard_normal(m), 1800) * env(m, 0.002, 0.02, 4) * rng.uniform(0.3, 1)
    return lp(x, 7000)

def ding():
    n = int(1.1 * SR); t = np.arange(n) / SR
    return sum(a * np.sin(2 * np.pi * f * t) for f, a in [(1320, 1), (2640, .35), (3960, .12)]) * env(n, 0.003, 0.6, 3)

def lock():
    a = click(); b = click(); gap = np.zeros(int(0.07 * SR))
    n = int(0.25 * SR); t = np.arange(n) / SR
    clunk = np.sin(2 * np.pi * 340 * t) * env(n, 0.001, 0.06, 5) * 0.7
    x = np.concatenate([a, gap, b]); x = np.pad(x, (0, max(0, n - len(x)))); return x[:n] + clunk

def tick():
    n = int(0.02 * SR); return np.sin(2 * np.pi * 3200 * np.arange(n) / SR) * env(n, 0.0003, 0.005, 5)

def swipe():
    return whoosh(0.22, up=True)

for name, fn, g in [('whoosh', whoosh, -6), ('riser', lambda: whoosh(0.7, True), -8), ('swipe', swipe, -9), ('pop', pop, -8),
                    ('click', click, -10), ('impact', impact, -4), ('stamp', stamp, -5), ('paper', paper, -9),
                    ('ding', ding, -12), ('lock', lock, -6), ('tick', tick, -14)]:
    save(name, fn(), g); print('ok', name)

import type {Anchor, Beat, CamPreset, Plan, PlannedScene, Storyboard, Timing} from './types';
import type {TKind} from '../lib/transitions';
import {TRANSITIONS} from '../lib/transitions';
import {FPS, strHash, hash} from '../lib/time';
import type {Tone} from '../brand/tokens';

const norm = (s: string) => s.replace(/[.,;:!?'"’‘]/g, '').toLocaleLowerCase('tr-TR');

/** Kelime çapasını saniyeye çevir */
export const resolver = (t: Timing) => (a: Anchor): number => {
  if (typeof a === 'number') return a;
  const target = norm(a.w);
  let n = a.n ?? 1;
  for (const w of t.words) {
    // kısa çapalar (≤3 harf) yalnızca tam eşleşir: 'de' ≠ 'değil'
    if (norm(w.w) === target || (target.length >= 4 && norm(w.w).startsWith(target))) {
      if (--n === 0) return (a.edge === 'end' ? w.end : w.start) + (a.off ?? 0);
    }
  }
  throw new Error(`Çapa bulunamadı: "${a.w}" (n=${a.n ?? 1}) — ${t.id}`);
};

/** Ton → geçiş havuzu. Ton değişiminde zemin değişimini taşıyan geçişler tercih edilir. */
const POOL_TONE_CHANGE: TKind[] = ['bandWipe', 'shutter', 'iris', 'splitOpen'];
const POOL_SAME_TONE: TKind[] = ['zoomThrough', 'whipPan', 'slideUp', 'flip', 'cut'];
const CAM_BY_INTENT: Record<string, CamPreset[]> = {
  hook: ['pushIn', 'riseUp'], problem: ['driftL', 'pushIn'], explain: ['driftR', 'riseUp', 'pullOut'],
  fact: ['pushIn', 'orbit'], risk: ['sinkDown', 'pushIn'], solution: ['pullOut', 'riseUp'], cta: ['still', 'pushIn'],
};

/**
 * Planlayıcı: storyboard (yaratıcı yön) + zamanlama → kare kesin plan.
 * Yazılmamış kararları kurallarla doldurur ve tekrarı engeller:
 *  - ton: art arda 3 aynı ton yok; açılış önceki videonun açılış tonuyla çakışmaz (history)
 *  - geçiş: ton değişiminde zemin taşıyan geçiş; ardışık aynı geçiş yok; video içinde en fazla 2 kez
 *  - kamera: niyete (intent) göre havuz, ardışık aynı hareket yok
 *  - SFX: geçiş sesleri otomatik, 0.33 sn'den yakın ve anlatım vurgusunu ezen tekrarlar ayıklanır
 */
export const plan = (sb: Storyboard, t: Timing, history: {opening?: string; tone0?: Tone; transitions?: string[]}[] = []): Plan => {
  const at = resolver(t);
  const frames = Math.ceil(t.duration * FPS) + 6;
  const seed = sb.seed ?? strHash(sb.id);
  const report: string[] = [];
  const prev = history[history.length - 1];
  const recentT = new Map<string, number>();
  history.slice(-3).forEach((h) => h.transitions?.forEach((k) => recentT.set(k, (recentT.get(k) ?? 0) + 1)));

  const starts = sb.beats.map((b) => Math.round(at(b.at) * FPS));
  starts[0] = 0;
  const used: Record<string, number> = {};
  const scenes: PlannedScene[] = [];
  let prevCam: CamPreset | undefined;
  sb.beats.forEach((b: Beat, i) => {
    const from = starts[i];
    const to = i < sb.beats.length - 1 ? starts[i + 1] : frames;
    // ton
    let tone: Tone = b.tone ?? (i === 0 ? (prev?.tone0 === 'dark' ? 'light' : 'dark') : scenes[i - 1].tone);
    if (!b.tone && i >= 2 && scenes[i - 1].tone === tone && scenes[i - 2].tone === tone) tone = tone === 'dark' ? 'light' : 'dark';
    // geçiş
    let tr: TKind = b.transition ?? 'cut';
    if (i > 0 && !b.transition) {
      const pool = scenes[i - 1].tone !== tone ? POOL_TONE_CHANGE : POOL_SAME_TONE;
      const ranked = pool
        .map((k, j) => ({k, s: (used[k] ?? 0) * 3 + (recentT.get(k) ?? 0) * 0.7 + (k === scenes[i - 1].transitionIn ? 10 : 0) + hash(seed * 31 + i * 7 + j)}))
        .sort((a, c) => a.s - c.s);
      tr = ranked[0].k;
      // kısa sahneye uzun geçiş koyma
      if (to - from < 30 && TRANSITIONS[tr].dur > 12) tr = scenes[i - 1].tone !== tone ? 'iris' : 'cut';
    }
    if (i === 0) tr = 'cut';
    used[tr] = (used[tr] ?? 0) + 1;
    // kamera
    let cam: CamPreset = b.camera ?? 'still';
    if (!b.camera) {
      const pool = CAM_BY_INTENT[b.intent ?? 'explain'];
      cam = pool.find((c) => c !== prevCam) ?? pool[0];
      if (hash(seed + i * 13) > 0.6 && pool.length > 1) cam = pool.filter((c) => c !== prevCam)[1] ?? cam;
    }
    prevCam = cam;
    scenes.push({key: b.scene, from, to, tone, caption: b.caption ?? 'bottom', transitionIn: tr, camera: cam, props: b.props ?? {}, intent: b.intent, idx: i});
  });

  const words = t.words.map((w) => ({w: w.w, f0: Math.round(w.start * FPS), f1: Math.round(w.end * FPS)}));

  // SFX: geçişler + yazılmış ipuçları, yoğunluk sınırı
  type Cue = {f: number; name: any; vol?: number; pri: number};
  let sfx: Cue[] = scenes.filter((s) => s.idx > 0 && TRANSITIONS[s.transitionIn].sfx).map((s) => ({f: s.from - Math.floor(TRANSITIONS[s.transitionIn].dur / 2), name: TRANSITIONS[s.transitionIn].sfx as any, vol: 0.45, pri: 0}));
  sfx = sfx.concat((sb.sfx ?? []).map((c) => ({f: Math.round(at(c.at) * FPS), name: c.name, vol: c.vol, pri: 1})));
  // öncelik: yazılmış ipuçları > otomatik geçiş sesleri; 10 kareden yakın çakışmada düşük öncelikli düşer
  sfx.sort((a, b) => b.pri - a.pri || a.f - b.f);
  const kept: Cue[] = [];
  for (const c of sfx) {
    const clash = kept.find((k) => Math.abs(k.f - c.f) < 10);
    if (clash) { report.push(`sfx ayıklandı: ${c.name}@${c.f} (${clash.name}@${clash.f} çok yakın)`); continue; }
    kept.push(c);
  }
  kept.sort((a, b) => a.f - b.f);

  const mascot = sb.mascot.map((m) => ({...m, from: Math.round(at(m.at) * FPS), to: Math.round(at(m.to) * FPS), emote: m.emote ? {e: m.emote.e, at: Math.round(at(m.emote.at) * FPS)} : undefined}));
  // maskot güvenlik kuralları
  mascot.forEach((m) => {
    const size = m.size ?? 260;
    if (m.x + size > 1080 - 72 && m.y + size * 0.86 > 1180) report.push(`UYARI maskot sağ-alt platform alanında: x=${m.x} y=${m.y}`);
    if (m.y + size * 0.86 > 1920 - 300) report.push(`UYARI maskot alt güvenli alanı aşıyor: y=${m.y}`);
  });

  // maskot × altyazı çakışması (alt yuva: y ≈ 1424–1590)
  mascot.forEach((m) => {
    const size = m.size ?? 260, bottom = m.y + size * 0.86;
    const overl = scenes.filter((s) => s.caption === 'bottom' && s.from < m.to && s.to > m.from);
    if (overl.length && bottom > 1410) report.push(`UYARI maskot altyazıyla çakışabilir (y alt=${Math.round(bottom)}) sahne ${overl.map((s) => s.idx).join(',')}`);
  });
  report.push(`sahne: ${scenes.length}, ort. süre ${(frames / scenes.length / FPS).toFixed(2)} sn`);
  report.push(`geçişler: ${scenes.map((s) => s.transitionIn).join(' → ')}`);
  report.push(`tonlar: ${scenes.map((s) => s.tone[0]).join('')}`);
  report.push(`kamera: ${scenes.map((s) => s.camera).join(', ')}`);
  return {id: sb.id, frames, scenes, words, mascot, sfx: kept, emphasis: sb.emphasis, audio: sb.audio, report};
};

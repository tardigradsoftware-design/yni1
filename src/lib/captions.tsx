import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, F, SAFE, Tone} from '../brand/tokens';
import {spr} from './motion';

export type W = {w: string; f0: number; f1: number};
export type CapSlot = 'bottom' | 'top' | 'mid' | 'hidden';
export type CapZone = {from: number; to: number; slot: CapSlot; tone: Tone};

/** Konuşmayı anlam gruplarına böl: noktalama, duraklama (>0.15 sn) veya ~24 karakter */
export const groupWords = (words: W[], maxChars = 24): W[][] => {
  const out: W[][] = [];
  let cur: W[] = [];
  let len = 0;
  words.forEach((w, i) => {
    const next = words[i + 1];
    cur.push(w); len += w.w.length + 1;
    const punct = /[.,;:!?]$/.test(w.w);
    const pause = next ? next.f0 - w.f1 > 4 : true;
    if (punct || pause || len >= maxChars || (next && len + next.w.length > maxChars + 6)) { out.push(cur); cur = []; len = 0; }
  });
  if (cur.length) out.push(cur);
  // tek kelimelik kısa kuyrukları öncekine ekle
  return out.reduce<W[][]>((acc, g) => {
    if (g.length === 1 && acc.length && g[0].w.length < 5 && !/[.,;:!?]$/.test(acc[acc.length - 1].slice(-1)[0].w)) acc[acc.length - 1].push(...g);
    else acc.push(g);
    return acc;
  }, []);
};

const norm = (s: string) => s.replace(/[.,;:!?'"’‘]/g, '').toLocaleLowerCase('tr-TR');

/**
 * Kelime zamanlı altyazı: grup kelime kelime belirir, söylenen kelime tam opak,
 * vurgu kelimesi marka kırmızısında. Konum sahne planındaki zone'a göre.
 */
export const Captions: React.FC<{words: W[]; zones: CapZone[]; emphasis: string[]}> = ({words, zones, emphasis}) => {
  const f = useCurrentFrame();
  const groups = React.useMemo(() => groupWords(words), [words]);
  const gi = groups.findIndex((g, i) => f >= g[0].f0 - 2 && f < (groups[i + 1]?.[0].f0 ?? g[g.length - 1].f1 + 12) - 2);
  if (gi < 0) return null;
  const g = groups[gi];
  const zone = zones.find((z) => f >= z.from && f < z.to) ?? {slot: 'bottom', tone: 'dark' as Tone};
  if (zone.slot === 'hidden') return null;
  const emph = new Set(emphasis.map(norm));
  const light = zone.tone === 'light';
  const pos: React.CSSProperties = zone.slot === 'top' ? {top: SAFE.top + 30} : zone.slot === 'mid' ? {top: 1060} : {bottom: SAFE.bottom + 30};
  // ardışık gruplarda plaka açık kalır (titreme yok); yalnızca sessizlikten sonra yeniden açılır
  const prevG = groups[gi - 1];
  const contiguous = prevG && g[0].f0 - prevG[prevG.length - 1].f1 < 8;
  const pin = contiguous ? 1 : spr(f, g[0].f0 - 2, 'whip');
  return (
    <div style={{position: 'absolute', left: SAFE.x, right: SAFE.x, ...pos, display: 'flex', justifyContent: 'center', pointerEvents: 'none'}}>
      <div style={{maxWidth: 860, textAlign: 'center', padding: '16px 30px 20px', borderRadius: 28,
        background: light ? 'rgba(21,23,29,0.9)' : 'rgba(243,238,228,0.95)', transform: `scale(${0.92 + 0.08 * pin})`, opacity: Math.min(1, pin * 1.5),
        boxShadow: '0 14px 34px rgba(0,0,0,0.25)'}}>
        <span style={{fontFamily: F.display, fontWeight: 800, fontSize: 58, lineHeight: 1.12, letterSpacing: -1}}>
          {g.map((w, i) => {
            const on = f >= w.f0 - 1;
            const isE = emph.has(norm(w.w));
            const s = spr(f, w.f0 - 1, 'whip');
            const base = light ? C.paper : C.ink;
            return (
              <span key={i} style={{display: 'inline-block', marginRight: i < g.length - 1 ? '0.24em' : 0, color: isE && on ? C.red : base,
                opacity: on ? 1 : 0.28, transform: `translateY(${(1 - s) * 8}px)`}}>{w.w}</span>
            );
          })}
        </span>
      </div>
    </div>
  );
};

import React, {createContext, useContext} from 'react';
import type {Anchor, Timing} from './types';
import {resolver} from './plan';
import {FPS} from '../lib/time';
import type {Tone} from '../brand/tokens';

export type SceneCtx = {
  s0: number; end: number; dur: number; tone: Tone; win0: number;
  /** çapa → bu sahnenin yerel karesi */
  at: (a: Anchor) => number;
  /** çapadan başlayarak ardışık n kelimenin yerel başlangıç kareleri */
  seq: (a: Anchor, n: number) => number[];
};
const TCtx = createContext<Timing | null>(null);
export const TimingProvider: React.FC<{t: Timing; children: React.ReactNode}> = ({t, children}) => <TCtx.Provider value={t}>{children}</TCtx.Provider>;

export const makeCtx = (t: Timing, win0: number, from: number, to: number, tone: Tone): SceneCtx => {
  const r = resolver(t);
  const at = (a: Anchor) => Math.round(r(a) * FPS) - win0;
  const seq = (a: Anchor, n: number) => {
    const g = r(typeof a === 'number' ? a : {...a, edge: 'start', off: 0});
    const i0 = t.words.findIndex((w) => Math.abs(w.start - g) < 1e-6);
    const base = i0 < 0 ? 0 : i0;
    return Array.from({length: n}).map((_, k) => Math.round((t.words[Math.min(base + k, t.words.length - 1)].start) * FPS) - win0);
  };
  return {s0: from - win0, end: to - win0, dur: to - from, tone, win0, at, seq};
};
export const useTiming = () => useContext(TCtx)!;

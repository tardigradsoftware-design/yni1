import {spring, SpringConfig} from 'remotion';
import {FPS} from './time';

export const SPR: Record<string, Partial<SpringConfig>> = {
  snappy: {damping: 18, stiffness: 260, mass: 0.7},
  soft: {damping: 22, stiffness: 120},
  bouncy: {damping: 9, stiffness: 180, mass: 0.8},
  heavy: {damping: 16, stiffness: 90, mass: 1.6},
  whip: {damping: 26, stiffness: 420, mass: 0.6},
};
export const spr = (f: number, at: number, cfg: keyof typeof SPR = 'snappy', durationInFrames?: number) =>
  spring({frame: f - at, fps: FPS, config: SPR[cfg], durationInFrames});

/** sıralı giriş: i. öğenin başlangıç karesi */
export const stagger = (start: number, i: number, gap = 3) => start + i * gap;

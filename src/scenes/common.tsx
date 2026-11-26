import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, Tone, fg} from '../brand/tokens';
import {PaperBG, InkBG, FloorGrid, Halftone, GiantWord} from '../lib/backgrounds';
import {Layer} from '../lib/camera';
import {Dust} from '../lib/fx';
import type {SceneCtx} from '../engine/ctx';

export type SceneFC<P = any> = React.FC<{ctx: SceneCtx; p: P}>;

/** Ton'a göre katmanlı zemin. variant: zemin dokusunun karakteri */
export const Backdrop: React.FC<{tone: Tone; variant?: 'plain' | 'floor' | 'halftone' | 'giant'; giant?: string; seed?: string; corner?: 'tr' | 'bl' | 'tl' | 'br'}> = ({tone, variant = 'plain', giant, seed = 'a', corner = 'tr'}) => (
  <>
    <Layer depth={0.15}>{tone === 'light' ? <PaperBG /> : <InkBG seed={seed} />}</Layer>
    {variant === 'floor' && <Layer depth={0.5}><FloorGrid color={tone === 'light' ? 'rgba(21,23,29,0.10)' : 'rgba(243,238,228,0.12)'} /></Layer>}
    {variant === 'halftone' && <Layer depth={0.3}><Halftone color={tone === 'light' ? C.ink : C.paper} corner={corner} opacity={tone === 'light' ? 0.1 : 0.08} /></Layer>}
    {variant === 'giant' && giant && <Layer depth={0.35}><GiantWord text={giant} color={tone === 'light' ? 'rgba(21,23,29,0.06)' : 'rgba(243,238,228,0.05)'} /></Layer>}
    {tone === 'dark' && <Layer depth={1.6}><Dust count={26} color={C.paper} opacity={0.18} seed={seed.length + 3} /></Layer>}
  </>
);

export const tc = (tone: Tone, c?: string) => (c === 'red' ? C.red : c === 'mute' ? (tone === 'light' ? '#7A7266' : 'rgba(243,238,228,0.55)') : c === 'inv' ? (tone === 'light' ? C.paper : C.ink) : fg(tone));

export const Center: React.FC<{children: React.ReactNode; top?: number; style?: React.CSSProperties}> = ({children, top, style}) => (
  <AbsoluteFill style={{alignItems: 'center', justifyContent: top === undefined ? 'center' : 'flex-start', paddingTop: top, paddingLeft: 72, paddingRight: 72, ...style}}>{children}</AbsoluteFill>
);

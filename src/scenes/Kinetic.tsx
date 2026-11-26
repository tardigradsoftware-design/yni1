import React from 'react';
import {useCurrentFrame} from 'remotion';
import type {Anchor} from '../engine/types';
import {Layer} from '../lib/camera';
import {display, serif, MaskUp, Marker, Scribble, Punch, Tag, TrackIn} from '../lib/type';
import {Backdrop, SceneFC, tc} from './common';
import {C, SAFE} from '../brand/tokens';
import {Shockwave} from '../lib/fx';

type Line = {text: string; at?: Anchor; spoken?: boolean; style?: 'display' | 'serif' | 'track'; size?: number; color?: 'fg' | 'red' | 'mute'; marker?: string; scribble?: {w: string; kind: 'under' | 'circle' | 'strike'}; punch?: boolean; indent?: number};
export type KineticP = {lines: Line[]; tag?: {text: string; at?: Anchor}; variant?: 'plain' | 'giant' | 'halftone' | 'floor'; giant?: string; align?: 'left' | 'center'; top?: number; impactAt?: Anchor};

/**
 * KİNETİK TİPOGRAFİ: satırlar kelime kelime, konuşma zamanında maskeyle girer.
 * spoken=false ise satır, çapasından itibaren sıralı (stagger) girer.
 */
export const Kinetic: SceneFC<KineticP> = ({ctx, p}) => {
  const f = useCurrentFrame();
  const align = p.align ?? 'left';
  let lastAt = ctx.s0;
  return (
    <>
      <Backdrop tone={ctx.tone} variant={p.variant ?? 'giant'} giant={p.giant} seed={p.lines[0].text} />
      {p.impactAt !== undefined && <Layer depth={0.8}><Shockwave at={ctx.at(p.impactAt)} x={540} y={820} color={ctx.tone === 'light' ? C.ink : C.red} size={1400} width={18} /></Layer>}
      <Layer depth={1}>
        <div style={{position: 'absolute', left: SAFE.x, right: SAFE.x, top: p.top ?? SAFE.top, bottom: p.top !== undefined ? undefined : 420, textAlign: align, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: align === 'center' ? 'center' : 'flex-start', gap: 6}}>
          {p.tag && <div style={{marginBottom: 34}}><MaskUp at={p.tag.at !== undefined ? ctx.at(p.tag.at) : ctx.s0}><Tag bg={C.red} color={C.paper}>{p.tag.text}</Tag></MaskUp></div>}
          {p.lines.map((l, li) => {
            const words = l.text.split(' ');
            const base = li === 0 && ctx.s0 === 0 ? -16 : l.at !== undefined ? ctx.at(l.at) : lastAt + 4;
            const times = l.at !== undefined && l.spoken !== false ? ctx.seq(l.at, words.length) : words.map((_, k) => base + k * 3);
            if (li === 0 && ctx.s0 === 0) times[0] = -16; // açılış karesi asla boş değil
            lastAt = times[times.length - 1];
            const size = l.size ?? 120;
            const st = l.style === 'serif' ? serif(size * 1.08, tc(ctx.tone, l.color)) : display(size, tc(ctx.tone, l.color));
            if (l.style === 'track') return <div key={li} style={{marginLeft: l.indent ?? 0}}><TrackIn text={l.text} at={base} style={display(size, tc(ctx.tone, l.color))} /></div>;
            return (
              <div key={li} style={{...st, display: 'flex', flexWrap: 'wrap', justifyContent: align === 'center' ? 'center' : 'flex-start', columnGap: '0.24em', marginLeft: l.indent ?? 0}}>
                {words.map((w, k) => {
                  const clean = w.replace(/[.,;:!?'"’]/g, '');
                  let inner: React.ReactNode = w;
                  if (l.marker && clean === l.marker) inner = <Marker at={times[k] + 6}>{w}</Marker>;
                  if (l.scribble && clean === l.scribble.w) inner = <Scribble at={times[k] + 6} kind={l.scribble.kind} color={C.red}>{inner}</Scribble>;
                  if (l.punch) inner = <Punch at={times[k]}>{inner}</Punch>;
                  return <MaskUp key={k} at={times[k]}>{inner}</MaskUp>;
                })}
              </div>
            );
          })}
        </div>
      </Layer>
      {f < 0 && null}
    </>
  );
};

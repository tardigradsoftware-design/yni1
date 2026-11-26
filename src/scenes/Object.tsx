import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate} from 'remotion';
import type {Anchor} from '../engine/types';
import {Layer} from '../lib/camera';
import {display, MaskUp, Tag, serif, BlurIn} from '../lib/type';
import {Backdrop, SceneFC, tc} from './common';
import {C, F, SAFE} from '../brand/tokens';
import {spr} from '../lib/motion';
import {prog, E} from '../lib/time';
import {Doc} from '../lib/objects/Document';
import {BankCard, IsoHouse, Parcel, Padlock, CalendarTile, CoinPile, Icon} from '../lib/objects/Things';
import {LightSweep, Shockwave} from '../lib/fx';

type Callout = {text: string; at: Anchor; side: 'l' | 'r'; y: number; strike?: boolean};
export type ObjectP = {
  object: {kind: 'card' | 'house' | 'parcel' | 'lock' | 'calendar' | 'doc' | 'coinStack'; props?: any};
  title?: {text: string; at?: Anchor; serif?: boolean; color?: 'fg' | 'red'}; kicker?: {text: string; at?: Anchor};
  callouts?: Callout[]; variant?: 'floor' | 'halftone' | 'plain'; objY?: number; enterFrom?: 'below' | 'above' | 'spin';
  impactAt?: Anchor; label?: string;
};

/** SİNEMATİK NESNE: büyük merkez obje, 3B eğimle giriş, süzülme, ışık süpürmesi, etiketli çağrılar */
export const ObjectHero: SceneFC<ObjectP> = ({ctx, p}) => {
  const f = useCurrentFrame();
  const e = spr(f, ctx.s0 + 2, 'heavy');
  const float = Math.sin(f / 22) * 10;
  const rx = interpolate(e, [0, 1], [p.enterFrom === 'above' ? -35 : 40, 6]);
  const ry = p.enterFrom === 'spin' ? interpolate(e, [0, 1], [-70, -8]) : interpolate(f, [ctx.s0, ctx.end], [-10, 8]);
  const ty = interpolate(e, [0, 1], [p.enterFrom === 'above' ? -500 : 520, 0]);
  const objY = p.objY ?? 980;
  const k = p.object.kind, op = p.object.props ?? {};
  const imp = p.impactAt !== undefined ? ctx.at(p.impactAt) : -999;
  const jolt = f >= imp && f < imp + 14 ? Math.sin((f - imp) * 1.8) * (14 - (f - imp)) * 1.4 : 0;
  const obj = (() => {
    switch (k) {
      case 'card': return <BankCard w={700} label={op.label} sweepAt={ctx.s0 + 14} />;
      case 'house': return <IsoHouse size={640} at={ctx.s0} />;
      case 'parcel': return <Parcel size={600} openAt={op.openAt !== undefined ? ctx.at(op.openAt) : undefined} label={op.label} />;
      case 'lock': return <Padlock size={360} closeAt={ctx.at(op.closeAt)} />;
      case 'calendar': return <CalendarTile n={op.n} label={op.label} size={420} at={ctx.s0 + 2} />;
      case 'doc': return <Doc w={660} title={op.title} kicker={op.kicker} lines={op.lines} at={ctx.s0} sweepAt={ctx.s0 + 16} stamp={op.stamp ? {text: op.stamp.text, at: ctx.at(op.stamp.at)} : undefined} tilt={-3} />;
      case 'coinStack': return <CoinPile at={ctx.s0 + 4} w={700} />;
    }
  })();
  return (
    <>
      <Backdrop tone={ctx.tone} variant={p.variant ?? 'floor'} seed={k} corner="tl" />
      {/* zemin gölgesi */}
      <Layer depth={0.8}>
        <div style={{position: 'absolute', left: 540 - 300, top: objY + 300, width: 600, height: 80, borderRadius: '50%', background: 'rgba(0,0,0,0.35)', filter: 'blur(30px)', opacity: e * (1 - float / 60)}} />
      </Layer>
      <Layer depth={1}>
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', top: objY - 960}}>
          <div style={{transform: `translateY(${ty + float}px) translateX(${jolt}px) skewY(${-ry * 0.18}deg) scale(${Math.max(0.15, Math.cos((ry * Math.PI) / 180))}, ${Math.max(0.2, Math.cos((rx * Math.PI) / 180))})`}}>{obj}</div>
        </AbsoluteFill>
        {imp > 0 && <Shockwave at={imp} x={540} y={objY} color={C.red} size={1100} />}
      </Layer>
      {/* başlık */}
      <Layer depth={1.1}>
        <div style={{position: 'absolute', left: SAFE.x, right: SAFE.x, top: 230}}>
          {p.kicker && <MaskUp at={p.kicker.at !== undefined ? ctx.at(p.kicker.at) : ctx.s0 + 2}><Tag bg={ctx.tone === 'light' ? C.ink : C.paper} color={ctx.tone === 'light' ? C.paper : C.ink} size={30}>{p.kicker.text}</Tag></MaskUp>}
          {p.title && (
            <div style={{marginTop: 26}}>
              <BlurIn at={p.title.at !== undefined ? ctx.at(p.title.at) : ctx.s0 + 6}>
                <div style={p.title.serif ? serif(104, tc(ctx.tone, p.title.color)) : display(92, tc(ctx.tone, p.title.color))}>{p.title.text}</div>
              </BlurIn>
            </div>
          )}
        </div>
      </Layer>
      {/* çağrı etiketleri (ön plan, daha fazla paralaks) */}
      <Layer depth={1.35}>
        {(p.callouts ?? []).map((c, i) => {
          const a = ctx.at(c.at);
          const s = spr(f, a, 'snappy');
          const line = prog(f, a, a + 10, E.out);
          const left = c.side === 'l';
          const sk = c.strike ? prog(f, a + 8, a + 18, E.inOut) : 0;
          return (
            <div key={i} style={{position: 'absolute', top: c.y, [left ? 'left' : 'right']: SAFE.x, display: 'flex', flexDirection: left ? 'row' : 'row-reverse', alignItems: 'center', opacity: s,
              transform: `translateX(${(1 - s) * (left ? -60 : 60)}px)`}}>
              <div style={{position: 'relative', padding: '18px 28px', borderRadius: 20, background: ctx.tone === 'light' ? C.ink : C.paper, color: ctx.tone === 'light' ? C.paper : C.ink,
                fontFamily: F.display, fontWeight: 800, fontSize: 46, whiteSpace: 'nowrap', boxShadow: '0 16px 36px rgba(0,0,0,0.25)'}}>
                {c.text}
                {c.strike && <div style={{position: 'absolute', left: 18, right: 18, top: '50%', height: 7, background: C.red, transform: `scaleX(${sk})`, transformOrigin: 'left', borderRadius: 4}} />}
              </div>
              <div style={{width: 90 * line, height: 4, background: ctx.tone === 'light' ? C.ink : C.paper}} />
              <div style={{width: 18, height: 18, borderRadius: 9, background: C.red, opacity: line}} />
            </div>
          );
        })}
      </Layer>
      {p.label && <div style={{position: 'absolute', right: SAFE.x, top: SAFE.top + 10, fontFamily: F.ui, fontWeight: 700, fontSize: 24, letterSpacing: 3, color: tc(ctx.tone, 'mute')}}>{p.label}</div>}
      {f < 0 && <LightSweep at={0} />}
      {f < 0 && <Icon name="check" />}
    </>
  );
};

import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate} from 'remotion';
import type {Anchor} from '../engine/types';
import {Layer} from '../lib/camera';
import {display, MaskUp, Tag, serif, LetterDrop, Counter, Scribble, BlurIn} from '../lib/type';
import {Backdrop, SceneFC, tc} from './common';
import {C, F, SAFE} from '../brand/tokens';
import {spr} from '../lib/motion';
import {prog, E} from '../lib/time';
import {Icon} from '../lib/objects/Things';
import {Shockwave, Burst} from '../lib/fx';

/* ---------- CHECKLIST / SÜREÇ ---------- */
type Item = {text: string; at: Anchor; icon?: React.ComponentProps<typeof Icon>['name']; sub?: string};
export type ChecklistP = {title?: string; titleAt?: Anchor; items: Item[]; numbered?: boolean; top?: number};
export const Checklist: SceneFC<ChecklistP> = ({ctx, p}) => {
  const f = useCurrentFrame();
  const times = p.items.map((it) => ctx.at(it.at));
  const active = times.reduce((acc, t, i) => (f >= t ? i : acc), -1);
  const top = p.top ?? SAFE.top;
  const rail = prog(f, times[0] - 4, times[times.length - 1] + 12, E.inOut);
  const dark = ctx.tone === 'dark';
  return (
    <>
      <Backdrop tone={ctx.tone} variant="halftone" corner="br" seed="list" />
      <Layer depth={1}>
        <div style={{position: 'absolute', left: SAFE.x, right: SAFE.x, top, bottom: 400, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
          {p.title && <MaskUp at={p.titleAt !== undefined ? ctx.at(p.titleAt) : ctx.s0 + 2}><div style={display(84, tc(ctx.tone))}>{p.title}</div></MaskUp>}
          <div style={{position: 'relative', marginTop: p.title ? 60 : 0, paddingLeft: 70}}>
            <div style={{position: 'absolute', left: 22, top: 20, width: 6, height: `calc(${rail * 100}% - 40px)`, background: C.red, borderRadius: 3}} />
            {p.items.map((it, i) => {
              const s = spr(f, times[i], 'snappy');
              const on = i === active;
              const done = i < active;
              return (
                <div key={i} style={{position: 'relative', marginBottom: 34, opacity: s * (done ? 0.55 : 1), transform: `translateX(${(1 - s) * 120}px) scale(${on ? 1 : 0.96})`, transformOrigin: 'left center'}}>
                  <div style={{position: 'absolute', left: -70, top: '50%', marginTop: -24, width: 48, height: 48, borderRadius: 24, background: on || done ? C.red : (dark ? C.ink3 : C.paper2),
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.ui, fontWeight: 900, fontSize: 24, color: C.paper}}>{done ? '✓' : p.numbered ? i + 1 : ''}</div>
                  <div style={{display: 'flex', alignItems: 'center', gap: 32, padding: '40px 40px', borderRadius: 34,
                    background: on ? (dark ? C.paper : C.ink) : dark ? 'rgba(243,238,228,0.07)' : 'rgba(21,23,29,0.06)',
                    boxShadow: on ? '0 30px 60px rgba(0,0,0,0.3)' : 'none'}}>
                    {it.icon && <div style={{width: 96, height: 96, borderRadius: 26, background: on ? C.red : 'transparent', border: on ? 'none' : `3px solid ${dark ? 'rgba(243,238,228,0.25)' : 'rgba(21,23,29,0.2)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
                      <Icon name={it.icon} size={58} color={on ? C.paper : tc(ctx.tone, 'mute')} />
                    </div>}
                    <div>
                      <div style={display(it.text.length > 24 ? 58 : 68, on ? (dark ? C.ink : C.paper) : tc(ctx.tone), {lineHeight: 1.02})}>{it.text}</div>
                      {it.sub && <div style={{fontFamily: F.ui, fontWeight: 600, fontSize: 32, marginTop: 8, color: on ? (dark ? '#5B574F' : 'rgba(243,238,228,0.7)') : tc(ctx.tone, 'mute')}}>{it.sub}</div>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Layer>
    </>
  );
};

/* ---------- VERSUS / SPLIT ---------- */
type Side = {kicker: string; title: string; mark?: 'x' | 'check'; markAt?: Anchor; at: Anchor};
export type VersusP = {a: Side; b: Side; vsAt?: Anchor};
export const Versus: SceneFC<VersusP> = ({ctx, p}) => {
  const f = useCurrentFrame();
  const ta = ctx.at(p.a.at), tb = ctx.at(p.b.at);
  const sa = spr(f, ta, 'heavy'), sb = spr(f, tb, 'heavy');
  const split = interpolate(f, [ctx.s0, ctx.end], [49, 51]);
  const half = (s: Side, top: boolean, sp: number) => {
    const mk = s.mark && s.markAt !== undefined ? spr(f, ctx.at(s.markAt), 'whip') : 0;
    const dark = top;
    return (
      <div style={{position: 'absolute', left: 0, right: 0, [top ? 'top' : 'bottom']: 0, height: `${top ? split : 100 - split}%`, background: dark ? C.ink : C.red, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: SAFE.x, right: SAFE.x, [top ? 'bottom' : 'top']: top ? 110 : 120, opacity: Math.min(1, sp * 1.6), transform: `translateX(${(1 - sp) * (top ? -1 : 1) * 700}px)`}}>
          <div style={{fontFamily: F.ui, fontWeight: 800, fontSize: 32, letterSpacing: 5, color: top ? 'rgba(243,238,228,0.6)' : 'rgba(255,255,255,0.75)'}}>{s.kicker}</div>
          <div style={display(104, C.paper, {marginTop: 12})}>{s.title}</div>
        </div>
        {s.mark && (
          <div style={{position: 'absolute', right: SAFE.x + 10, [top ? 'top' : 'bottom']: top ? 300 : 260, width: 170, height: 170, borderRadius: 85,
            background: s.mark === 'x' ? C.red : C.ink, border: `6px solid ${C.paper}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
            transform: `scale(${mk}) rotate(${(1 - mk) * -40}deg)`}}>
            <Icon name={s.mark === 'x' ? 'x' : 'check'} size={100} color={C.paper} stroke={13} />
          </div>
        )}
      </div>
    );
  };
  const vs = p.vsAt !== undefined ? spr(f, ctx.at(p.vsAt), 'bouncy') : spr(f, tb - 4, 'bouncy');
  return (
    <AbsoluteFill style={{background: C.ink}}>
      <Layer depth={1}>
        {half(p.a, true, sa)}
        {half(p.b, false, sb)}
        <div style={{position: 'absolute', left: 540 - 70, top: `calc(${split}% - 70px)`, width: 140, height: 140, borderRadius: 70, background: C.paper,
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.serif, fontStyle: 'italic', fontSize: 74, color: C.ink, transform: `scale(${vs})`,
          boxShadow: '0 20px 40px rgba(0,0,0,0.35)'}}>vs</div>
      </Layer>
    </AbsoluteFill>
  );
};

/* ---------- BÜYÜK SAYI ---------- */
export type BigNumberP = {value: string; at: Anchor; mode?: 'drop' | 'count'; countTo?: number; unit?: string; unitAt?: Anchor; kicker?: string; sub?: string; subAt?: Anchor; ring?: boolean};
export const BigNumber: SceneFC<BigNumberP> = ({ctx, p}) => {
  const f = useCurrentFrame();
  const a = ctx.at(p.at);
  const ua = p.unitAt !== undefined ? ctx.at(p.unitAt) : a + 10;
  const ring = prog(f, a, a + 30, E.out);
  const col = tc(ctx.tone);
  return (
    <>
      <Backdrop tone={ctx.tone} variant="plain" seed={p.value} />
      <Layer depth={0.6}>
        {p.ring !== false && (
          <svg width="1080" height="1920" style={{position: 'absolute'}}>
            {[0, 1, 2].map((i) => (
              <circle key={i} cx="540" cy="860" r={330 + i * 90} fill="none" stroke={ctx.tone === 'light' ? 'rgba(21,23,29,0.12)' : 'rgba(243,238,228,0.1)'} strokeWidth={3}
                strokeDasharray={`${ring * 2 * Math.PI * (330 + i * 90)} 99999`} transform={`rotate(${-90 + i * 40 + f * 0.3} 540 860)`} />
            ))}
          </svg>
        )}
      </Layer>
      <Layer depth={1}>
        <Shockwave at={a + 6} x={540} y={860} color={C.red} size={1200} width={14} />
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', top: -100}}>
          {p.kicker && <MaskUp at={ctx.s0 + 2}><Tag bg={C.red} color={C.paper}>{p.kicker}</Tag></MaskUp>}
          <div style={{height: 20}} />
          {p.mode === 'count' && p.countTo !== undefined
            ? <Counter to={p.countTo} at={a} style={display(380, col, {letterSpacing: -18})} />
            : <LetterDrop text={p.value} at={a} style={display(380, col, {letterSpacing: -18})} gap={2.5} />}
          {p.unit && <div style={{marginTop: -10}}><MaskUp at={ua}><div style={serif(130, C.red)}>{p.unit}</div></MaskUp></div>}
          {p.sub && <div style={{marginTop: 40, maxWidth: 860, textAlign: 'center'}}><BlurIn at={p.subAt !== undefined ? ctx.at(p.subAt) : ua + 8}><div style={display(54, tc(ctx.tone, 'mute'), {lineHeight: 1.1, letterSpacing: -1})}>{p.sub}</div></BlurIn></div>}
        </AbsoluteFill>
      </Layer>
    </>
  );
};

/* ---------- ALINTI / HÜKÜM ---------- */
export type QuoteP = {kicker?: string; pre?: string; key: string; post?: string; at: Anchor; keyAt?: Anchor; scribble?: 'under' | 'circle' | 'strike'};
export const PullQuote: SceneFC<QuoteP> = ({ctx, p}) => {
  const f = useCurrentFrame();
  const a = ctx.at(p.at);
  const ka = p.keyAt !== undefined ? ctx.at(p.keyAt) : a + 8;
  const q = spr(f, ctx.s0, 'soft');
  return (
    <>
      <Backdrop tone={ctx.tone} variant="halftone" corner="tl" seed="q" />
      <Layer depth={0.6}><div style={{position: 'absolute', left: 40, top: 160, ...serif(560, C.red), opacity: 0.9 * q, transform: `translateY(${(1 - q) * 80}px)`}}>“</div></Layer>
      <Layer depth={1}>
        <div style={{position: 'absolute', left: SAFE.x, right: SAFE.x, top: 560}}>
          {p.kicker && <div style={{marginBottom: 30}}><MaskUp at={ctx.s0 + 2}><Tag bg={ctx.tone === 'light' ? C.ink : C.paper} color={ctx.tone === 'light' ? C.paper : C.ink} size={30}>{p.kicker}</Tag></MaskUp></div>}
          {p.pre && <MaskUp at={a}><div style={serif(112, tc(ctx.tone))}>{p.pre}</div></MaskUp>}
          <div style={{marginTop: 14}}>
            <MaskUp at={ka}><Scribble at={ka + 8} kind={p.scribble ?? 'under'} color={C.red} width={10}><div style={display(150, tc(ctx.tone))}>{p.key}</div></Scribble></MaskUp>
          </div>
          {p.post && <div style={{marginTop: 30}}><MaskUp at={ka + 10}><div style={serif(96, tc(ctx.tone, 'mute'))}>{p.post}</div></MaskUp></div>}
        </div>
      </Layer>
      {f < 0 && <Burst at={0} x={0} y={0} colors={[]} />}
    </>
  );
};

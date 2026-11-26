import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate} from 'remotion';
import {getLength, getPointAtLength, evolvePath} from '@remotion/paths';
import type {Anchor} from '../engine/types';
import {Layer} from '../lib/camera';
import {display, MaskUp, Tag, serif, BlurIn} from '../lib/type';
import {Backdrop, SceneFC, tc} from './common';
import {C, F, SAFE} from '../brand/tokens';
import {spr} from '../lib/motion';
import {prog, E} from '../lib/time';
import {Phone, Row} from '../lib/objects/Phone';
import {Doc} from '../lib/objects/Document';
import {Coin, Icon, Padlock} from '../lib/objects/Things';
import {Burst, LightSweep, Shockwave} from '../lib/fx';

/* ---------- TELEFON AKIŞI (temsili arayüz) ---------- */
type Step = {label: string; at: Anchor; icon?: React.ComponentProps<typeof Icon>['name']; toggle?: boolean};
export type PhoneP = {header: string; steps: Step[]; banner?: {title: string; body: string; at: Anchor}; side?: 'l' | 'r'; title?: {text: string; at?: Anchor}};
export const PhoneFlow: SceneFC<PhoneP> = ({ctx, p}) => {
  const f = useCurrentFrame();
  const e = spr(f, ctx.s0, 'heavy');
  const times = p.steps.map((s) => ctx.at(s.at));
  const active = times.reduce((acc, t, i) => (f >= t ? i : acc), -1);
  const rotY = interpolate(e, [0, 1], [-38, -10]) + Math.sin(f / 30) * 2.5;
  const done = (active + 1) / p.steps.length;
  const ring = interpolate(f, [times[0] - 4, times[times.length - 1] + 14], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: E.inOut});
  const R = 120, CIRC = 2 * Math.PI * R;
  return (
    <>
      <Backdrop tone={ctx.tone} variant="floor" seed="phone" />
      <Layer depth={1}>
        <div style={{position: 'absolute', left: 540 - 300, top: 330, transform: `translateY(${(1 - e) * 900}px)`}}>
          <Phone w={600} rotY={rotY} tilt={-2}>
            <div style={{padding: '110px 34px 34px'}}>
              <div style={{fontFamily: F.ui, fontWeight: 700, fontSize: 22, letterSpacing: 3, color: C.mute}}>TEMSİLİ GÖRÜNÜM</div>
              <div style={display(60, C.ink, {marginTop: 8, marginBottom: 34})}>{p.header}</div>
              {p.steps.map((s, i) => {
                const sp = spr(f, times[i] - 8, 'snappy');
                const on = i === active;
                const ok = i < active || (i === active && f > times[i] + 10);
                const tap = prog(f, times[i], times[i] + 14, E.out);
                const tg = s.toggle ? spr(f, times[i] + 6, 'whip') : 0;
                return (
                  <div key={i} style={{position: 'relative', marginBottom: 20, opacity: Math.max(0.35, sp), transform: `translateY(${(1 - sp) * 30}px) scale(${on ? 1.03 : 1})`}}>
                    <Row active={on} style={{padding: '30px 28px'}}>
                      {s.icon && <Icon name={s.icon} size={56} color={on ? C.red : C.ink} />}
                      <div style={{fontFamily: F.ui, fontWeight: 800, fontSize: 44, flex: 1}}>{s.label}</div>
                      {s.toggle ? (
                        <div style={{width: 110, height: 62, borderRadius: 31, background: tg > 0.5 ? C.red : '#C9C2B4', position: 'relative'}}>
                          <div style={{position: 'absolute', top: 6, left: 6 + tg * 48, width: 50, height: 50, borderRadius: 25, background: '#fff', boxShadow: '0 2px 6px rgba(0,0,0,0.3)'}} />
                        </div>
                      ) : ok ? <Icon name="check" size={48} color={on ? C.paper : C.red} stroke={12} /> : null}
                    </Row>
                    {f >= times[i] && tap < 1 && <div style={{position: 'absolute', left: '50%', top: '50%', width: 100, height: 100, marginLeft: -50, marginTop: -50, borderRadius: 50,
                      border: `6px solid ${C.red}`, transform: `scale(${0.3 + tap * 1.6})`, opacity: 1 - tap}} />}
                  </div>
                );
              })}
              {/* ilerleme halkası: adımların tamamlanması (sayı yok) */}
              <div style={{display: 'flex', justifyContent: 'center', marginTop: 40}}>
                <svg width={300} height={300} viewBox="0 0 300 300">
                  <circle cx="150" cy="150" r={R} fill="none" stroke="#E4DDCF" strokeWidth="22" />
                  <circle cx="150" cy="150" r={R} fill="none" stroke={C.red} strokeWidth="22" strokeLinecap="round" strokeDasharray={`${ring * CIRC} ${CIRC}`} transform="rotate(-90 150 150)" />
                  <g transform="translate(100 100)" opacity={done >= 1 ? 1 : 0.25}><path d="M18 52 L40 74 L82 28" fill="none" stroke={done >= 1 ? C.red : '#B9B1A2'} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" /></g>
                </svg>
              </div>
            </div>
            {p.banner && (() => {
              const b = spr(f, ctx.at(p.banner.at), 'snappy');
              return (
                <div style={{position: 'absolute', left: 20, right: 20, bottom: 26, padding: 22, borderRadius: 28, background: C.ink, color: C.paper, display: 'flex', gap: 18, alignItems: 'center',
                  transform: `translateY(${(1 - b) * 260}px)`, boxShadow: '0 20px 40px rgba(0,0,0,0.35)'}}>
                  <div style={{width: 66, height: 66, borderRadius: 18, background: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Icon name="sms" size={42} /></div>
                  <div><div style={{fontFamily: F.ui, fontWeight: 800, fontSize: 30}}>{p.banner.title}</div><div style={{fontFamily: F.ui, fontWeight: 500, fontSize: 26, opacity: 0.75}}>{p.banner.body}</div></div>
                </div>
              );
            })()}
          </Phone>
        </div>
      </Layer>
      {p.title && (
        <Layer depth={1.1}>
          <div style={{position: 'absolute', left: SAFE.x, right: SAFE.x, top: 170, textAlign: 'center'}}>
            <BlurIn at={p.title.at !== undefined ? ctx.at(p.title.at) : ctx.s0 + 4}><div style={serif(96, tc(ctx.tone))}>{p.title.text}</div></BlurIn>
          </div>
        </Layer>
      )}
    </>
  );
};

/* ---------- BELGE + DAMGA ---------- */
export type DocP = {title: string; kicker?: string; lines: (string | null)[]; highlight?: {i: number; at: Anchor}; stamp?: {text: string; at: Anchor; color?: string}; signAt?: Anchor;
  head?: {text: string; at?: Anchor; serif?: boolean}; tilt?: number};
export const DocStamp: SceneFC<DocP> = ({ctx, p}) => {
  const f = useCurrentFrame();
  const e = spr(f, ctx.s0, 'heavy');
  const st = p.stamp ? ctx.at(p.stamp.at) : -999;
  const shake = f >= st && f < st + 10 ? Math.sin((f - st) * 2.2) * (10 - (f - st)) : 0;
  return (
    <>
      <Backdrop tone={ctx.tone} variant="halftone" corner="tr" seed="doc" />
      <Layer depth={0.7}>
        <div style={{position: 'absolute', left: 240, top: 620, transform: 'rotate(8deg)', opacity: 0.5}}><Doc w={600} title="" lines={[null, null, null, null]} /></div>
      </Layer>
      <Layer depth={1}>
        <div style={{position: 'absolute', left: 190, top: 480, transform: `translate(${shake}px, ${(1 - e) * 1000}px) rotate(${interpolate(e, [0, 1], [14, p.tilt ?? -3])}deg)`}}>
          <Doc w={700} title={p.title} kicker={p.kicker} lines={p.lines} at={ctx.s0 + 6}
            highlightLine={p.highlight ? {i: p.highlight.i, at: ctx.at(p.highlight.at)} : undefined}
            stamp={p.stamp ? {text: p.stamp.text, at: st, color: p.stamp.color} : undefined}
            signAt={p.signAt !== undefined ? ctx.at(p.signAt) : undefined} tilt={0} sweepAt={ctx.s0 + 20} />
        </div>
        {st > 0 && <Shockwave at={st} x={700} y={1250} color={C.red} size={700} />}
      </Layer>
      {p.head && (
        <Layer depth={1.25}>
          <div style={{position: 'absolute', left: SAFE.x, right: SAFE.x, top: 230}}>
            <MaskUp at={p.head.at !== undefined ? ctx.at(p.head.at) : ctx.s0 + 3}>
              <div style={p.head.serif ? serif(104, tc(ctx.tone)) : display(92, tc(ctx.tone))}>{p.head.text}</div>
            </MaskUp>
          </div>
        </Layer>
      )}
    </>
  );
};

/* ---------- PARA AKIŞI (metafor) ---------- */
export type MoneyP = {from: string; to: string; at: Anchor; arriveAt?: Anchor; direction?: 'down' | 'up'; title?: {text: string; at?: Anchor}; stamp?: {text: string; at: Anchor}; coins?: number};
export const MoneyFlow: SceneFC<MoneyP> = ({ctx, p}) => {
  const f = useCurrentFrame();
  const up = p.direction === 'up';
  const A = {x: 300, y: up ? 1240 : 600}, B = {x: 780, y: up ? 600 : 1240};
  const path = `M ${A.x} ${A.y} C ${A.x + 60} ${(A.y + B.y) / 2 - 380}, ${B.x - 60} ${(A.y + B.y) / 2 - 380}, ${B.x} ${B.y}`;
  const L = getLength(path);
  const a = ctx.at(p.at);
  const arrive = p.arriveAt !== undefined ? ctx.at(p.arriveAt) : a + 40;
  const draw = prog(f, a - 6, a + 14, E.inOut);
  const ev = evolvePath(draw, path);
  const n = p.coins ?? 6;
  const box = (label: string, pos: {x: number; y: number}, glow: boolean) => (
    <div style={{position: 'absolute', left: pos.x - 170, top: pos.y - 120, width: 340, height: 240, borderRadius: 40,
      background: glow ? C.red : ctx.tone === 'light' ? C.white : C.ink3, boxShadow: glow ? '0 0 0 10px rgba(229,72,59,0.25), 0 30px 60px rgba(0,0,0,0.35)' : '0 30px 60px rgba(0,0,0,0.3)',
      display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <div style={display(68, glow ? C.paper : tc(ctx.tone), {textAlign: 'center'})}>{label}</div>
    </div>
  );
  const got = f >= arrive;
  return (
    <>
      <Backdrop tone={ctx.tone} variant="plain" seed="money" />
      <Layer depth={0.9}>
        <svg width="1080" height="1920" style={{position: 'absolute'}}>
          <path d={path} fill="none" stroke={ctx.tone === 'light' ? 'rgba(21,23,29,0.25)' : 'rgba(243,238,228,0.25)'} strokeWidth={6} strokeDasharray="4 18" strokeLinecap="round" opacity={draw} />
          <path d={path} fill="none" stroke={C.red} strokeWidth={6} strokeLinecap="round" strokeDasharray={ev.strokeDasharray} strokeDashoffset={ev.strokeDashoffset} opacity={0.6} />
        </svg>
      </Layer>
      <Layer depth={1}>
        {Array.from({length: n}).map((_, i) => {
          const t0 = a + i * 4;
          const q = prog(f, t0, t0 + 26, E.inOut);
          if (q <= 0 || q >= 1) return null;
          const pt = getPointAtLength(path, q * L);
          return <div key={i} style={{position: 'absolute', left: pt.x - 80, top: pt.y - 80, transform: `scale(${0.8 + Math.sin(q * Math.PI) * 0.4})`}}><Coin size={160} spin={f * 9 + i * 40} /></div>;
        })}
        {box(p.from, A, false)}
        {box(p.to, B, got)}
        {got && <Burst at={arrive} x={B.x} y={B.y} colors={[C.red, '#E2B23C', C.paper]} />}
      </Layer>
      {p.title && (
        <Layer depth={1.2}>
          <div style={{position: 'absolute', left: SAFE.x, right: SAFE.x, top: up ? 200 : 260, textAlign: up ? 'center' : 'right'}}>
            <BlurIn at={p.title.at !== undefined ? ctx.at(p.title.at) : ctx.s0 + 4}><div style={serif(96, tc(ctx.tone))}>{p.title.text}</div></BlurIn>
          </div>
        </Layer>
      )}
      {p.stamp && (() => {
        const s = spr(f, ctx.at(p.stamp!.at), 'whip');
        return (
          <Layer depth={1.3}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 870, display: 'flex', justifyContent: 'center', opacity: Math.min(1, s * 2)}}>
              <div style={{transform: `rotate(-8deg) scale(${interpolate(s, [0, 1], [2.2, 1])})`, border: `10px solid ${C.red}`, borderRadius: 20, padding: '8px 34px', background: ctx.tone === 'light' ? 'rgba(243,238,228,0.9)' : 'rgba(21,23,29,0.85)',
                ...display(96, C.red, {letterSpacing: 2})}}>{p.stamp!.text}</div>
            </div>
          </Layer>
        );
      })()}
    </>
  );
};

/* ---------- KİLİT / ÇÖZÜM ---------- */
export type LockP = {closeAt: Anchor; title?: {text: string; at?: Anchor}; sub?: {text: string; at: Anchor}; ring?: string};
export const LockResolve: SceneFC<LockP> = ({ctx, p}) => {
  const f = useCurrentFrame();
  const c = ctx.at(p.closeAt);
  const e = spr(f, ctx.s0, 'bouncy');
  const glow = prog(f, c, c + 20, E.out);
  return (
    <>
      <Backdrop tone={ctx.tone} variant="floor" seed="lock" />
      <Layer depth={0.8}>
        <div style={{position: 'absolute', left: 540 - 380, top: 900 - 380, width: 760, height: 760, borderRadius: '50%', background: `radial-gradient(circle, rgba(229,72,59,${0.35 * glow}), transparent 65%)`}} />
      </Layer>
      <Layer depth={1}>
        <Shockwave at={c + 2} x={540} y={930} color={C.red} size={1000} width={16} />
        <div style={{position: 'absolute', left: 540 - 190, top: 700, transform: `scale(${e}) translateY(${(1 - e) * 200}px)`}}><Padlock size={380} closeAt={c} color={ctx.tone === 'light' ? C.ink : C.paper} /></div>
      </Layer>
      <Layer depth={1.2}>
        <div style={{position: 'absolute', left: SAFE.x, right: SAFE.x, top: 260, textAlign: 'center'}}>
          {p.title && <MaskUp at={p.title.at !== undefined ? ctx.at(p.title.at) : ctx.s0 + 4}><div style={display(100, tc(ctx.tone))}>{p.title.text}</div></MaskUp>}
          {p.sub && <div style={{marginTop: 16}}><BlurIn at={ctx.at(p.sub.at)}><div style={serif(84, C.red)}>{p.sub.text}</div></BlurIn></div>}
        </div>
      </Layer>
      {f < 0 && <LightSweep at={0} />}
    </>
  );
};

/* ---------- CTA: YORUM ANAHTAR KELİMESİ ---------- */
export type CtaP = {keyword: string; at: Anchor; promise: string; promiseAt: Anchor; icon?: React.ComponentProps<typeof Icon>['name']};
export const Cta: SceneFC<CtaP> = ({ctx, p}) => {
  const f = useCurrentFrame();
  const a = ctx.at(p.at);
  const typed = Math.max(0, Math.min(p.keyword.length, Math.floor((f - a) / 2.2)));
  const sent = a + p.keyword.length * 2.2 + 8;
  const press = spr(f, sent, 'whip');
  const reply = spr(f, ctx.at(p.promiseAt), 'snappy');
  const box = spr(f, ctx.s0, 'heavy');
  const dark = ctx.tone === 'dark';
  return (
    <>
      <Backdrop tone={ctx.tone} variant="giant" giant={p.keyword} seed="cta" />
      <Layer depth={1}>
        <div style={{position: 'absolute', left: SAFE.x, right: SAFE.x, top: 470}}>
          <MaskUp at={ctx.s0 + 2}><div style={serif(120, tc(ctx.tone))}>Yorumlara yaz</div></MaskUp>
        </div>
        {/* yorum alanı (platformdan bağımsız) */}
        <div style={{position: 'absolute', left: SAFE.x, right: SAFE.x, top: 660, transform: `translateY(${(1 - box) * 400}px)`, opacity: box}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 24, padding: '30px 30px 30px 40px', borderRadius: 60, background: dark ? C.paper : C.white, boxShadow: '0 40px 80px rgba(0,0,0,0.3)'}}>
            <div style={{flex: 1, ...display(150, C.red, {letterSpacing: -4, lineHeight: 1, whiteSpace: 'nowrap'})}}>
              {p.keyword.slice(0, typed)}
              <span style={{display: 'inline-block', width: 10, height: 120, marginLeft: 6, background: C.ink, verticalAlign: 'middle', opacity: typed < p.keyword.length && Math.floor(f / 8) % 2 === 0 ? 1 : 0}} />
            </div>
            <div style={{width: 130, height: 130, borderRadius: 65, background: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 - Math.sin(press * Math.PI) * 0.18})`}}>
              <Icon name="arrow" size={70} color={C.paper} />
            </div>
          </div>
        </div>
        <Burst at={sent} x={860} y={730} colors={[C.red, C.marker, dark ? C.paper : C.ink]} count={18} spread={260} />
        {/* yanıt balonu: senaryodaki vaat */}
        <div style={{position: 'absolute', right: SAFE.x, left: 250, top: 980, opacity: reply, transform: `translateY(${(1 - reply) * 80}px) scale(${0.9 + 0.1 * reply})`, transformOrigin: 'right top'}}>
          <div style={{padding: '34px 40px', borderRadius: '44px 44px 8px 44px', background: C.red, color: C.paper, boxShadow: '0 30px 60px rgba(0,0,0,0.3)', display: 'flex', gap: 24, alignItems: 'center'}}>
            <Icon name={p.icon ?? 'chat'} size={64} color={C.paper} />
            <div style={display(54, C.paper, {lineHeight: 1.05, letterSpacing: -1})}>{p.promise}</div>
          </div>
        </div>
      </Layer>
    </>
  );
};

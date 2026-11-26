import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import type {Plan, PlannedScene, Timing, CamPreset} from './types';
import {TRANSITIONS} from '../lib/transitions';
import {Camera, CamKey} from '../lib/camera';
import {Grain, Vignette} from '../lib/fx';
import {Captions, CapZone} from '../lib/captions';
import {SfxTrack} from '../lib/sfx';
import {Mascot} from '../lib/mascot/Mascot';
import {makeCtx, TimingProvider} from './ctx';
import {SCENES} from '../scenes';
import {ensureFonts} from '../brand/fonts';
import {C, F} from '../brand/tokens';
import {E, prog} from '../lib/time';

const camKeys = (c: CamPreset, a: number, b: number): CamKey[] => {
  switch (c) {
    case 'pushIn': return [{f: a, z: 1}, {f: b, z: 1.045, ease: E.inOut}];
    case 'pullOut': return [{f: a, z: 1.06}, {f: b, z: 1, ease: E.out}];
    case 'driftL': return [{f: a, x: 18, z: 1.02}, {f: b, x: -18, z: 1.03}];
    case 'driftR': return [{f: a, x: -18, z: 1.02}, {f: b, x: 18, z: 1.03}];
    case 'riseUp': return [{f: a, y: 50, z: 1.02}, {f: b, y: -20, z: 1.03}];
    case 'sinkDown': return [{f: a, y: -40, z: 1.0}, {f: b, y: 20, z: 1.04}];
    case 'orbit': return [{f: a, x: -14, r: -0.6, z: 1.02}, {f: (a + b) / 2, x: 0, r: 0, z: 1.035}, {f: b, x: 14, r: 0.6, z: 1.02}];
    default: return [{f: a, z: 1}, {f: b, z: 1.02}];
  }
};

const SceneWindow: React.FC<{s: PlannedScene; next?: PlannedScene; t: Timing}> = ({s, next, t}) => {
  const hin = Math.floor(TRANSITIONS[s.transitionIn].dur / 2);
  const hout = next ? Math.ceil(TRANSITIONS[next.transitionIn].dur / 2) : 0;
  const win0 = s.from - hin;
  const len = s.to + hout - win0;
  const ctx = makeCtx(t, win0, s.from, s.to, s.tone);
  const Comp = SCENES[s.key];
  if (!Comp) throw new Error(`Sahne yok: ${s.key}`);
  return (
    <Sequence from={win0} durationInFrames={len} name={`${s.idx}:${s.key}`}>
      <Wrapped s={s} next={next} hin={hin} hout={hout} ctx={ctx}><Comp ctx={ctx} p={s.props as any} /></Wrapped>
    </Sequence>
  );
};

const Wrapped: React.FC<{s: PlannedScene; next?: PlannedScene; hin: number; hout: number; ctx: ReturnType<typeof makeCtx>; children: React.ReactNode}> = ({s, next, hin, hout, ctx, children}) => {
  const f = useCurrentFrame();
  let node = <Camera keys={camKeys(s.camera, ctx.s0, ctx.end)}>{children}</Camera>;
  const Tin = TRANSITIONS[s.transitionIn];
  if (Tin.C && f < ctx.s0 + hin) {
    const p = prog(f, ctx.s0 - hin, ctx.s0 + hin, (x) => x);
    node = <Tin.C p={p} dir="entering" dur={Tin.dur}>{node}</Tin.C>;
  }
  if (next) {
    const Tn = TRANSITIONS[next.transitionIn];
    if (Tn.C && f >= ctx.end - hout) {
      const p = prog(f, ctx.end - hout, ctx.end + hout, (x) => x);
      node = <Tn.C p={p} dir="exiting" dur={Tn.dur}>{node}</Tn.C>;
    }
  }
  return <AbsoluteFill style={{overflow: 'hidden'}}>{node}</AbsoluteFill>;
};

export const HoldSign: React.FC<{text: string; size: number}> = ({text, size}) => (
  <div style={{padding: `${size * 0.05}px ${size * 0.1}px`, background: C.paper, border: `${size * 0.02}px solid ${C.ink}`, borderRadius: size * 0.05,
    fontFamily: F.display, fontWeight: 800, fontSize: size * 0.2, color: C.red, whiteSpace: 'nowrap', boxShadow: '0 10px 20px rgba(0,0,0,0.25)'}}>{text}</div>
);

export const Video: React.FC<{plan: Plan; timing: Timing}> = ({plan, timing}) => {
  ensureFonts();
  const zones: CapZone[] = plan.scenes.map((s) => ({from: s.from, to: s.to, slot: s.caption, tone: s.tone}));
  return (
    <TimingProvider t={timing}>
      <AbsoluteFill lang="tr" style={{background: C.ink}}>
        {plan.scenes.map((s, i) => <SceneWindow key={i} s={s} next={plan.scenes[i + 1]} t={timing} />)}
        {plan.mascot.map((m, i) => (
          <Mascot key={i} {...m} hold={m.holdText ? <HoldSign text={m.holdText} size={m.size ?? 260} /> : undefined} />
        ))}
        <Vignette strength={0.28} />
        <Grain opacity={0.06} />
        <Captions words={plan.words} zones={zones} emphasis={plan.emphasis} />
        <Audio src={staticFile(plan.audio)} />
        <SfxTrack cues={plan.sfx} />
      </AbsoluteFill>
    </TimingProvider>
  );
};

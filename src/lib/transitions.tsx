import React from 'react';
import {AbsoluteFill} from 'remotion';
import {slide} from '@remotion/transitions/slide';
import {flip} from '@remotion/transitions/flip';
import {iris} from '@remotion/transitions/iris';
import {C} from '../brand/tokens';
import {E} from './time';

export type TKind = 'cut' | 'bandWipe' | 'zoomThrough' | 'whipPan' | 'shutter' | 'slideUp' | 'flip' | 'iris' | 'splitOpen';
type P = {p: number; dir: 'entering' | 'exiting'; children: React.ReactNode; dur: number; color?: string};

const blurSvg = (id: string, x: number, y = 0) => (
  <svg width="0" height="0" style={{position: 'absolute'}}><filter id={id} x="-30%" y="-10%" width="160%" height="120%"><feGaussianBlur stdDeviation={`${x} ${y}`} /></filter></svg>
);

const BandWipe: React.FC<P> = ({p, dir, children, color = C.red}) => {
  if (dir === 'exiting') return <AbsoluteFill style={{transform: `translateX(${-E.in(p) * 12}%)`}}>{children}</AbsoluteFill>;
  const e = E.inOut(p);
  const edge = -30 + e * 160; // % konum, eğik kenar
  const poly = (o: number) => `polygon(0% 0%, ${edge + o}% 0%, ${edge + o - 30}% 100%, 0% 100%)`;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: color, clipPath: poly(6)}} />
      <AbsoluteFill style={{clipPath: poly(0)}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

const ZoomThrough: React.FC<P> = ({p, dir, children}) => {
  if (dir === 'exiting') {
    const e = E.in(p);
    return <AbsoluteFill style={{transform: `scale(${1 + e * 1.6})`, opacity: 1 - E.in(Math.min(1, p * 1.4)), filter: `blur(${e * 18}px)`}}>{children}</AbsoluteFill>;
  }
  const e = E.out(p);
  return <AbsoluteFill style={{transform: `scale(${0.72 + e * 0.28})`, opacity: Math.min(1, p * 2), filter: `blur(${(1 - e) * 14}px)`}}>{children}</AbsoluteFill>;
};

const WhipPan: React.FC<P> = ({p, dir, children}) => {
  const id = `wp-${dir}`;
  const v = Math.sin(p * Math.PI); // hız profili
  const e = E.snap(p);
  const x = dir === 'exiting' ? -e * 100 : 100 - e * 100;
  return (
    <AbsoluteFill style={{transform: `translateX(${x}%)`, filter: `url(#${id})`}}>
      {blurSvg(id, v * 36)}
      {children}
    </AbsoluteFill>
  );
};

const Shutter: React.FC<P> = ({p, dir, children, color = C.red}) => {
  if (dir === 'exiting') return <AbsoluteFill>{children}</AbsoluteFill>;
  const n = 6;
  return (
    <AbsoluteFill>
      {Array.from({length: n}).map((_, i) => {
        const q = Math.min(1, Math.max(0, (p - i * 0.035) / (1 - n * 0.035)));
        const e = E.inOut(q);
        const top = (i / n) * 100, h = 100 / n;
        return (
          <React.Fragment key={i}>
            <AbsoluteFill style={{clipPath: `inset(${top}% ${100 - e * 100}% ${100 - top - h}% 0%)`}}>{children}</AbsoluteFill>
            {e > 0 && e < 1 && <AbsoluteFill style={{clipPath: `inset(${top}% ${100 - Math.min(100, e * 100 + 2.5)}% ${100 - top - h}% ${e * 100}%)`, background: color}} />}
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};

const SplitOpen: React.FC<P> = ({p, dir, children}) => {
  if (dir === 'entering') return <AbsoluteFill style={{transform: `scale(${1.08 - 0.08 * E.out(p)})`}}>{children}</AbsoluteFill>;
  const e = E.inOut(p);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{clipPath: 'inset(0 0 50% 0)', transform: `translateY(${-e * 55}%)`}}>{children}</AbsoluteFill>
      <AbsoluteFill style={{clipPath: 'inset(50% 0 0 0)', transform: `translateY(${e * 55}%)`}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

const official = (pres: {component: React.ComponentType<any> | ((x: any) => React.ReactNode); props: Record<string, unknown>}): React.FC<P> =>
  ({p, dir, children, dur}) => {
    const Comp = pres.component as React.ComponentType<any>;
    return <Comp presentationProgress={E.inOut(p)} presentationDirection={dir} passedProps={pres.props} presentationDurationInFrames={dur}>{children}</Comp>;
  };

export const TRANSITIONS: Record<TKind, {C: React.FC<P> | null; dur: number; sfx?: string; overlapsTone?: boolean}> = {
  cut: {C: null, dur: 0},
  bandWipe: {C: BandWipe, dur: 14, sfx: 'swipe'},
  zoomThrough: {C: ZoomThrough, dur: 12, sfx: 'whoosh'},
  whipPan: {C: WhipPan, dur: 10, sfx: 'whoosh'},
  shutter: {C: Shutter, dur: 16, sfx: 'swipe'},
  slideUp: {C: official(slide({direction: 'from-bottom'})), dur: 12, sfx: 'swipe'},
  flip: {C: official(flip({direction: 'from-right'})), dur: 16, sfx: 'whoosh'},
  iris: {C: official(iris({width: 1080, height: 1920})), dur: 14, sfx: 'pop'},
  splitOpen: {C: SplitOpen, dur: 14, sfx: 'whoosh'},
};

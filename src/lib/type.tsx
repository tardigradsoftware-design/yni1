import React from 'react';
import {useCurrentFrame, interpolate} from 'remotion';
import {evolvePath} from '@remotion/paths';
import {F, C} from '../brand/tokens';
import {prog, E, hash} from './time';
import {spr} from './motion';

type TS = React.CSSProperties;
export const display = (size: number, color: string, extra: TS = {}): TS => ({fontFamily: F.display, fontWeight: 800, fontSize: size, lineHeight: 0.92, letterSpacing: -size * 0.035, color, ...extra});
export const serif = (size: number, color: string, extra: TS = {}): TS => ({fontFamily: F.serif, fontStyle: 'italic', fontWeight: 400, fontSize: size, lineHeight: 1, letterSpacing: -size * 0.01, color, ...extra});

/** Maskeli yükselme: metin kendi satır kutusunun altından çıkar */
export const MaskUp: React.FC<{at: number; children: React.ReactNode; dist?: number; dur?: number; style?: TS; exitAt?: number}> = ({at, children, dist = 1.05, dur = 14, style, exitAt}) => {
  const f = useCurrentFrame();
  const p = prog(f, at, at + dur, E.out);
  const x = exitAt !== undefined ? prog(f, exitAt, exitAt + 10, E.in) : 0;
  return (
    <span style={{display: 'inline-block', overflow: 'hidden', verticalAlign: 'bottom', paddingBottom: '0.08em', marginBottom: '-0.08em', ...style}}>
      <span style={{display: 'inline-block', transform: `translateY(${(1 - p) * dist * 100 - x * 100}%)`}}>{children}</span>
    </span>
  );
};

/** Kelime kelime: her kelime kendi zamanında maskeyle girer */
export const WordsUp: React.FC<{words: {w: string; at: number}[]; style: TS; hl?: Record<string, TS>; gap?: number}> = ({words, style, hl = {}, gap = 0.26}) => (
  <div style={{...style, display: 'flex', flexWrap: 'wrap', columnGap: `${gap}em`}}>
    {words.map((x, i) => (
      <MaskUp key={i} at={x.at}><span style={hl[x.w.replace(/[.,;:!?'"’]/g, '')] ?? {}}>{x.w}</span></MaskUp>
    ))}
  </div>
);

/** Harf yağmuru: anahtar kelime için tek tek düşen harfler (overshoot) */
export const LetterDrop: React.FC<{text: string; at: number; style: TS; gap?: number; from?: number}> = ({text, at, style, gap = 1.6, from = -0.9}) => {
  const f = useCurrentFrame();
  return (
    <div style={{...style, display: 'flex'}}>
      {[...text].map((ch, i) => {
        const p = spr(f, at + i * gap, 'bouncy');
        return <span key={i} style={{display: 'inline-block', transform: `translateY(${(1 - p) * from * 100}%) rotate(${(1 - p) * (hash(i) - 0.5) * 30}deg)`, opacity: Math.min(1, p * 3), whiteSpace: 'pre'}}>{ch}</span>;
      })}
    </div>
  );
};

/** Harf aralığı daralarak oturma */
export const TrackIn: React.FC<{text: string; at: number; style: TS; from?: number}> = ({text, at, style, from = 0.5}) => {
  const f = useCurrentFrame();
  const p = prog(f, at, at + 22, E.out);
  const base = Number(style.letterSpacing ?? 0);
  return <div style={{...style, letterSpacing: `calc(${base}px + ${(1 - p) * from}em)`, opacity: p, filter: `blur(${(1 - p) * 10}px)`}}>{text}</div>;
};

/** Fosforlu kalem: arkadan soldan sağa çizilir */
export const Marker: React.FC<{at: number; children: React.ReactNode; color?: string; dur?: number; skew?: number}> = ({at, children, color = C.marker, dur = 10, skew = -2}) => {
  const f = useCurrentFrame();
  const p = prog(f, at, at + dur, E.inOut);
  return (
    <span style={{position: 'relative', display: 'inline-block'}}>
      <span style={{position: 'absolute', left: '-0.08em', right: '-0.08em', top: '18%', bottom: '4%', background: color, transformOrigin: 'left center',
        transform: `scaleX(${p}) skewX(${skew}deg) rotate(-1deg)`, borderRadius: '0.12em', zIndex: 0}} />
      <span style={{position: 'relative', zIndex: 1, color: p > 0.4 ? C.ink : undefined}}>{children}</span>
    </span>
  );
};

/** El çizimi alt çizgi / daire / üstünü çizme — SVG path evolve */
const SCRIBBLE = {
  under: 'M5 30 C 120 18, 260 26, 395 14',
  circle: 'M200 8 C 330 6, 396 40, 390 70 C 382 108, 260 124, 170 118 C 70 112, 6 92, 12 58 C 18 22, 110 6, 230 14',
  strike: 'M4 40 C 140 34, 260 44, 396 36',
};
export const Scribble: React.FC<{at: number; kind?: keyof typeof SCRIBBLE; color?: string; width?: number; dur?: number; children: React.ReactNode}> = ({at, kind = 'under', color = C.red, width = 9, dur = 12, children}) => {
  const f = useCurrentFrame();
  const p = prog(f, at, at + dur, E.inOut);
  const d = SCRIBBLE[kind];
  const ev = evolvePath(p, d);
  const box = kind === 'circle' ? {left: '-14%', top: '-28%', width: '128%', height: '156%'} : kind === 'under' ? {left: '-3%', top: '78%', width: '106%', height: '40%'} : {left: '-4%', top: '20%', width: '108%', height: '60%'};
  return (
    <span style={{position: 'relative', display: 'inline-block'}}>
      {children}
      <svg viewBox={kind === 'circle' ? '0 0 400 128' : '0 0 400 50'} preserveAspectRatio="none" style={{position: 'absolute', ...box, overflow: 'visible', pointerEvents: 'none'}}>
        <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={ev.strokeDasharray} strokeDashoffset={ev.strokeDashoffset} vectorEffect="non-scaling-stroke" />
      </svg>
    </span>
  );
};

/** Sayaç: tr-TR biçiminde artan sayı */
export const Counter: React.FC<{from?: number; to: number; at: number; dur?: number; style: TS; prefix?: string; suffix?: string}> = ({from = 0, to, at, dur = 24, style, prefix = '', suffix = ''}) => {
  const f = useCurrentFrame();
  const p = prog(f, at, at + dur, E.out);
  const v = Math.round(from + (to - from) * p);
  return <div style={{...style, fontVariantNumeric: 'tabular-nums'}}>{prefix}{v.toLocaleString('tr-TR')}{suffix}</div>;
};

/** Ölçek darbesi: kelime vurgusu (anticipation → punch → settle) */
export const Punch: React.FC<{at: number; children: React.ReactNode; amount?: number}> = ({at, children, amount = 0.14}) => {
  const f = useCurrentFrame();
  const t = f - at;
  const s = t < 0 ? 1 : t < 3 ? 1 - amount * 0.3 * (t / 3) : 1 + amount * Math.exp(-(t - 3) / 5) * Math.cos((t - 3) / 3);
  return <span style={{display: 'inline-block', transform: `scale(${s})`}}>{children}</span>;
};

/** Ana satır giriş/çıkışı: bulanıklıktan netleşme + kayma */
export const BlurIn: React.FC<{at: number; children: React.ReactNode; y?: number; style?: TS}> = ({at, children, y = 30, style}) => {
  const f = useCurrentFrame();
  const p = prog(f, at, at + 16, E.out);
  return <div style={{opacity: p, transform: `translateY(${(1 - p) * y}px)`, filter: `blur(${(1 - p) * 12}px)`, ...style}}>{children}</div>;
};

export const Tag: React.FC<{children: React.ReactNode; bg: string; color: string; size?: number; style?: TS}> = ({children, bg, color, size = 32, style}) => (
  <span style={{display: 'inline-flex', alignItems: 'center', gap: 12, fontFamily: F.ui, fontWeight: 800, fontSize: size, letterSpacing: size * 0.12, textTransform: 'uppercase',
    padding: `${size * 0.32}px ${size * 0.6}px`, borderRadius: 999, background: bg, color, ...style}}>{children}</span>
);

export const useAppear = (at: number, cfg: 'snappy' | 'soft' | 'bouncy' | 'heavy' | 'whip' = 'snappy') => {
  const f = useCurrentFrame();
  return spr(f, at, cfg);
};
export {interpolate};

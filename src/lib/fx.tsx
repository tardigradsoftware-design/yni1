import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate} from 'remotion';
import {noise2D} from '@remotion/noise';
import {prog, E, hash} from './time';

/** Film grenı: feTurbulence, her 2 karede tohum değişir (deterministik) */
export const Grain: React.FC<{opacity?: number}> = ({opacity = 0.07}) => {
  const f = useCurrentFrame();
  const seed = Math.floor(f / 2) % 97;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity, mixBlendMode: 'overlay'}}>
      <svg width="100%" height="100%">
        <filter id={`g${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#g${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

export const Vignette: React.FC<{strength?: number}> = ({strength = 0.45}) => (
  <AbsoluteFill style={{pointerEvents: 'none', background: `radial-gradient(ellipse 75% 60% at 50% 45%, transparent 55%, rgba(0,0,0,${strength}) 100%)`}} />
);

/** Yatay yön hareket bulanıklığı (SVG, yönlü) — hızlı kamera/obje geçişlerinde */
export const MotionBlurX: React.FC<{amount: number; id: string; children: React.ReactNode}> = ({amount, id, children}) => {
  const a = Math.min(40, Math.abs(amount));
  if (a < 0.5) return <>{children}</>;
  return (
    <AbsoluteFill style={{filter: `url(#mb-${id})`}}>
      <svg width="0" height="0" style={{position: 'absolute'}}>
        <filter id={`mb-${id}`} x="-20%" y="-5%" width="140%" height="110%">
          <feGaussianBlur stdDeviation={`${a} 0`} />
        </filter>
      </svg>
      {children}
    </AbsoluteFill>
  );
};

/** Parlak ışık süpürmesi — kart/doküman yüzeyinde tek geçiş */
export const LightSweep: React.FC<{at: number; dur?: number; angle?: number; opacity?: number; radius?: number}> = ({at, dur = 22, angle = 115, opacity = 0.5, radius = 0}) => {
  const f = useCurrentFrame();
  const p = prog(f, at, at + dur, E.inOut);
  if (p <= 0 || p >= 1) return null;
  const pos = interpolate(p, [0, 1], [-60, 160]);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', borderRadius: radius, overflow: 'hidden', mixBlendMode: 'screen',
      background: `linear-gradient(${angle}deg, transparent ${pos - 18}%, rgba(255,255,255,${opacity}) ${pos}%, transparent ${pos + 18}%)`}} />
  );
};

/** Darbe halkası */
export const Shockwave: React.FC<{at: number; x: number; y: number; color: string; size?: number; width?: number}> = ({at, x, y, color, size = 520, width = 10}) => {
  const f = useCurrentFrame();
  const p = prog(f, at, at + 18, E.out);
  if (f < at || p >= 1) return null;
  const d = size * p;
  return <div style={{position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', border: `${width * (1 - p) + 1}px solid ${color}`, opacity: 1 - p}} />;
};

/** Deterministik toz/parçacık alanı (gürültü ile süzülme) */
export const Dust: React.FC<{count?: number; color?: string; seed?: number; area?: [number, number, number, number]; size?: number; opacity?: number}> = ({count = 40, color = '#fff', seed = 1, area = [0, 0, 1080, 1920], size = 4, opacity = 0.35}) => {
  const f = useCurrentFrame();
  const [x0, y0, w, h] = area;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {Array.from({length: count}).map((_, i) => {
        const bx = x0 + hash(seed * 100 + i) * w, by = y0 + hash(seed * 200 + i) * h;
        const nx = noise2D(`dx${seed}`, i * 0.37, f * 0.006) * 60;
        const ny = noise2D(`dy${seed}`, i * 0.53, f * 0.006) * 60 - f * 0.25 * hash(i + 9);
        const s = size * (0.4 + hash(seed * 300 + i));
        const tw = 0.5 + 0.5 * noise2D(`t${seed}`, i, f * 0.03);
        return <div key={i} style={{position: 'absolute', left: bx + nx, top: ((by + ny - y0 + h * 10) % h) + y0, width: s, height: s, borderRadius: '50%', background: color, opacity: opacity * tw}} />;
      })}
    </AbsoluteFill>
  );
};

/** Patlama parçacıkları (konfeti/kıvılcım) — tek seferlik */
export const Burst: React.FC<{at: number; x: number; y: number; colors: string[]; count?: number; spread?: number; seed?: number}> = ({at, x, y, colors, count = 22, spread = 380, seed = 3}) => {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < 0 || t > 40) return null;
  return (
    <>
      {Array.from({length: count}).map((_, i) => {
        const ang = hash(seed + i) * Math.PI * 2;
        const sp = spread * (0.45 + hash(seed * 7 + i) * 0.55);
        const p = E.out(Math.min(1, t / 34));
        const px = x + Math.cos(ang) * sp * p, py = y + Math.sin(ang) * sp * p + t * t * 0.12;
        const sz = 10 + hash(seed * 11 + i) * 16;
        return <div key={i} style={{position: 'absolute', left: px, top: py, width: sz, height: sz * (i % 3 === 0 ? 0.4 : 1), borderRadius: i % 2 ? 3 : '50%',
          background: colors[i % colors.length], opacity: 1 - Math.max(0, (t - 24) / 16), transform: `rotate(${t * 12 * (hash(i) - 0.5)}deg)`}} />;
      })}
    </>
  );
};

/** Hız çizgileri — ani hareket vurgusu */
export const SpeedLines: React.FC<{at: number; dur?: number; color?: string; dir?: 1 | -1; seed?: number}> = ({at, dur = 12, color = '#fff', dir = 1, seed = 5}) => {
  const f = useCurrentFrame();
  const p = prog(f, at, at + dur, E.out);
  if (f < at || p >= 1) return null;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {Array.from({length: 14}).map((_, i) => {
        const y = 200 + hash(seed + i) * 1400, len = 180 + hash(seed * 3 + i) * 420;
        const x = dir > 0 ? interpolate(p, [0, 1], [-len, 1080]) : interpolate(p, [0, 1], [1080, -len]);
        return <div key={i} style={{position: 'absolute', top: y, left: x + hash(i * 5) * 200, width: len, height: 3 + hash(i) * 4, background: color, opacity: 0.5 * (1 - p), borderRadius: 4}} />;
      })}
    </AbsoluteFill>
  );
};

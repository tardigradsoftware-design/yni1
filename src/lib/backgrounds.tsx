import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {noise2D} from '@remotion/noise';
import {C} from '../brand/tokens';

/** Kâğıt zemin: sıcak krem + lif dokusu + yumuşak üst ışık */
export const PaperBG: React.FC<{tint?: string}> = ({tint = C.paper}) => (
  <AbsoluteFill style={{background: tint}}>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 90% 55% at 50% 30%, rgba(255,255,255,0.65), transparent 70%)'}} />
    <AbsoluteFill style={{opacity: 0.35, mixBlendMode: 'multiply'}}>
      <svg width="100%" height="100%">
        <filter id="paperf"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.6" numOctaves="3" seed="4" /><feColorMatrix type="matrix" values="0 0 0 0 0.55  0 0 0 0 0.5  0 0 0 0 0.42  0 0 0 0.35 0" /></filter>
        <rect width="100%" height="100%" filter="url(#paperf)" />
      </svg>
    </AbsoluteFill>
  </AbsoluteFill>
);

/** Mürekkep zemin: derin lacivert-siyah + gürültüyle kayan iki ışık kütlesi */
export const InkBG: React.FC<{glow?: string; glow2?: string; seed?: string}> = ({glow = 'rgba(229,72,59,0.22)', glow2 = 'rgba(90,110,160,0.18)', seed = 'a'}) => {
  const f = useCurrentFrame();
  const ax = 30 + noise2D(seed + 'x', 0, f * 0.004) * 25, ay = 30 + noise2D(seed + 'y', 0, f * 0.004) * 15;
  const bx = 70 + noise2D(seed + 'x2', 3, f * 0.004) * 25, by = 75 + noise2D(seed + 'y2', 3, f * 0.004) * 12;
  return (
    <AbsoluteFill style={{background: C.ink}}>
      <AbsoluteFill style={{background: `radial-gradient(700px 700px at ${ax}% ${ay}%, ${glow}, transparent 70%), radial-gradient(800px 800px at ${bx}% ${by}%, ${glow2}, transparent 70%)`}} />
    </AbsoluteFill>
  );
};

/** Perspektif zemin ızgarası — mekân/derinlik hissi */
export const FloorGrid: React.FC<{color?: string; speed?: number; horizon?: number; opacity?: number}> = ({color = 'rgba(243,238,228,0.18)', speed = 2, horizon = 1150, opacity = 1}) => {
  const f = useCurrentFrame();
  const off = (f * speed) % 120;
  return (
    <div style={{position: 'absolute', left: -540, right: -540, top: horizon, height: 1400, perspective: 600, opacity,
      maskImage: 'linear-gradient(180deg, transparent, black 30%)', WebkitMaskImage: 'linear-gradient(180deg, transparent, black 30%)'}}>
      <div style={{position: 'absolute', inset: 0, transform: 'rotateX(68deg)', transformOrigin: '50% 0%',
        backgroundImage: `linear-gradient(${color} 2px, transparent 2px), linear-gradient(90deg, ${color} 2px, transparent 2px)`,
        backgroundSize: '120px 120px', backgroundPosition: `0 ${off}px`}} />
    </div>
  );
};

/** Editoryal yarım-ton nokta alanı (köşeden yayılan) */
export const Halftone: React.FC<{color?: string; corner?: 'tr' | 'bl' | 'tl' | 'br'; opacity?: number}> = ({color = C.ink, corner = 'tr', opacity = 0.12}) => {
  const pos = {tr: '100% 0%', bl: '0% 100%', tl: '0% 0%', br: '100% 100%'}[corner];
  return (
    <AbsoluteFill style={{opacity, backgroundImage: `radial-gradient(${color} 3px, transparent 3.5px)`, backgroundSize: '22px 22px',
      maskImage: `radial-gradient(circle at ${pos}, black, transparent 60%)`, WebkitMaskImage: `radial-gradient(circle at ${pos}, black, transparent 60%)`}} />
  );
};

/** Büyük arka plan sözcüğü (dev, kırpılmış, düşük kontrast) */
export const GiantWord: React.FC<{text: string; color: string; y?: number; size?: number; drift?: number}> = ({text, color, y = 700, size = 520, drift = 1.2}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', top: y, left: 0, whiteSpace: 'nowrap', transform: `translateX(${80 - f * drift}px)`,
      fontFamily: '"Bricolage", Inter, sans-serif', fontWeight: 800, fontSize: size, letterSpacing: -20, color, lineHeight: 1}}>{text}</div>
  );
};

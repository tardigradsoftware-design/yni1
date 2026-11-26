import React from 'react';
import {useCurrentFrame, interpolate} from 'remotion';
import {evolvePath} from '@remotion/paths';
import {C, F} from '../../brand/tokens';
import {prog, E} from '../time';
import {spr} from '../motion';
import {LightSweep} from '../fx';

/**
 * Temsili belge (gerçek resmi belge taklidi değildir: logo/arma yok).
 * lines: gövde satırları (metin ya da null = gri çizgi). stampAt: damga karesi.
 */
export const Doc: React.FC<{
  w?: number; title: string; kicker?: string; lines?: (string | null)[]; at?: number;
  stamp?: {text: string; at: number; color?: string}; signAt?: number; tilt?: number; highlightLine?: {i: number; at: number};
  sweepAt?: number;
}> = ({w = 760, title, kicker, lines = [null, null, null, null, null], at = 0, stamp, signAt, tilt = -2, highlightLine, sweepAt}) => {
  const f = useCurrentFrame();
  const h = w * 1.3;
  const st = stamp ? spr(f, stamp.at, 'whip') : 0;
  const sig = signAt !== undefined ? prog(f, signAt, signAt + 22, E.inOut) : 0;
  const sigPath = 'M10 50 C 40 10, 60 10, 70 40 S 100 70, 120 30 S 160 10, 170 45 C 180 70, 210 20, 240 35 L 300 30';
  const ev = evolvePath(sig, sigPath);
  return (
    <div style={{position: 'relative', width: w, height: h, background: '#FFFDF8', borderRadius: 18, transform: `rotate(${tilt}deg)`,
      boxShadow: '0 50px 90px rgba(20,18,15,0.35), 0 6px 18px rgba(20,18,15,0.18)', padding: w * 0.08, boxSizing: 'border-box', overflow: 'hidden'}}>
      {kicker && <div style={{fontFamily: F.ui, fontWeight: 800, fontSize: w * 0.034, letterSpacing: 4, color: C.mute, textTransform: 'uppercase'}}>{kicker}</div>}
      <div style={{fontFamily: F.display, fontWeight: 800, fontSize: w * 0.075, color: C.ink, marginTop: 10, lineHeight: 1}}>{title}</div>
      <div style={{height: 4, background: C.ink, margin: `${w * 0.04}px 0`}} />
      {lines.map((l, i) => {
        const p = prog(f, at + 4 + i * 3, at + 16 + i * 3, E.out);
        const hl = highlightLine && highlightLine.i === i ? prog(f, highlightLine.at, highlightLine.at + 10, E.inOut) : 0;
        return (
          <div key={i} style={{position: 'relative', marginBottom: w * 0.032, opacity: p}}>
            {hl > 0 && <div style={{position: 'absolute', left: -10, top: -6, bottom: -6, width: `calc(${hl * 100}% + 20px)`, background: C.marker, borderRadius: 6}} />}
            {l ? <div style={{position: 'relative', fontFamily: F.ui, fontWeight: 600, fontSize: w * 0.042, color: C.ink2}}>{l}</div>
              : <div style={{position: 'relative', height: w * 0.022, width: `${70 + ((i * 37) % 28)}%`, background: '#D9D2C4', borderRadius: 8, transform: `scaleX(${p})`, transformOrigin: 'left'}} />}
          </div>
        );
      })}
      {signAt !== undefined && (
        <svg viewBox="0 0 310 80" style={{position: 'absolute', left: w * 0.08, bottom: w * 0.1, width: w * 0.42}}>
          <path d={sigPath} fill="none" stroke="#1F3A8A" strokeWidth={5} strokeLinecap="round" strokeDasharray={ev.strokeDasharray} strokeDashoffset={ev.strokeDashoffset} />
        </svg>
      )}
      {stamp && f >= stamp.at && (
        <div style={{position: 'absolute', right: w * 0.07, bottom: w * 0.12, transform: `rotate(-12deg) scale(${interpolate(st, [0, 1], [2.4, 1])})`, opacity: Math.min(1, st * 2),
          border: `${w * 0.012}px solid ${stamp.color ?? C.red}`, color: stamp.color ?? C.red, borderRadius: 14, padding: `${w * 0.012}px ${w * 0.03}px`,
          fontFamily: F.display, fontWeight: 800, fontSize: w * 0.075, letterSpacing: 2, mixBlendMode: 'multiply'}}>{stamp.text}</div>
      )}
      {sweepAt !== undefined && <LightSweep at={sweepAt} radius={18} opacity={0.6} />}
    </div>
  );
};

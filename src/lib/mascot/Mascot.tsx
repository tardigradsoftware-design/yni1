import React from 'react';
import {Img, staticFile, useCurrentFrame, interpolate} from 'remotion';
import {C, F} from '../../brand/tokens';
import {spr} from '../motion';
import {prog, E} from '../time';

/**
 * MASKOT RIG — verilen görsel 5 katmana ayrıldı (tools/ ile): gövde, 2 kol, 2 bacak.
 * Görünüş değiştirilmez; yalnızca eklem dönüşleri, ezilme/esneme ve konum.
 * Sınır: yüz ifadesi görselde sabittir (endişeli/terli). İfade değişimi beden dili
 * ve küçük "emote" rozetleriyle verilir; yüz yeniden çizilmez.
 */
const IW = 465, IH = 398;
const PIV = {armL: [43, 240], armR: [420, 244], legL: [180, 349], legR: [272, 349]} as const;

export type Pose = 'idle' | 'present' | 'pointL' | 'pointR' | 'cheer' | 'worry' | 'think' | 'wave' | 'hop' | 'walk' | 'shrug' | 'holdUp' | 'no' | 'nod';
export type Emote = '!' | '?' | '✓' | '✗' | '…' | '₺';

type Rig = {aL: number; aR: number; lL: number; lR: number; sx: number; sy: number; rot: number; dy: number; dx: number};

const rigFor = (pose: Pose, t: number): Rig => {
  const r: Rig = {aL: 0, aR: 0, lL: 0, lR: 0, sx: 1, sy: 1, rot: 0, dy: 0, dx: 0};
  const breathe = Math.sin(t / 14) * 0.012;
  r.sy = 1 + breathe; r.sx = 1 - breathe * 0.6;
  r.aL = Math.sin(t / 17) * 3; r.aR = -Math.sin(t / 19) * 3;
  const up = (deg: number, at = 0, cfg: 'snappy' | 'bouncy' = 'bouncy') => deg * spr(t, at, cfg);
  switch (pose) {
    case 'present': r.aR += up(-75); r.rot = up(-3); break;
    case 'pointR': r.aR += up(-105) + Math.sin(t / 4) * 4; r.rot = up(4); r.dx = up(8); break;
    case 'pointL': r.aL += up(105) - Math.sin(t / 4) * 4; r.rot = up(-4); r.dx = up(-8); break;
    case 'cheer': {
      r.aL += up(150); r.aR += up(-150);
      const hop = Math.abs(Math.sin(t / 6)); r.dy = -hop * 40; r.sy *= 1 + (hop - 0.5) * 0.08; r.sx *= 1 - (hop - 0.5) * 0.06; break;
    }
    case 'worry': r.aL += up(25); r.aR += up(-25); r.rot = Math.sin(t / 2.2) * (t < 26 ? 3 : 0.8); r.sy *= 0.97; break;
    case 'think': r.aR += up(-140); r.rot = Math.sin(t / 22) * 4 - 3; break;
    case 'wave': r.aR += up(-150) + Math.sin(t / 3) * 18; break;
    case 'hop': {
      const c = t % 24, p = c / 24;
      r.dy = -Math.sin(Math.min(1, p * 1.4) * Math.PI) * 60 * (p < 0.72 ? 1 : 0);
      const land = p > 0.72 ? Math.sin(((p - 0.72) / 0.28) * Math.PI) : 0;
      r.sy *= 1 - land * 0.12 + (r.dy < -10 ? 0.06 : 0); r.sx *= 1 + land * 0.1; r.aL += 30; r.aR -= 30; break;
    }
    case 'walk': r.lL = Math.sin(t / 3.5) * 16; r.lR = -Math.sin(t / 3.5) * 16; r.dy = -Math.abs(Math.cos(t / 3.5)) * 10; r.aL += Math.sin(t / 3.5) * 14; r.aR += Math.sin(t / 3.5) * 14; break;
    case 'shrug': r.aL += up(60); r.aR += up(-60); r.dy = -up(14); r.rot = Math.sin(t / 10) * 2; break;
    case 'holdUp': r.aL += up(165); r.aR += up(-165); break;
    case 'no': r.rot = t < 30 ? Math.sin(t / 2.5) * 7 : 0; r.aL += up(20); r.aR += up(-20); break;
    case 'nod': r.sy *= 1 - Math.max(0, Math.sin(t / 3)) * 0.05 * (t < 30 ? 1 : 0); r.aR += up(-40); break;
  }
  return r;
};

const Part: React.FC<{src: string; rot: number; piv: readonly [number, number]}> = ({src, rot, piv}) => (
  <Img src={staticFile(`mascot/${src}.png`)} style={{position: 'absolute', left: 0, top: 0, width: '100%', height: '100%',
    transformOrigin: `${(piv[0] / IW) * 100}% ${(piv[1] / IH) * 100}%`, transform: `rotate(${rot}deg)`}} />
);

export type MascotShot = {
  from: number; to: number; x: number; y: number; size?: number;
  pose?: Pose; enter?: 'pop' | 'slideL' | 'slideR' | 'drop' | 'peekB' | 'none'; exit?: 'pop' | 'slideL' | 'slideR' | 'sink' | 'none';
  emote?: {e: Emote; at: number}; hold?: React.ReactNode; z?: number;
};

export const Mascot: React.FC<MascotShot> = ({from, to, x, y, size = 260, pose = 'idle', enter = 'pop', exit = 'pop', emote, hold}) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f > to + 14) return null;
  const t = f - from;
  const r = rigFor(pose, t);
  const h = (size * IH) / IW;
  // giriş
  const ein = spr(f, from, 'bouncy');
  let ex = 0, ey = 0, es = 1, erot = 0;
  if (enter === 'pop') { es = ein; ey = (1 - ein) * 40; }
  if (enter === 'slideL') { ex = (1 - spr(f, from, 'snappy')) * -(x + size + 60); erot = (1 - ein) * -12; }
  if (enter === 'slideR') { ex = (1 - spr(f, from, 'snappy')) * (1080 - x + 60); erot = (1 - ein) * 12; }
  if (enter === 'drop') { ey = (1 - ein) * -900; }
  if (enter === 'peekB') { ey = (1 - spr(f, from, 'soft')) * (h + 80); }
  // anticipation: girişten hemen sonra hafif ezilme
  const land = enter === 'drop' ? Math.max(0, Math.sin(prog(f, from + 8, from + 18, E.inOut) * Math.PI)) * 0.14 : 0;
  // çıkış
  const xo = spr(f, to, 'snappy');
  if (f >= to) {
    if (exit === 'pop') es *= 1 - xo;
    if (exit === 'slideL') ex += -xo * (x + size + 80);
    if (exit === 'slideR') ex += xo * (1080 - x + 80);
    if (exit === 'sink') ey += xo * (h + 200);
  }
  const em = emote ? spr(f, emote.at, 'bouncy') : 0;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: size, height: h,
      transform: `translate(${ex + r.dx}px, ${ey + r.dy}px) rotate(${r.rot + erot}deg) scale(${es * r.sx * (1 + land * 0.6)}, ${es * r.sy * (1 - land)})`,
      transformOrigin: '50% 100%', filter: 'drop-shadow(0 18px 18px rgba(0,0,0,0.28))'}}>
      {hold && <div style={{position: 'absolute', left: '50%', bottom: '100%', transform: `translate(-50%, ${size * 0.08}px)`}}>{hold}</div>}
      <Part src="legL" rot={r.lL} piv={PIV.legL} />
      <Part src="legR" rot={r.lR} piv={PIV.legR} />
      <Part src="armL" rot={r.aL} piv={PIV.armL} />
      <Part src="armR" rot={r.aR} piv={PIV.armR} />
      <Img src={staticFile('mascot/body.png')} style={{position: 'absolute', left: 0, top: 0, width: '100%', height: '100%'}} />
      {emote && f >= emote.at && (
        <div style={{position: 'absolute', right: -size * 0.12, top: -size * 0.22, width: size * 0.34, height: size * 0.34, borderRadius: '50%',
          background: emote.e === '✓' ? C.ink : emote.e === '✗' || emote.e === '!' ? C.red : C.paper, color: emote.e === '?' || emote.e === '…' || emote.e === '₺' ? C.ink : C.paper,
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.display, fontWeight: 800, fontSize: size * 0.22,
          transform: `scale(${em}) rotate(${(1 - em) * 30}deg)`, boxShadow: '0 8px 18px rgba(0,0,0,0.25)'}}>{emote.e}</div>
      )}
    </div>
  );
};

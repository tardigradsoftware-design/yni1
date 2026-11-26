import React from 'react';
import {useCurrentFrame, interpolate} from 'remotion';
import {C, F} from '../../brand/tokens';
import {prog, E} from '../time';
import {spr} from '../motion';
import {LightSweep} from '../fx';

/** Kredi/banka kartı — markasız, temsili */
export const BankCard: React.FC<{w?: number; label?: string; sweepAt?: number; rotY?: number; rotX?: number; color?: string}> = ({w = 640, label = 'KREDİ', sweepAt, rotY = 0, rotX = 0, color = C.ink2}) => (
  <div>
    <div style={{position: 'relative', width: w, height: w * 0.63, borderRadius: w * 0.06, overflow: 'hidden', transform: `skewY(${-rotY * 0.18}deg) scale(${Math.cos((rotY * Math.PI) / 180)}, ${Math.cos((rotX * Math.PI) / 180)})`,
      background: `linear-gradient(135deg, ${color}, #343948)`, boxShadow: '0 50px 90px rgba(0,0,0,0.45)'}}>
      <div style={{position: 'absolute', right: -w * 0.2, top: -w * 0.25, width: w * 0.8, height: w * 0.8, borderRadius: '50%', background: 'rgba(229,72,59,0.35)'}} />
      <div style={{position: 'absolute', left: w * 0.08, top: w * 0.2, width: w * 0.14, height: w * 0.1, borderRadius: 10, background: 'linear-gradient(135deg,#E8C979,#B8913E)'}} />
      <div style={{position: 'absolute', left: w * 0.08, bottom: w * 0.08, fontFamily: F.ui, fontWeight: 700, fontSize: w * 0.05, letterSpacing: w * 0.012, color: 'rgba(255,255,255,0.85)'}}>•••• •••• •••• 2026</div>
      <div style={{position: 'absolute', right: w * 0.08, top: w * 0.08, fontFamily: F.display, fontWeight: 800, fontSize: w * 0.065, color: C.paper}}>{label}</div>
      {sweepAt !== undefined && <LightSweep at={sweepAt} opacity={0.45} />}
    </div>
  </div>
);

/** Asma kilit: shackle kapanır (closeAt) */
export const Padlock: React.FC<{size?: number; closeAt: number; color?: string; body?: string}> = ({size = 320, closeAt, color = C.paper, body = C.red}) => {
  const f = useCurrentFrame();
  const p = spr(f, closeAt, 'whip');
  const lift = interpolate(p, [0, 1], [size * 0.18, 0]);
  return (
    <svg width={size} height={size * 1.15} viewBox="0 0 100 115" style={{overflow: 'visible'}}>
      <path d={`M28 50 V32 a22 22 0 0 1 44 0 V50`} transform={`translate(0 ${-lift / size * 100})`} fill="none" stroke={color} strokeWidth="10" strokeLinecap="round" />
      <rect x="14" y="48" width="72" height="60" rx="12" fill={body} />
      <circle cx="50" cy="74" r="8" fill={C.ink} />
      <rect x="46" y="76" width="8" height="18" rx="3" fill={C.ink} />
    </svg>
  );
};

/** İzometrik ev (tapu/mülk için) */
export const IsoHouse: React.FC<{size?: number; at?: number; roof?: string; wall?: string; side?: string}> = ({size = 520, at = 0, roof = C.red, wall = '#F7F2E8', side = '#D8CFBF'}) => {
  const f = useCurrentFrame();
  const p = spr(f, at, 'bouncy');
  const ws = [0, 1, 2].map((i) => prog(f, at + 8 + i * 4, at + 18 + i * 4));
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" style={{overflow: 'visible', transform: `translateY(${(1 - p) * 60}px) scale(${0.7 + 0.3 * p})`, opacity: Math.min(1, p * 2)}}>
      <ellipse cx="100" cy="176" rx="86" ry="18" fill="rgba(0,0,0,0.22)" />
      <polygon points="30,95 100,130 100,180 30,145" fill={wall} />
      <polygon points="100,130 170,95 170,145 100,180" fill={side} />
      <polygon points="30,95 65,40 135,75 100,130" fill={roof} />
      <polygon points="100,130 135,75 170,95" fill="#9E2A22" />
      <polygon points="58,128 76,137 76,163 58,154" fill={C.ink} opacity={ws[0]} />
      <polygon points="118,128 134,120 134,138 118,146" fill="#9FB4D6" opacity={ws[1]} />
      <polygon points="146,114 160,107 160,125 146,132" fill="#9FB4D6" opacity={ws[2]} />
    </svg>
  );
};

/** Kargo kolisi: kapak açılır (openAt) */
export const Parcel: React.FC<{size?: number; openAt?: number; label?: string}> = ({size = 520, openAt, label}) => {
  const f = useCurrentFrame();
  const o = openAt !== undefined ? spr(f, openAt, 'bouncy') : 0;
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" style={{overflow: 'visible'}}>
      <ellipse cx="100" cy="182" rx="88" ry="14" fill="rgba(0,0,0,0.2)" />
      <polygon points="20,70 100,100 100,185 20,155" fill="#C8955A" />
      <polygon points="100,100 180,70 180,155 100,185" fill="#A97840" />
      <g style={{transformOrigin: '20px 70px', transform: `rotate(${-o * 120}deg)`}}><polygon points="20,70 100,100 70,60 -5,35" fill="#D9A86C" /></g>
      <g style={{transformOrigin: '180px 70px', transform: `rotate(${o * 120}deg)`}}><polygon points="180,70 100,100 130,60 205,35" fill="#BF8B4F" /></g>
      <polygon points="20,70 100,40 180,70 100,100" fill={o > 0.05 ? '#5E4022' : '#D9A86C'} />
      <rect x="44" y="118" width="38" height="20" fill="#F3EEE4" transform="skewY(20)" />
      {label && <text x="100" y="150" textAnchor="middle" fontFamily="Inter" fontWeight="800" fontSize="14" fill="#5E4022">{label}</text>}
    </svg>
  );
};

/** Takvim yaprağı (sayı ve etiket senaryodan) */
export const CalendarTile: React.FC<{n: string; label: string; size?: number; at?: number}> = ({n, label, size = 380, at = 0}) => {
  const f = useCurrentFrame();
  const p = spr(f, at, 'bouncy');
  return (
    <div style={{width: size, height: size * 1.05, borderRadius: size * 0.1, background: '#FFFDF8', boxShadow: '0 40px 80px rgba(0,0,0,0.35)', overflow: 'hidden',
      transform: `rotate(${(1 - p) * -14 + 3}deg) scale(${0.6 + p * 0.4})`, opacity: Math.min(1, p * 2)}}>
      <div style={{height: size * 0.24, background: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.ui, fontWeight: 800, fontSize: size * 0.09, letterSpacing: 6, color: C.paper}}>{label}</div>
      <div style={{fontFamily: F.display, fontWeight: 800, fontSize: size * 0.56, color: C.ink, textAlign: 'center', lineHeight: 1.25, letterSpacing: -10}}>{n}</div>
    </div>
  );
};

/** Dönen jeton (CSS 3B, iki yüz) */
export const Coin: React.FC<{size?: number; spin?: number; face?: string}> = ({size = 200, spin = 0, face = '₺'}) => {
  const vis = Math.cos((spin * Math.PI) / 180);
  return (
    <div style={{width: size, height: size, borderRadius: '50%', transform: `scaleX(${Math.max(0.08, Math.abs(vis))})`,
      background: vis > 0 ? 'radial-gradient(circle at 35% 30%, #FFE79A, #E2B23C 55%, #A87A14)' : 'radial-gradient(circle at 35% 30%, #F1D27A, #C9982C 55%, #8E6510)',
      boxShadow: `inset 0 0 0 ${size * 0.06}px rgba(140,100,20,0.6), 0 ${size * 0.15}px ${size * 0.25}px rgba(0,0,0,0.3)`,
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.ui, fontWeight: 900, fontSize: size * 0.55, color: '#8E6510'}}>{Math.abs(vis) > 0.3 ? face : ''}</div>
  );
};

/** Bildirim baloncuğu (telefon dışında, sahne objesi) */
export const Notif: React.FC<{title: string; body: string; at: number; w?: number; icon?: React.ReactNode; dark?: boolean}> = ({title, body, at, w = 820, icon, dark}) => {
  const f = useCurrentFrame();
  const p = spr(f, at, 'snappy');
  return (
    <div style={{width: w, display: 'flex', gap: 26, alignItems: 'center', padding: 30, borderRadius: 36, background: dark ? 'rgba(42,46,57,0.92)' : 'rgba(255,255,255,0.95)',
      boxShadow: '0 30px 70px rgba(0,0,0,0.3)', transform: `translateY(${(1 - p) * -140}px) scale(${0.9 + 0.1 * p})`, opacity: p}}>
      <div style={{width: 92, height: 92, borderRadius: 24, background: C.red, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{icon}</div>
      <div>
        <div style={{fontFamily: F.ui, fontWeight: 800, fontSize: 36, color: dark ? C.paper : C.ink}}>{title}</div>
        <div style={{fontFamily: F.ui, fontWeight: 500, fontSize: 32, color: dark ? 'rgba(243,238,228,0.7)' : '#5B574F', marginTop: 4}}>{body}</div>
      </div>
    </div>
  );
};

/** Basit çizgi ikonları (SVG) */
export const Icon: React.FC<{name: 'check' | 'x' | 'lock' | 'search' | 'bell' | 'chat' | 'arrow' | 'shield' | 'clock' | 'cross' | 'box' | 'house' | 'sms'; size?: number; color?: string; stroke?: number}> = ({name, size = 64, color = C.paper, stroke = 9}) => {
  const p: Record<string, React.ReactNode> = {
    check: <path d="M18 52 L40 74 L82 28" />,
    x: <path d="M24 24 L76 76 M76 24 L24 76" />,
    lock: <><rect x="20" y="44" width="60" height="44" rx="10" /><path d="M32 44 V32 a18 18 0 0 1 36 0 V44" /></>,
    search: <><circle cx="42" cy="42" r="26" /><path d="M62 62 L84 84" /></>,
    bell: <><path d="M26 70 V46 a24 24 0 0 1 48 0 V70 Z" /><path d="M42 82 h16" /></>,
    chat: <path d="M14 22 h72 v48 h-40 l-20 16 v-16 h-12 Z" />,
    arrow: <path d="M14 50 H82 M58 26 L84 50 L58 74" />,
    shield: <><path d="M50 8 L84 20 V46 C84 68 68 84 50 92 C32 84 16 68 16 46 V20 Z" /><path d="M34 50 L46 62 L68 38" /></>,
    clock: <><circle cx="50" cy="50" r="36" /><path d="M50 28 V50 L64 60" /></>,
    cross: <path d="M50 16 V84 M16 50 H84" />,
    box: <><path d="M14 32 L50 16 L86 32 V72 L50 88 L14 72 Z" /><path d="M14 32 L50 48 L86 32 M50 48 V88" /></>,
    house: <><path d="M12 48 L50 14 L88 48" /><path d="M22 40 V86 H78 V40" /></>,
    sms: <><rect x="12" y="18" width="76" height="56" rx="12" /><path d="M30 74 L30 90 L48 74" /></>,
  };
  return <svg width={size} height={size} viewBox="0 0 100 100" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">{p[name]}</svg>;
};

/** Jeton yığınları (yan görünüm silindirler) — sütunlar sırayla düşerek oluşur */
export const CoinPile: React.FC<{at: number; cols?: number[]; w?: number}> = ({at, cols = [5, 9, 7], w = 640}) => {
  const f = useCurrentFrame();
  const cw = w / cols.length, rx = cw * 0.42, ry = rx * 0.3, th = rx * 0.22;
  const maxH = Math.max(...cols) * th + ry * 2 + 40;
  let k = 0;
  return (
    <svg width={w} height={maxH} viewBox={`0 0 ${w} ${maxH}`} style={{overflow: 'visible'}}>
      <defs>
        <linearGradient id="coinband" x1="0" x2="1"><stop offset="0" stopColor="#A87A14" /><stop offset="0.45" stopColor="#F1CF6A" /><stop offset="1" stopColor="#8E6510" /></linearGradient>
        <radialGradient id="cointop" cx="0.4" cy="0.35"><stop offset="0" stopColor="#FFF0B3" /><stop offset="1" stopColor="#D9A934" /></radialGradient>
      </defs>
      {cols.map((n, c) => {
        const cx = cw * (c + 0.5);
        return Array.from({length: n}).map((_, i) => {
          const t0 = at + (k++) * 1.6;
          const d = spr(f, t0, 'bouncy');
          if (f < t0) return null;
          const y = maxH - ry - 10 - i * th - (1 - d) * 500;
          return (
            <g key={`${c}-${i}`} opacity={Math.min(1, d * 3)}>
              <path d={`M ${cx - rx} ${y} v ${-th} a ${rx} ${ry} 0 0 0 ${rx * 2} 0 v ${th} a ${rx} ${ry} 0 0 1 ${-rx * 2} 0 Z`} fill="url(#coinband)" />
              <ellipse cx={cx} cy={y - th} rx={rx} ry={ry} fill="url(#cointop)" stroke="#B8891F" strokeWidth={2} />
            </g>
          );
        });
      })}
    </svg>
  );
};

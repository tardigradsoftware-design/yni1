import React, {createContext, useContext} from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate} from 'remotion';
import {E} from './time';

/**
 * Sanal kamera. Anahtar kareler arasında easing ile ilerler.
 * Katmanlar <Layer depth> ile kameraya farklı oranda tepki verir → paralaks / derinlik.
 * depth 0 = sabit (HUD), 1 = ana düzlem, >1 = ön plan (daha hızlı kayar).
 */
export type CamKey = {f: number; x?: number; y?: number; z?: number; r?: number; ease?: (t: number) => number};
type Cam = {x: number; y: number; z: number; r: number; vx: number};
const Ctx = createContext<Cam>({x: 0, y: 0, z: 1, r: 0, vx: 0});

export const camAt = (keys: CamKey[], f: number): Cam => {
  const get = (fr: number) => {
    const k = [...keys].sort((a, b) => a.f - b.f);
    if (fr <= k[0].f) return {x: k[0].x ?? 0, y: k[0].y ?? 0, z: k[0].z ?? 1, r: k[0].r ?? 0};
    for (let i = 0; i < k.length - 1; i++) {
      const a = k[i], b = k[i + 1];
      if (fr >= a.f && fr <= b.f) {
        const t = interpolate(fr, [a.f, b.f], [0, 1], {easing: b.ease ?? E.inOut});
        const L = (p: number | undefined, q: number | undefined, d: number) => (p ?? d) + ((q ?? p ?? d) - (p ?? d)) * t;
        return {x: L(a.x, b.x, 0), y: L(a.y, b.y, 0), z: L(a.z, b.z, 1), r: L(a.r, b.r, 0)};
      }
    }
    const l = k[k.length - 1];
    return {x: l.x ?? 0, y: l.y ?? 0, z: l.z ?? 1, r: l.r ?? 0};
  };
  const c = get(f), p = get(f - 1);
  return {...c, vx: c.x - p.x};
};

export const Camera: React.FC<{keys: CamKey[]; children: React.ReactNode}> = ({keys, children}) => {
  const f = useCurrentFrame();
  return <Ctx.Provider value={camAt(keys, f)}>{children}</Ctx.Provider>;
};

export const useCam = () => useContext(Ctx);

export const Layer: React.FC<{depth?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({depth = 1, children, style}) => {
  const c = useCam();
  const z = 1 + (c.z - 1) * Math.min(depth, 1.1);
  return (
    <AbsoluteFill
      style={{
        transform: `translate(${-c.x * depth}px, ${-c.y * depth}px) scale(${z}) rotate(${c.r * Math.min(depth, 1)}deg)`,
        transformOrigin: '50% 45%',
        ...style,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

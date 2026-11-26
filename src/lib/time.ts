import {Easing, interpolate} from 'remotion';
export const FPS = 30;
export const sec = (x: number) => Math.round(x * FPS);

export const E = {
  out: Easing.bezier(0.16, 1, 0.3, 1), // expo-out: editoryal varış
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
  back: Easing.bezier(0.34, 1.56, 0.64, 1), // hafif taşma
  anticip: Easing.bezier(0.36, 0, 0.66, -0.56), // önce geri çekil
  snap: Easing.bezier(0.85, 0, 0.15, 1),
};

/** frame f'de [a,b] aralığında 0→1 (clamp, easing) */
export const prog = (f: number, a: number, b: number, ease: (t: number) => number = E.out) =>
  interpolate(f, [a, Math.max(b, a + 1)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** deterministik sözde-rastgele (seed → [0,1)) */
export const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const strHash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0) / 4294967296;
};

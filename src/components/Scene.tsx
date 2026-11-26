import {AbsoluteFill, useCurrentFrame, interpolate, Easing} from 'remotion';

// Ana geçiş dili: 'push' (hızlı kesme + push-in) ve 'wipe' (dikey maske)
export const Scene: React.FC<{
  dur: number;
  enter?: 'push' | 'wipe';
  children: React.ReactNode;
}> = ({dur, enter = 'push', children}) => {
  const f = useCurrentFrame();
  const drift = interpolate(f, [0, dur], [1, 1.04]); // sürekli ama yavaş push-in
  let clip = 'none';
  let punch = 1;
  if (enter === 'wipe') {
    const p = interpolate(f, [0, 9], [100, 0], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
    clip = `inset(${p}% 0 0 0)`;
  } else {
    punch = interpolate(f, [0, 7], [1.08, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  }
  return (
    <AbsoluteFill style={{clipPath: clip, transform: `scale(${drift * punch})`}}>{children}</AbsoluteFill>
  );
};

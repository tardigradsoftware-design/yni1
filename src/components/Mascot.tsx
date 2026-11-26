import {Img, staticFile, useCurrentFrame, useVideoConfig, spring, interpolate} from 'remotion';

export type MascotAction = 'peek' | 'nod' | 'worry' | 'point' | 'think';

// Verilen maskot görseli; görünüş değiştirilmez, yalnızca konum/açı/ölçek animasyonu
export const Mascot: React.FC<{
  from: number; // frame
  to: number;
  x: number;
  y: number;
  size?: number;
  side?: 'left' | 'right';
  action?: MascotAction;
}> = ({from, to, x, y, size = 230, side = 'left', action = 'peek'}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (f < from || f > to + 12) return null;
  const local = f - from;
  const enter = spring({frame: local, fps, config: {damping: 14, stiffness: 160}});
  const exit = spring({frame: f - to, fps, config: {damping: 20, stiffness: 200}});
  const dir = side === 'left' ? -1 : 1;
  const off = (1 - enter + (f > to ? exit : 0)) * (size + 140) * dir;

  let rot = 0;
  let dy = 0;
  let sc = 1;
  if (action === 'nod') dy = Math.sin(Math.min(local, 30) / 30 * Math.PI * 2) * 8;
  if (action === 'worry') rot = local < 24 ? Math.sin(local / 24 * Math.PI * 4) * 4 : 0;
  if (action === 'point') rot = interpolate(enter, [0, 1], [0, -dir * 8]);
  if (action === 'think') rot = interpolate(Math.sin(local / 20), [-1, 1], [-3, 3]);
  if (action === 'peek') sc = interpolate(enter, [0, 1], [0.9, 1]);

  return (
    <Img
      src={staticFile('maskot.png')}
      style={{
        position: 'absolute',
        left: x,
        top: y + dy,
        width: size,
        transform: `translateX(${off}px) rotate(${rot}deg) scale(${sc})`,
        transformOrigin: '50% 100%',
        filter: 'drop-shadow(0 14px 22px rgba(0,0,0,0.45))',
      }}
    />
  );
};

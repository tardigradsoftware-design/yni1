import {useCurrentFrame, useVideoConfig, spring, interpolate} from 'remotion';
import {theme} from '../theme';

export const useIn = (at: number, cfg = {damping: 16, stiffness: 220}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: f - at, fps, config: cfg});
};

export const Pill: React.FC<{children: React.ReactNode; accent?: boolean; size?: number}> = ({children, accent, size = 36}) => (
  <div
    style={{
      display: 'inline-block',
      fontFamily: theme.font,
      fontWeight: 800,
      fontSize: size,
      letterSpacing: 2,
      padding: '10px 24px',
      borderRadius: 999,
      color: accent ? theme.ink : theme.text,
      background: accent ? theme.accent : 'rgba(242,239,233,0.08)',
      border: accent ? 'none' : `2px solid ${theme.line}`,
    }}
  >
    {children}
  </div>
);

export const Rise: React.FC<{at: number; children: React.ReactNode; dist?: number; style?: React.CSSProperties}> = ({at, children, dist = 60, style}) => {
  const p = useIn(at);
  return (
    <div style={{opacity: interpolate(p, [0, 0.6], [0, 1], {extrapolateRight: 'clamp'}), transform: `translateY(${(1 - p) * dist}px)`, ...style}}>
      {children}
    </div>
  );
};

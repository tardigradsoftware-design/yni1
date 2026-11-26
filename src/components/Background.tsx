import {AbsoluteFill, useCurrentFrame, interpolate} from 'remotion';
import {theme} from '../theme';

// Koyu mürekkep zemin + yavaş kayan yumuşak vurgu ışığı + çok hafif nokta dokusu
export const Background: React.FC = () => {
  const f = useCurrentFrame();
  const gx = interpolate(f, [0, 900], [30, 70]);
  const gy = interpolate(f, [0, 900], [25, 45]);
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(900px 900px at ${gx}% ${gy}%, rgba(120,224,208,0.10), transparent 70%),
        linear-gradient(180deg, ${theme.ink2} 0%, ${theme.ink} 60%)`,
      }}
    >
      <AbsoluteFill
        style={{
          backgroundImage: 'radial-gradient(rgba(242,239,233,0.06) 1.5px, transparent 1.5px)',
          backgroundSize: '36px 36px',
          maskImage: 'linear-gradient(180deg, black, transparent 85%)',
          WebkitMaskImage: 'linear-gradient(180deg, black, transparent 85%)',
        }}
      />
    </AbsoluteFill>
  );
};

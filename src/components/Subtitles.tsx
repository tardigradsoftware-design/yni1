import {useCurrentFrame, interpolate, spring, useVideoConfig} from 'remotion';
import {theme, SAFE, H, s} from '../theme';

export type Cue = {from: number; to: number; text: string; hl?: string};

// Kısa anlam grupları; cümle başına en fazla 1 vurgulu kelime
export const Subtitles: React.FC<{cues: Cue[]}> = ({cues}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const cue = cues.find((c) => f >= s(c.from) && f < s(c.to));
  if (!cue) return null;
  const local = f - s(cue.from);
  const pop = spring({frame: local, fps, config: {damping: 18, stiffness: 260}});
  const y = interpolate(pop, [0, 1], [18, 0]);
  const words = cue.text.split(' ');
  return (
    <div
      style={{
        position: 'absolute',
        left: SAFE.side,
        right: SAFE.side,
        bottom: SAFE.bottom + 20,
        display: 'flex',
        justifyContent: 'center',
        transform: `translateY(${y}px)`,
        opacity: pop,
      }}
    >
      <div
        style={{
          fontFamily: theme.font,
          fontWeight: 800,
          fontSize: 60,
          lineHeight: 1.15,
          color: theme.text,
          textAlign: 'center',
          maxWidth: 900,
          padding: '14px 26px',
          borderRadius: 22,
          background: 'rgba(16,19,23,0.72)',
          textShadow: '0 3px 14px rgba(0,0,0,0.5)',
          letterSpacing: -0.5,
        }}
      >
        {words.map((w, i) => {
          const isHl = cue.hl && w.replace(/[.,!?]/g, '') === cue.hl;
          return (
            <span key={i} style={{color: isHl ? theme.accent : undefined}}>
              {w}
              {i < words.length - 1 ? ' ' : ''}
            </span>
          );
        })}
      </div>
    </div>
  );
};
export const SUB_TOP = H - SAFE.bottom - 20 - 220; // altyazı bloğunun yaklaşık üst sınırı

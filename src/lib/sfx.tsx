import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';

export type SfxName = 'whoosh' | 'riser' | 'swipe' | 'pop' | 'click' | 'impact' | 'stamp' | 'paper' | 'ding' | 'lock' | 'tick';
export type SfxCue = {f: number; name: SfxName; vol?: number};

/** SFX katmanı: anlatımın altında kalacak şekilde sınırlı ses düzeyi */
export const SfxTrack: React.FC<{cues: SfxCue[]; master?: number}> = ({cues, master = 0.55}) => (
  <>
    {cues.map((c, i) => (
      <Sequence key={i} from={Math.max(0, c.f)} durationInFrames={45} layout="none">
        <Audio src={staticFile(`sfx/${c.name}.wav`)} volume={(c.vol ?? 0.6) * master} />
      </Sequence>
    ))}
  </>
);

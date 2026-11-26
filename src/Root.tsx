import {Composition} from 'remotion';
import {FPS, W, H} from './theme';
import {VID001, VID001_DURATION} from './videos/VID001';

export const RemotionRoot = () => (
  <>
    <Composition
      id="VID001-v1"
      component={VID001}
      durationInFrames={VID001_DURATION}
      fps={FPS}
      width={W}
      height={H}
    />
  </>
);

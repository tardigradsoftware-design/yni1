import React from 'react';
import {Composition} from 'remotion';
import {Video} from './engine/Video';
import {PLANS} from './videos';
import {SafeAreaCheck} from './qa/SafeArea';

export const RemotionRoot = () => (
  <>
    {PLANS.map(({plan, timing}) => (
      <Composition key={plan.id} id={`${plan.id.replace('_', '')}-v2`} component={Video} durationInFrames={plan.frames} fps={30} width={1080} height={1920}
        defaultProps={{plan, timing}} />
    ))}
    {PLANS.map(({plan, timing}) => (
      <Composition key={plan.id + 'qa'} id={`QA-${plan.id.replace('_', '')}`} component={SafeAreaCheck} durationInFrames={plan.frames} fps={30} width={1080} height={1920}
        defaultProps={{plan, timing}} />
    ))}
  </>
);

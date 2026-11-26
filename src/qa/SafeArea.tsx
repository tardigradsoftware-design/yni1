import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Video} from '../engine/Video';
import type {Plan, Timing} from '../engine/types';
import {SAFE, UI_ZONE} from '../brand/tokens';

/** QA: videonun üzerine güvenli alan ve platform butonu bölgesini çizer */
export const SafeAreaCheck: React.FC<{plan: Plan; timing: Timing}> = (props) => (
  <AbsoluteFill>
    <Video {...props} />
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: SAFE.x, right: SAFE.x, top: SAFE.top, bottom: SAFE.bottom, outline: '4px dashed rgba(0,255,120,0.9)'}} />
      <div style={{position: 'absolute', left: UI_ZONE.x, top: UI_ZONE.y, right: 0, bottom: 0, background: 'rgba(255,0,80,0.25)', outline: '3px solid rgba(255,0,80,0.9)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: SAFE.bottom, background: 'rgba(255,0,80,0.12)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: SAFE.top, background: 'rgba(255,0,80,0.12)'}} />
    </AbsoluteFill>
  </AbsoluteFill>
);

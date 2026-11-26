import {plan} from '../engine/plan';
import type {Plan, Storyboard, Timing} from '../engine/types';
import {VID_001} from './VID_001';
import {VID_003} from './VID_003';
import {VID_010} from './VID_010';
import {VID_013} from './VID_013';
import t001 from '../../data/timing/VID_001.json';
import t003 from '../../data/timing/VID_003.json';
import t010 from '../../data/timing/VID_010.json';
import t013 from '../../data/timing/VID_013.json';

const ORDER: [Storyboard, Timing][] = [[VID_001, t001 as Timing], [VID_003, t003 as Timing], [VID_010, t010 as Timing], [VID_013, t013 as Timing]];

/** Videolar sırayla planlanır; her plan öncekilerin geçmişini görür (tekrar önleme). */
export const PLANS: {plan: Plan; timing: Timing}[] = (() => {
  const hist: {opening?: string; tone0?: 'light' | 'dark'; transitions?: string[]}[] = [];
  return ORDER.map(([sb, t]) => {
    const p = plan(sb, t, hist);
    hist.push({opening: p.scenes[0].key, tone0: p.scenes[0].tone, transitions: p.scenes.map((s) => s.transitionIn)});
    return {plan: p, timing: t};
  });
})();

import type {Storyboard} from '../engine/types';

/** Tapu güvenlik kilidi — açılış: izometrik ev (açık zemin) */
export const VID_010: Storyboard = {
  id: 'VID_010', audio: 'audio/VID_010.mp3',
  emphasis: ['tapulu', 'sahte', 'habersiz', 'kilit', 'SMS', 'kimse', 'TAPU'],
  beats: [
    {scene: 'object', at: 0, tone: 'light', intent: 'hook', props: {
      object: {kind: 'house'}, objY: 980, variant: 'halftone', enterFrom: 'below',
      title: {text: 'Adına kayıtlı', at: {w: 'adına'}}, kicker: {text: 'Tapu', at: {w: 'tapulu'}},
      callouts: [
        {text: 'Evin', at: {w: 'evin'}, side: 'l', y: 640},
        {text: 'Arsan', at: {w: 'arsan'}, side: 'r', y: 1340},
      ]}},
    {scene: 'doc', at: {w: 'sahte'}, tone: 'dark', intent: 'risk', props: {
      title: 'Vekaletname', kicker: 'temsili', lines: [null, null, null, null, null, null], stamp: {text: 'SAHTE', at: {w: 'sahte', off: 0.25}},
      highlight: {i: 2, at: {w: 'satış'}}, head: {text: 'habersiz satış', at: {w: 'habersiz'}, serif: true}}},
    {scene: 'lock', at: {w: 'karşı'}, tone: 'light', intent: 'solution', caption: 'bottom', props: {
      closeAt: {w: 'kilit'}, title: {text: 'Bir dakikada', at: {w: 'dakikada'}}, sub: {text: 'kilit vur', at: {w: 'kilit'}}}},
    {scene: 'phone', at: {w: 'web'}, tone: 'dark', intent: 'explain', props: {
      header: 'Web Tapu', title: {text: 'tek bir ayar', at: {w: 'tek'}},
      steps: [{label: 'Güvenlik ayarı', at: {w: 'ayarı'}, icon: 'lock', toggle: true}],
      banner: {title: 'SMS onayı', body: 'Senin onayın olmadan olmaz', at: {w: 'sms'}}}},
    {scene: 'kinetic', at: {w: 'kimse'}, tone: 'light', intent: 'fact', caption: 'hidden', props: {
      variant: 'halftone', top: 560, impactAt: {w: 'dokunamıyor'},
      lines: [
        {text: 'Kimse mülküne', at: {w: 'kimse'}, size: 140},
        {text: 'dokunamıyor.', at: {w: 'dokunamıyor'}, style: 'serif', size: 150, color: 'red', punch: true},
      ]}},
    {scene: 'cta', at: {w: 'yorumlara'}, tone: 'dark', intent: 'cta', caption: 'hidden', props: {
      keyword: 'TAPU', at: {w: 'tapu', n: 3}, promise: 'Tapu güvenlik kilidini açma rehberi', promiseAt: {w: 'güvenlik'}, icon: 'lock'}},
  ],
  mascot: [
    {at: {w: 'sahte', off: 0.3}, to: {w: 'karşı', off: -0.15}, x: 770, y: 250, size: 200, pose: 'worry', enter: 'pop', exit: 'pop', emote: {e: '!', at: {w: 'habersiz'}}},
    {at: {w: 'kilit', off: 0.2}, to: {w: 'web', off: -0.15}, x: 90, y: 1200, size: 230, pose: 'cheer', enter: 'drop', exit: 'sink'},
    {at: {w: 'kimse', off: 0.1}, to: {w: 'yorumlara', off: -0.2}, x: 90, y: 1170, size: 230, pose: 'nod', enter: 'slideL', exit: 'slideL', emote: {e: '✓', at: {w: 'dokunamıyor'}}},
    {at: {w: 'güvenlik'}, to: 30, x: 80, y: 1180, size: 230, pose: 'holdUp', enter: 'peekB', exit: 'none', holdText: 'TAPU'},
  ],
  sfx: [
    {at: {w: 'evin'}, name: 'pop'}, {at: {w: 'arsan'}, name: 'pop'},
    {at: {w: 'sahte', off: 0.25}, name: 'stamp', vol: 0.8},
    {at: {w: 'kilit'}, name: 'lock', vol: 0.9},
    {at: {w: 'ayarı', off: 0.2}, name: 'click', vol: 0.8},
    {at: {w: 'sms'}, name: 'tick', vol: 0.7},
    {at: {w: 'dokunamıyor'}, name: 'impact', vol: 0.5},
  ],
};

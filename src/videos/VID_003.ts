import type {Storyboard} from '../engine/types';

/** Kredi hayat sigortası — açılış: sinematik kart objesi */
export const VID_003: Storyboard = {
  id: 'VID_003', audio: 'audio/VID_003.mp3',
  emphasis: ['binlerce', 'zorunlu', 'mecburi', 'iptal', 'kuruşuna', 'SİGORTA'],
  beats: [
    {scene: 'object', at: 0, tone: 'dark', intent: 'hook', caption: 'hidden', props: {
      object: {kind: 'card', props: {label: 'KREDİ'}}, objY: 930, variant: 'floor', enterFrom: 'spin',
      title: {text: 'Bankadan kredi çekerken', at: {w: 'bankadan'}},
      callouts: [
        {text: 'Binlerce liralık', at: {w: 'binlerce'}, side: 'r', y: 1250},
        {text: 'Hayat sigortası', at: {w: 'hayat'}, side: 'l', y: 1350},
      ]}},
    {scene: 'quote', at: {w: 'aslında'}, tone: 'light', intent: 'fact', caption: 'hidden', props: {
      pre: 'aslında yasal olarak', key: 'zorunlu değil.', at: {w: 'aslında'}, keyAt: {w: 'zorunlu'}, scribble: 'under'}},
    {scene: 'versus', at: {w: 'banka', n: 2}, tone: 'dark', intent: 'problem', caption: 'bottom', props: {
      a: {kicker: 'BANKA', title: '“Mecburi”', at: {w: 'mecburi'}, mark: 'x', markAt: {w: 'gösterse'}},
      b: {kicker: 'YASA', title: 'Zorunlu değil', at: {w: 'gösterse'}, mark: 'check', markAt: {w: 'de', off: 0.1}}}},
    {scene: 'checklist', at: {w: 'krediyi'}, tone: 'light', intent: 'explain', caption: 'hidden', props: {
      numbered: true, top: 380, items: [
        {text: 'Krediyi aldıktan sonra', at: {w: 'krediyi'}, icon: 'check'},
        {text: 'Şubeye bile gitmeden', at: {w: 'şubeye'}, icon: 'house'},
        {text: 'Poliçeyi iptal et', at: {w: 'poliçeyi'}, icon: 'x'},
      ]}},
    {scene: 'money', at: {w: 'paranı'}, tone: 'dark', intent: 'solution', caption: 'bottom', props: {
      from: 'POLİÇE', to: 'SEN', direction: 'up', at: {w: 'kuruşu'}, arriveAt: {w: 'geri'}, title: {text: 'kuruşu kuruşuna geri', at: {w: 'kuruşu'}}}},
    {scene: 'cta', at: {w: 'yorumlara'}, tone: 'light', intent: 'cta', caption: 'hidden', props: {
      keyword: 'SİGORTA', at: {w: 'sigorta', n: 2}, promise: 'Hayat sigortası parasını geri alma rehberi', promiseAt: {w: 'kredi', n: 3}}},
  ],
  mascot: [
    {at: {w: 'mecburi', off: -0.1}, to: {w: 'krediyi', off: -0.15}, x: 560, y: 170, size: 200, pose: 'no', enter: 'pop', exit: 'pop', emote: {e: '?', at: {w: 'gösterse'}}},
    {at: {w: 'alabilirsin'}, to: {w: 'yorumlara', off: -0.2}, x: 560, y: 1190, size: 220, pose: 'cheer', enter: 'drop', exit: 'sink', emote: {e: '₺', at: {w: 'alabilirsin', off: 0.3}}},
    {at: {w: 'parasını'}, to: 30, x: 90, y: 1180, size: 240, pose: 'wave', enter: 'slideL', exit: 'none'},
  ],
  sfx: [
    {at: {w: 'binlerce'}, name: 'pop'}, {at: {w: 'hayat'}, name: 'pop'},
    {at: {w: 'zorunlu'}, name: 'impact', vol: 0.5},
    {at: {w: 'gösterse'}, name: 'stamp', vol: 0.6},
    {at: {w: 'krediyi'}, name: 'click'}, {at: {w: 'şubeye'}, name: 'click'}, {at: {w: 'poliçeyi'}, name: 'click'},
    {at: {w: 'geri'}, name: 'ding', vol: 0.35},
  ],
};

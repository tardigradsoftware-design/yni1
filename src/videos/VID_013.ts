import type {Storyboard} from '../engine/types';

/** İnternet alışverişi iade — açılış: alıntı kinetiği (koyu), kargo kolisi metaforu */
export const VID_013: Storyboard = {
  id: 'VID_013', audio: 'audio/VID_013.mp3',
  emphasis: ['iade', 'kanunu', '6502', '14', 'gerekçe', 'cayma', 'bitirmez', 'İADE'],
  beats: [
    {scene: 'kinetic', at: 0, tone: 'dark', intent: 'hook', caption: 'hidden', props: {
      variant: 'giant', giant: 'İADE', top: 470,
      lines: [
        {text: 'İnternetten aldığın ürünü', at: {w: 'internetten'}, size: 80, color: 'mute'},
        {text: '‘paketi açıldı’', at: {w: 'paketi'}, style: 'serif', size: 160, scribble: {w: 'açıldı', kind: 'strike'}},
        {text: 'diye iade almıyorlarsa', at: {w: 'diye'}, size: 80},
      ]}},
    {scene: 'quote', at: {w: 'satıcı'}, tone: 'light', intent: 'problem', caption: 'hidden', props: {
      pre: 'Satıcı açıkça', key: 'kanunu çiğniyor.', at: {w: 'satıcı'}, keyAt: {w: 'kanunu'}, scribble: 'circle'}},
    {scene: 'bigNumber', at: {w: '6502'}, tone: 'dark', intent: 'fact', props: {
      value: '6502', at: {w: '6502'}, unit: 'sayılı kanun', unitAt: {w: 'sayılı'}}},
    {scene: 'object', at: {w: '14'}, tone: 'light', intent: 'explain', props: {
      object: {kind: 'calendar', props: {n: '14', label: 'GÜN'}}, objY: 960, variant: 'plain', enterFrom: 'above',
      title: {text: 'hiçbir gerekçe göstermeden', at: {w: 'hiçbir'}},
      callouts: [{text: 'Cayma hakkın var', at: {w: 'cayma'}, side: 'r', y: 1330}]}},
    {scene: 'object', at: {w: 'ürünü', n: 2}, tone: 'dark', intent: 'solution', props: {
      object: {kind: 'parcel', props: {openAt: {w: 'açmak'}}}, objY: 1000, variant: 'floor', enterFrom: 'below',
      title: {text: 'bu hakkı bitirmez.', at: {w: 'bu', n: 1}, serif: true, color: 'red'}, kicker: {text: 'Kutuyu açmak', at: {w: 'kutuyu'}},
      callouts: [{text: 'İncelemek için', at: {w: 'incelemek'}, side: 'l', y: 640}], impactAt: {w: 'bitirmez'}}},
    {scene: 'cta', at: {w: 'yorumlara'}, tone: 'light', intent: 'cta', caption: 'hidden', props: {
      keyword: 'İADE', at: {w: 'iade', n: 2}, promise: 'Satıcıyı mecbur bırakacak başvuru rehberi', promiseAt: {w: 'satıcıyı'}, icon: 'box'}},
  ],
  mascot: [
    {at: {w: 'kanunu', off: 0.1}, to: {w: '6502', off: -0.15}, x: 760, y: 340, size: 210, pose: 'no', enter: 'slideR', exit: 'slideR', emote: {e: '✗', at: {w: 'çiğniyor'}}},
    {at: {w: 'göstermeden'}, to: {w: 'ürünü', n: 2, off: -0.15}, x: 80, y: 1170, size: 220, pose: 'present', enter: 'peekB', exit: 'sink'},
    {at: {w: 'satıcıyı'}, to: 30, x: 90, y: 1180, size: 240, pose: 'cheer', enter: 'drop', exit: 'none', emote: {e: '✓', at: {w: 'başvuru'}}},
  ],
  sfx: [
    {at: {w: 'açıldı', off: 0.2}, name: 'paper', vol: 0.7},
    {at: {w: 'çiğniyor'}, name: 'impact', vol: 0.55},
    {at: {w: '6502'}, name: 'riser', vol: 0.4},
    {at: {w: '14'}, name: 'pop', vol: 0.7},
    {at: {w: 'cayma'}, name: 'pop'},
    {at: {w: 'açmak'}, name: 'paper', vol: 0.7},
    {at: {w: 'bitirmez'}, name: 'impact', vol: 0.5},
  ],
};

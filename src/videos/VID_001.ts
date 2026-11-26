import type {Storyboard} from '../engine/types';

/** e-Devlet'te unutulan alacaklar — açılış: kinetik tipografi (koyu) */
export const VID_001: Storyboard = {
  id: 'VID_001', audio: 'audio/VID_001.mp3',
  emphasis: ['birikmiş', 'haberin', 'para', 'zamanaşımına', 'devlete', 'PARA', 'sorgulama', 'hesabına'],
  beats: [
    {scene: 'kinetic', at: 0, tone: 'dark', intent: 'hook', caption: 'hidden', props: {
      giant: 'PARA', variant: 'giant',       lines: [
        {text: "e-Devlet'te", at: {w: 'e-devlet'}, style: 'track', size: 70, color: 'mute'},
        {text: 'adına birikmiş', at: {w: 'adına'}, size: 168, marker: 'birikmiş'},
        {text: 'haberin bile olmadığı', at: {w: 'haberin'}, style: 'serif', size: 104, color: 'red'},
      ]}},
    {scene: 'object', at: {w: 'devletin'}, tone: 'light', intent: 'problem', props: {
      object: {kind: 'coinStack'}, objY: 1000,
      title: {text: 'ödemeyi beklediği bir para', at: {w: 'ödemeyi'}, serif: true}, kicker: {text: 'Devletin sana', at: {w: 'devletin'}}}},
    {scene: 'checklist', at: {w: 'sağlık'}, tone: 'dark', intent: 'explain', caption: 'hidden', props: {
      top: 330, items: [
        {text: 'Sağlık iadeleri', at: {w: 'sağlık'}, icon: 'cross'},
        {text: 'Eski sigorta alacakları', at: {w: 'eski'}, icon: 'shield'},
        {text: 'Unutulan otomatik emeklilik kesintileri', at: {w: 'unutulan'}, icon: 'clock'},
      ]}},
    {scene: 'money', at: {w: 'zamanında'}, tone: 'light', intent: 'risk', caption: 'bottom', props: {
      from: 'SEN', to: 'DEVLET', direction: 'down', at: {w: 'uğrayıp'}, arriveAt: {w: 'devlete', off: 0.2},
      title: {text: 'zamanında çekilmezse', at: {w: 'zamanında'}}, stamp: {text: 'ZAMANAŞIMI', at: {w: 'zamanaşımına'}}}},
    {scene: 'cta', at: {w: 'yorumlara'}, tone: 'dark', intent: 'cta', caption: 'hidden', props: {
      keyword: 'PARA', at: {w: 'para', n: 2}, promise: 'Sorgulama ve hesabına çekme rehberi', promiseAt: {w: 'e-devlet', n: 2}}},
    {scene: 'phone', at: {w: 'saniyeler'}, tone: 'light', intent: 'solution', props: {
      header: 'Unutulan alacaklar', title: {text: 'saniyeler içinde', at: {w: 'saniyeler'}},
      steps: [
        {label: 'Sorgula', at: {w: 'sorgulama'}, icon: 'search'},
        {label: 'Hesabına çek', at: {w: 'hesabına'}, icon: 'arrow'},
      ],
      banner: {title: 'Rehber', body: 'Yorumlara PARA yaz', at: {w: 'rehberini'}}}},
  ],
  mascot: [
    {at: {w: 'birikmiş', off: 0.1}, to: {w: 'devletin', off: -0.15}, x: 390, y: 1130, size: 300, pose: 'shrug', enter: 'drop', exit: 'sink', emote: {e: '?', at: {w: 'haberin'}}},
    {at: {w: 'beklediği'}, to: {w: 'sağlık', off: -0.15}, x: 80, y: 1200, size: 230, pose: 'present', enter: 'slideL', exit: 'slideL'},
    {at: {w: 'zamanaşımına'}, to: {w: 'yorumlara', off: -0.2}, x: 80, y: 1210, size: 230, pose: 'worry', enter: 'peekB', exit: 'sink', emote: {e: '!', at: {w: 'devlete'}}},
    {at: {w: 'para', n: 2, off: 0.2}, to: {w: 'saniyeler', off: -0.15}, x: 90, y: 1250, size: 240, pose: 'cheer', enter: 'peekB', exit: 'sink'},
    {at: {w: 'sorgulama', off: -0.3}, to: 30, x: 40, y: 1200, size: 210, pose: 'pointR', enter: 'slideL', exit: 'none', emote: {e: '✓', at: {w: 'hesabına'}}},
  ],
  sfx: [
    {at: {w: 'birikmiş', off: 0.15}, name: 'pop', vol: 0.5},
    {at: {w: 'sağlık'}, name: 'click'}, {at: {w: 'eski'}, name: 'click'}, {at: {w: 'unutulan'}, name: 'click'},
    {at: {w: 'zamanaşımına'}, name: 'stamp', vol: 0.8},
    {at: {w: 'devlete', off: 0.2}, name: 'ding', vol: 0.35},
    {at: {w: 'sorgulama'}, name: 'tick'}, {at: {w: 'hesabına'}, name: 'tick'},
    {at: {w: 'rehberini'}, name: 'pop'},
  ],
};

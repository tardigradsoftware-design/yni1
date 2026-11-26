/**
 * MARKA SİSTEMİ — "Editorial Pop Cinema"
 * Sabit: kâğıt/mürekkep ikilisi, maskot kırmızısı tek marka vurgusu, sarı yalnızca fosforlu kalem.
 * Değişken: sahne zemini (açık/koyu), kompozisyon, metafor, kamera.
 */
export const C = {
  paper: '#F3EEE4',
  paper2: '#E9E2D4',
  ink: '#15171D',
  ink2: '#1E2129',
  ink3: '#2A2E39',
  red: '#E5483B', // maskotla aynı aile — tek marka vurgusu
  redDeep: '#B8322A',
  marker: '#FFD84A', // yalnızca vurgulayıcı kalem efekti
  mute: '#8B8478',
  white: '#FFFFFF',
};

export type Tone = 'light' | 'dark';
export const fg = (t: Tone) => (t === 'light' ? C.ink : C.paper);
export const bg = (t: Tone) => (t === 'light' ? C.paper : C.ink);

export const F = {
  display: '"Bricolage", "Inter Display", Inter, Arial, sans-serif',
  serif: '"InstrumentSerif", Georgia, serif',
  ui: 'Inter, Arial, sans-serif',
};

// Dikey güvenli alan (1080x1920)
// x: içerik kenar boşluğu (72 px platform sınırı + kamera payı)
export const SAFE = {x: 92, top: 140, bottom: 300, right: 72};
// Sağ alt platform butonları: bu bölgeye kritik içerik konmaz
export const UI_ZONE = {x: 880, y: 1180};

export const TYPE = {hero: 150, h1: 112, h2: 88, h3: 64, body: 46, label: 34, caption: 58};

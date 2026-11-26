export const FPS = 30;
export const W = 1080;
export const H = 1920;

export const theme = {
  ink: '#101317',
  ink2: '#171C22',
  card: '#1E242C',
  line: 'rgba(242,239,233,0.12)',
  text: '#F2EFE9',
  dim: 'rgba(242,239,233,0.55)',
  accent: '#78E0D0',
  font: 'Inter, "Inter Display", Arial, sans-serif',
};

// Güvenli alan (px)
export const SAFE = {side: 72, top: 140, bottom: 300};

export const s = (sec: number) => Math.round(sec * FPS);

import React from 'react';
import {C} from '../../brand/tokens';

/** Telefon çerçevesi — ekran içeriği children. Gerçek uygulama arayüzü taklidi değildir. */
export const Phone: React.FC<{w?: number; children: React.ReactNode; tilt?: number; rotY?: number; screen?: string}> = ({w = 560, children, tilt = 0, rotY = 0, screen = '#FBF8F2'}) => {
  const h = w * 2.05;
  return (
    <div>
      <div style={{position: 'relative', width: w, height: h, borderRadius: w * 0.14, background: '#0D0E12', padding: w * 0.035, boxSizing: 'border-box',
        transform: `rotate(${tilt}deg) skewY(${rotY * 0.22}deg) scaleX(${Math.cos((rotY * Math.PI) / 180)})`, boxShadow: '0 60px 120px rgba(0,0,0,0.45), inset 0 0 0 3px #2C2F38'}}>
        <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: w * 0.11, background: screen, overflow: 'hidden'}}>
          <div style={{position: 'absolute', top: w * 0.03, left: '50%', width: w * 0.28, height: w * 0.07, marginLeft: -w * 0.14, borderRadius: 99, background: '#0D0E12', zIndex: 5}} />
          {children}
        </div>
      </div>
    </div>
  );
};

/** Ekran içi satır öğesi */
export const Row: React.FC<{children: React.ReactNode; active?: boolean; style?: React.CSSProperties}> = ({children, active, style}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 22, padding: '26px 28px', borderRadius: 26, background: active ? C.ink : '#FFFFFF',
    color: active ? C.paper : C.ink, boxShadow: active ? '0 18px 40px rgba(0,0,0,0.25)' : '0 2px 0 rgba(0,0,0,0.06)', ...style}}>{children}</div>
);

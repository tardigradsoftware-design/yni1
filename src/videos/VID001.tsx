import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, Easing} from 'remotion';
import {theme, SAFE, s} from '../theme';
import {Background} from '../components/Background';
import {Subtitles, Cue} from '../components/Subtitles';
import {Mascot} from '../components/Mascot';
import {Scene} from '../components/Scene';
import {Pill, Rise, useIn} from '../components/ui';

/*
 VID_001 — sürüm v1 "Modern Kinetic Editorial Explainer"
 Zamanlamalar VID_001_kisa.mp3 içindeki sessizliklerden (ffmpeg silencedetect) çıkarıldı.
*/
export const VID001_DURATION = s(24.45);

const CUES: Cue[] = [
  {from: 0.3, to: 1.9, text: "e-Devlet'te adına birikmiş", hl: 'birikmiş'},
  {from: 1.9, to: 3.7, text: 'ama haberin bile olmadığı,', hl: 'haberin'},
  {from: 3.75, to: 5.05, text: 'devletin sana ödemeyi beklediği', hl: 'ödemeyi'},
  {from: 5.05, to: 6.6, text: 'bir para olabilir.', hl: 'para'},
  {from: 6.65, to: 8.05, text: 'Sağlık iadeleri,', hl: 'Sağlık'},
  {from: 8.05, to: 9.8, text: 'eski sigorta alacakları veya', hl: 'sigorta'},
  {from: 9.8, to: 12.6, text: 'unutulan otomatik emeklilik kesintileri', hl: 'emeklilik'},
  {from: 12.6, to: 13.9, text: 'zamanında çekilmezse', hl: 'çekilmezse'},
  {from: 13.9, to: 16.3, text: 'zamanaşımına uğrayıp devlete geçiyor.', hl: 'zamanaşımına'},
  {from: 16.3, to: 18.1, text: 'Yorumlara PARA yaz,', hl: 'PARA'},
  {from: 18.1, to: 20.0, text: "e-Devlet'ten unutulan paralarını", hl: 'unutulan'},
  {from: 20.0, to: 21.5, text: 'saniyeler içinde sorgulama', hl: 'sorgulama'},
  {from: 21.5, to: 23.05, text: 've hesabına çekme rehberini', hl: 'hesabına'},
  {from: 23.05, to: 24.45, text: 'hemen göndereyim.'},
];

// Sahne sınırları (sn)
const SC = {
  hook: [0, 3.72],
  wait: [3.72, 6.62],
  list: [6.62, 12.58],
  lapse: [12.58, 16.28],
  cta: [16.28, 18.08],
  guide: [18.08, 24.45],
};
const dur = (k: keyof typeof SC) => s(SC[k][1]) - s(SC[k][0]);

const Big: React.FC<{children: React.ReactNode; size?: number; color?: string}> = ({children, size = 112, color}) => (
  <div style={{fontFamily: theme.font, fontWeight: 900, fontSize: size, lineHeight: 0.98, letterSpacing: -3, color: color ?? theme.text}}>
    {children}
  </div>
);

const Content: React.FC<{children: React.ReactNode; top?: number}> = ({children, top = 260}) => (
  <div style={{position: 'absolute', left: SAFE.side, right: SAFE.side, top}}>{children}</div>
);

/* 1 — HOOK */
const Hook = () => {
  const f = useCurrentFrame();
  const strike = interpolate(f, [s(2.2), s(2.7)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  return (
    <Content top={430}>
      <Rise at={0} dist={30}><Pill accent>e-DEVLET</Pill></Rise>
      <div style={{height: 40}} />
      <Rise at={2}><Big size={128}>ADINA</Big></Rise>
      <Rise at={7}><Big size={128} color={theme.accent}>BİRİKMİŞ</Big></Rise>
      <Rise at={12}><Big size={128}>BİR PARA</Big></Rise>
      <div style={{height: 56}} />
      <Rise at={s(1.9)} dist={40}>
        <div style={{display: 'inline-block', position: 'relative', fontFamily: theme.font, fontWeight: 700, fontSize: 56, color: theme.text}}>
          haberin bile yok
          <div style={{position: 'absolute', left: 0, bottom: -10, height: 8, width: `${strike * 100}%`, background: theme.accent, borderRadius: 4}} />
        </div>
      </Rise>
    </Content>
  );
};

/* 2 — BEKLEYEN ÖDEME kartı */
const Waiting = () => {
  const f = useCurrentFrame();
  const card = useIn(2);
  const arrow = interpolate(f, [6, 26], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const amount = useIn(s(1.35));
  const blink = 0.55 + 0.45 * Math.abs(Math.sin(f / 7));
  return (
    <Content top={420}>
      <div style={{transform: `translateY(${(1 - card) * 120}px) scale(${0.92 + card * 0.08})`, opacity: card,
        background: theme.card, borderRadius: 40, padding: 56, border: `2px solid ${theme.line}`, boxShadow: '0 40px 80px rgba(0,0,0,0.4)'}}>
        <div style={{fontFamily: theme.font, fontWeight: 800, fontSize: 34, letterSpacing: 3, color: theme.accent}}>BEKLEYEN ÖDEME</div>
        <div style={{display: 'flex', alignItems: 'center', gap: 28, marginTop: 44}}>
          <div style={{fontFamily: theme.font, fontWeight: 900, fontSize: 64, color: theme.text}}>DEVLET</div>
          <div style={{flex: 1, height: 8, background: theme.line, borderRadius: 4, position: 'relative'}}>
            <div style={{position: 'absolute', inset: 0, width: `${arrow * 100}%`, background: theme.accent, borderRadius: 4}} />
            <div style={{position: 'absolute', right: -6, top: -14, width: 0, height: 0, borderLeft: '28px solid ' + (arrow > 0.95 ? theme.accent : theme.line), borderTop: '18px solid transparent', borderBottom: '18px solid transparent'}} />
          </div>
          <div style={{fontFamily: theme.font, fontWeight: 900, fontSize: 64, color: theme.text}}>SEN</div>
        </div>
        <div style={{height: 2, background: theme.line, margin: '48px 0'}} />
        <div style={{fontFamily: theme.font, fontWeight: 700, fontSize: 36, color: theme.dim}}>Tutar</div>
        <div style={{fontFamily: theme.font, fontWeight: 900, fontSize: 150, letterSpacing: -2, color: theme.accent,
          opacity: amount * blink, transform: `scale(${0.8 + amount * 0.2})`, transformOrigin: 'left center'}}>₺ ? ? ?</div>
      </div>
    </Content>
  );
};

/* 3 — Üç kalem */
const ICONS = {
  health: (c: string) => (<svg width="84" height="84" viewBox="0 0 84 84"><rect x="32" y="10" width="20" height="64" rx="5" fill={c} /><rect x="10" y="32" width="64" height="20" rx="5" fill={c} /></svg>),
  shield: (c: string) => (<svg width="84" height="84" viewBox="0 0 84 84"><path d="M42 6 L72 18 V40 C72 58 58 72 42 78 C26 72 12 58 12 40 V18 Z" fill="none" stroke={c} strokeWidth="9" strokeLinejoin="round" /><path d="M28 42 L38 52 L57 32" fill="none" stroke={c} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" /></svg>),
  clock: (c: string) => (<svg width="84" height="84" viewBox="0 0 84 84"><circle cx="42" cy="42" r="32" fill="none" stroke={c} strokeWidth="9" /><path d="M42 24 V42 L54 52" fill="none" stroke={c} strokeWidth="9" strokeLinecap="round" /></svg>),
};
const ITEMS = [
  {at: 6.65, icon: 'health' as const, title: 'Sağlık iadeleri'},
  {at: 8.05, icon: 'shield' as const, title: 'Eski sigorta alacakları'},
  {at: 9.8, icon: 'clock' as const, title: 'Unutulan otomatik emeklilik kesintileri'},
];
const List = () => {
  const f = useCurrentFrame();
  const base = s(SC.list[0]);
  return (
    <Content top={400}>
      <Rise at={0} dist={30}><Pill>UNUTULAN ALACAKLAR</Pill></Rise>
      <div style={{height: 48}} />
      {ITEMS.map((it, i) => {
        const at = s(it.at) - base;
        const next = ITEMS[i + 1] ? s(ITEMS[i + 1].at) - base : 1e9;
        const active = f >= at && f < next;
        const p = useIn(at);
        const c = active ? theme.accent : theme.dim;
        return (
          <div key={i} style={{display: 'flex', alignItems: 'center', gap: 36, padding: '34px 40px', marginBottom: 26, borderRadius: 32,
            background: active ? 'rgba(120,224,208,0.10)' : theme.card, border: `3px solid ${active ? theme.accent : theme.line}`,
            opacity: p, transform: `translateX(${(1 - p) * 220}px)`}}>
            <div style={{fontFamily: theme.font, fontWeight: 900, fontSize: 44, color: c, width: 40}}>{i + 1}</div>
            {ICONS[it.icon](c)}
            <div style={{fontFamily: theme.font, fontWeight: 800, fontSize: it.title.length > 26 ? 50 : 58, lineHeight: 1.08, color: active ? theme.text : 'rgba(242,239,233,0.75)'}}>{it.title}</div>
          </div>
        );
      })}
    </Content>
  );
};

/* 4 — Zamanaşımı: süre biter, para devlete geçer */
const Lapse = () => {
  const f = useCurrentFrame();
  const t0 = s(12.66) - s(SC.lapse[0]);
  const t1 = s(13.9) - s(SC.lapse[0]);
  const bar = interpolate(f, [t0, t1], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.quad)});
  const move = interpolate(f, [t1 + 6, t1 + 30], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const stamp = useIn(t1 + 30, {damping: 10, stiffness: 260});
  const boxW = 360;
  return (
    <Content top={400}>
      <div style={{fontFamily: theme.font, fontWeight: 800, fontSize: 36, letterSpacing: 3, color: theme.dim}}>ÇEKME SÜRESİ</div>
      <div style={{height: 34, borderRadius: 17, background: theme.card, marginTop: 20, overflow: 'hidden', border: `2px solid ${theme.line}`}}>
        <div style={{height: '100%', width: `${bar * 100}%`, background: bar > 0.25 ? theme.accent : theme.text, borderRadius: 17}} />
      </div>
      <div style={{position: 'relative', height: 520, marginTop: 90}}>
        {['SEN', 'DEVLET'].map((l, i) => (
          <div key={l} style={{position: 'absolute', top: 0, [i ? 'right' : 'left']: 0, width: boxW, height: 340, borderRadius: 36,
            border: `3px dashed ${i && move > 0.9 ? theme.accent : theme.line}`, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 30, boxSizing: 'border-box',
            fontFamily: theme.font, fontWeight: 900, fontSize: 56, color: theme.text}}>{l}</div>
        ))}
        <div style={{position: 'absolute', top: 50, left: interpolate(move, [0, 1], [boxW / 2 - 80, 936 - boxW / 2 - 80]),
          width: 160, height: 160, borderRadius: 80, background: theme.accent, display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: theme.font, fontWeight: 900, fontSize: 90, color: theme.ink, transform: `translateY(${-Math.sin(move * Math.PI) * 90}px)`}}>₺</div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 400, textAlign: 'center', opacity: stamp, transform: `scale(${1.6 - stamp * 0.6}) rotate(-4deg)`}}>
          <span style={{display: 'inline-block', fontFamily: theme.font, fontWeight: 900, fontSize: 84, letterSpacing: 2, color: theme.accent, border: `6px solid ${theme.accent}`, borderRadius: 18, padding: '6px 28px'}}>ZAMANAŞIMI</span>
        </div>
      </div>
    </Content>
  );
};

/* 5 — CTA: Yorumlara PARA yaz */
const Cta = () => {
  const f = useCurrentFrame();
  const typed = Math.min(4, Math.max(0, Math.floor((f - 6) / 3)));
  const bubble = useIn(0, {damping: 12, stiffness: 240});
  const cursor = Math.floor(f / 8) % 2 === 0;
  return (
    <Content top={500}>
      <div style={{fontFamily: theme.font, fontWeight: 800, fontSize: 64, color: theme.text, textAlign: 'center'}}>Yorumlara yaz</div>
      <div style={{height: 50}} />
      <div style={{position: 'relative', margin: '0 auto', width: 820, padding: '70px 0', borderRadius: 48, background: theme.card, border: `4px solid ${theme.accent}`,
        textAlign: 'center', transform: `scale(${0.7 + bubble * 0.3})`, opacity: bubble}}>
        <span style={{fontFamily: theme.font, fontWeight: 900, fontSize: 220, letterSpacing: -4, color: theme.accent}}>{'PARA'.slice(0, typed)}</span>
        <span style={{display: 'inline-block', width: 12, height: 180, marginLeft: 8, background: theme.text, opacity: cursor && typed < 4 ? 1 : 0, verticalAlign: 'middle'}} />
        <div style={{position: 'absolute', left: 110, bottom: -46, width: 0, height: 0, borderTop: `46px solid ${theme.accent}`, borderRight: '46px solid transparent'}} />
      </div>
    </Content>
  );
};

/* 6 — Rehber: sorgula → hesabına çek */
const Guide = () => {
  const base = s(SC.guide[0]);
  const steps = [
    {at: s(20.0) - base, n: '1', t: 'Sorgula', sub: 'saniyeler içinde', icon: (c: string) => (<svg width="90" height="90" viewBox="0 0 90 90"><circle cx="38" cy="38" r="26" fill="none" stroke={c} strokeWidth="10" /><path d="M58 58 L80 80" stroke={c} strokeWidth="12" strokeLinecap="round" /></svg>)},
    {at: s(21.5) - base, n: '2', t: 'Hesabına çek', sub: 'e-Devlet üzerinden', icon: (c: string) => (<svg width="90" height="90" viewBox="0 0 90 90"><rect x="8" y="30" width="74" height="50" rx="10" fill="none" stroke={c} strokeWidth="9" /><path d="M45 4 V40 M30 26 L45 41 L60 26" fill="none" stroke={c} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" /></svg>)},
  ];
  const f = useCurrentFrame();
  const done = s(23.05) - base;
  return (
    <Content top={360}>
      <Rise at={0} dist={30}><Pill accent>REHBER</Pill></Rise>
      <div style={{height: 30}} />
      <Rise at={3}><Big size={96}>Unutulan paralarını</Big></Rise>
      <Rise at={8}><Big size={96} color={theme.accent}>bul ve çek</Big></Rise>
      <div style={{height: 60}} />
      {steps.map((st) => {
        const p = useIn(st.at);
        const lit = f >= st.at;
        const c = lit ? theme.accent : theme.dim;
        return (
          <div key={st.n} style={{display: 'flex', alignItems: 'center', gap: 34, padding: '30px 40px', marginBottom: 24, borderRadius: 32,
            background: theme.card, border: `3px solid ${lit && f < done ? theme.accent : theme.line}`, opacity: 0.25 + p * 0.75, transform: `translateY(${(1 - p) * 40}px)`}}>
            {st.icon(c)}
            <div>
              <div style={{fontFamily: theme.font, fontWeight: 900, fontSize: 64, color: theme.text}}>{st.t}</div>
              <div style={{fontFamily: theme.font, fontWeight: 600, fontSize: 36, color: theme.dim}}>{st.sub}</div>
            </div>
          </div>
        );
      })}
    </Content>
  );
};

export const VID001: React.FC = () => {
  const seq = (k: keyof typeof SC) => ({from: s(SC[k][0]), durationInFrames: dur(k)});
  return (
    <AbsoluteFill style={{backgroundColor: theme.ink}}>
      <Background />
      <Sequence {...seq('hook')}><Scene dur={dur('hook')} enter="push"><Hook /></Scene></Sequence>
      <Sequence {...seq('wait')}><Scene dur={dur('wait')} enter="wipe"><Waiting /></Scene></Sequence>
      <Sequence {...seq('list')}><Scene dur={dur('list')} enter="push"><List /></Scene></Sequence>
      <Sequence {...seq('lapse')}><Scene dur={dur('lapse')} enter="wipe"><Lapse /></Scene></Sequence>
      <Sequence {...seq('cta')}><Scene dur={dur('cta')} enter="push"><Cta /></Scene></Sequence>
      <Sequence {...seq('guide')}><Scene dur={dur('guide')} enter="wipe"><Guide /></Scene></Sequence>

      {/* Maskot: yalnızca vurgu/reaksiyon anlarında, sol tarafta, altyazının üstünde */}
      <Mascot from={s(4.3)} to={s(6.4)} x={SAFE.side} y={1150} size={250} action="peek" />
      <Mascot from={s(14.0)} to={s(16.1)} x={SAFE.side + 20} y={1180} size={250} action="worry" />
      <Mascot from={s(21.6)} to={s(24.3)} x={SAFE.side} y={1140} size={250} action="point" />

      <Subtitles cues={CUES} />
      <Audio src={staticFile('VID_001_kisa.mp3')} />
    </AbsoluteFill>
  );
};

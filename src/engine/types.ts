import type {Tone} from '../brand/tokens';
import type {TKind} from '../lib/transitions';
import type {CapSlot} from '../lib/captions';
import type {SfxName} from '../lib/sfx';
import type {Pose, Emote} from '../lib/mascot/Mascot';

/** Zaman referansı: saniye ya da senaryodaki kelime (n. geçiş) */
export type Anchor = number | {w: string; n?: number; edge?: 'start' | 'end'; off?: number};

export type CamPreset = 'pushIn' | 'pullOut' | 'driftL' | 'driftR' | 'riseUp' | 'sinkDown' | 'still' | 'orbit';

export type Beat = {
  scene: string; // sahne kayıt anahtarı (scenes/registry)
  at: Anchor;
  props?: Record<string, unknown>;
  tone?: Tone;
  caption?: CapSlot;
  transition?: TKind; // bu sahneye GİRİŞ geçişi
  camera?: CamPreset;
  intent?: 'hook' | 'problem' | 'explain' | 'fact' | 'risk' | 'solution' | 'cta';
};

export type MascotCue = {
  at: Anchor; to: Anchor; x: number; y: number; size?: number; pose?: Pose;
  enter?: 'pop' | 'slideL' | 'slideR' | 'drop' | 'peekB' | 'none'; exit?: 'pop' | 'slideL' | 'slideR' | 'sink' | 'none';
  emote?: {e: Emote; at: Anchor}; holdText?: string;
};

export type SfxCueA = {at: Anchor; name: SfxName; vol?: number};

export type Storyboard = {
  id: string;
  audio: string;
  emphasis: string[]; // altyazıda vurgulanacak kelimeler (senaryodan)
  beats: Beat[];
  mascot: MascotCue[];
  sfx?: SfxCueA[];
  seed?: number;
};

export type Word = {w: string; start: number; end: number};
export type Timing = {id: string; duration: number; words: Word[]};

/** Planlayıcı çıktısı (tamamen kare cinsinden, deterministik) */
export type PlannedScene = {
  key: string; from: number; to: number; tone: Tone; caption: CapSlot; transitionIn: TKind; camera: CamPreset;
  props: Record<string, unknown>; intent?: Beat['intent']; idx: number;
};
export type Plan = {
  id: string; frames: number; scenes: PlannedScene[];
  words: {w: string; f0: number; f1: number}[];
  mascot: (Omit<MascotCue, 'at' | 'to' | 'emote'> & {from: number; to: number; emote?: {e: Emote; at: number}})[];
  sfx: {f: number; name: SfxName; vol?: number}[];
  emphasis: string[]; audio: string; report: string[];
};

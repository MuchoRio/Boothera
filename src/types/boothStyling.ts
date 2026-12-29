import type { BlurEffectConfig, BlurMode, PoseBlurTarget } from '../config/blurEffect';

export type { BlurEffectConfig, BlurMode, PoseBlurTarget };

export type GrainLevel = 'off' | 'subtle' | 'strong';

export type FaceArAnimalId = 'fox' | 'dog' | 'cat' | 'bunny' | 'bear' | 'panda';

export type FaceArFilterId =
  | 'none'
  | FaceArAnimalId
  | 'fox:auburn'
  | 'fox:kitsune'
  | 'fox:silver'
  | 'fox:sakura'
  | 'dog:caramel'
  | 'dog:kuro-inu'
  | 'dog:shiro-inu'
  | 'dog:spotted'
  | 'cat:shiro-neko'
  | 'cat:kuro-neko'
  | 'cat:orange'
  | 'cat:calico'
  | 'bunny:snow'
  | 'bunny:kuro-usagi'
  | 'bunny:mocha'
  | 'bunny:berry'
  | 'bear:honey'
  | 'bear:kuro-kuma'
  | 'bear:shiro-kuma'
  | 'bear:strawberry'
  | 'panda:classic'
  | 'panda:red-panda'
  | 'panda:mocha-panda'
  | 'panda:sakura-panda';

export type FilterId =
  | 'original'
  | 'seongsu'
  | 'haru'
  | 'warm35'
  | 'noir'
  | 'milktea'
  | 'peach'
  | 'tokyo'
  | 'kodak'
  | 'y2k'
  | 'dream'
  | 'sepia'
  | 'rose'
  | 'matcha-film'
  | 'lavender'
  | 'butter';

export type FrameId = 'white' | 'obsidian' | 'cream' | 'blush' | 'sky' | 'matcha';

export type PaperPatternId =
  | 'quilted'
  | 'puff-hearts'
  | 'pearls'
  | 'ribbed'
  | 'waffle'
  | 'fluted'
  | 'puff-stars'
  | 'linen'
  | 'foil'
  | 'polka'
  | 'waves'
  | 'swirl'
  | 'wavy-checker'
  | 'terrazzo'
  | 'aura'
  | 'scallop'
  | 'hearts'
  | 'bows'
  | 'clouds'
  | 'confetti'
  | 'sparkles'
  | 'diagonal'
  | 'gingham'
  | 'checker'
  | 'stripes'
  | 'grid'
  | 'stars';

export type PaperPatternScale = 'compact' | 'normal' | 'bold';

export type PaperPatternRelief = 'flat' | 'raised' | 'deboss';

export type StripFrameStyle = 'framed' | 'seamless';

export type StripPanelRatioPreset = 'auto' | '4:3' | '1:1' | '3:4' | '16:9';

export type EffectTargetSide = 'both' | 'left' | 'right';

export interface PaperBackgroundConfig {
  mode: 'preset' | 'custom-color' | 'pattern' | 'image';
  customColor: string;
  patternId: PaperPatternId;
  patternColor: string;
  patternScale?: PaperPatternScale;
  patternRelief?: PaperPatternRelief;
  imageDataUrl: string | null;
  imageFit: 'cover' | 'tile';
  framed1Cut?: boolean;
  stripFrameStyle?: StripFrameStyle;
  panelRatio?: StripPanelRatioPreset;
  frameTemplateId?: string | null;
  customFrameOverlayUrl?: string | null;
}

export type PrintWindowTone = 'warm-bw' | 'grain-bw' | 'color-pop';

export type PrintWindowAlign = 'left' | 'center' | 'right';

export type PrintWindowFontId = 'gaegu' | 'nanum-pen' | 'caveat';

export type PrintWindowOutputMode = 'scene' | 'box-only';

export interface PrintWindowConfig {
  enabled: boolean;
  outputMode: PrintWindowOutputMode;
  tone: PrintWindowTone;
  align: PrintWindowAlign;
  widthPct: number;
  heightPct: number;
  offsetX: number;
  offsetY: number;
  noteText: string;
  noteFont: PrintWindowFontId;
  noteOffsetX: number;
  noteOffsetY: number;
  staggeredNote: boolean;
  targetSide?: EffectTargetSide;
  targetCuts?: number[] | null;
}

export type MoodLightPresetId = 'red-flash' | 'infrared' | 'sunset' | 'midnight';

export type MoodLightSpotId = 'face' | 'center' | 'top-left' | 'top-right';

export interface MoodLightConfig {
  enabled: boolean;
  preset: MoodLightPresetId;
  spot: MoodLightSpotId;
  intensity: number;
  targetSide?: EffectTargetSide;
  targetCuts?: number[] | null;
}

export interface EffectOptions {
  vignette: boolean;
  grainLevel: GrainLevel;
  ledDateStamp: boolean;
  blur?: BlurEffectConfig;
  printWindow: PrintWindowConfig;
  moodLight: MoodLightConfig;
}

export interface FilterPreset {
  id: FilterId;
  label: string;
  cssFilter: string;
  overlayRgba: string | null;
  grainAlpha: number;
  swatchColor: string;
}

export interface FramePreset {
  id: FrameId;
  label: string;
  bgColor: string;
  inkColor: string;
  mutedInkColor: string;
  slotBgColor: string;
  borderColor: string;
}

import type { EffectOptions, FilterId, FilterPreset, FramePreset, PaperBackgroundConfig } from './boothStyling';

export * from './boothStyling';

export type LayoutId = '1cut' | '2cut' | '3cut' | '4cut' | '6cut' | 'story';

export type SplitMode = 'full' | 'half';

export type CaptureSide = 'all' | 'left' | 'right';

export type FrameOverlayId =
  | 'none' | 'poses' | 'solo-guides' | 'shapes' | 'film' | 'polaroid' | 'editorial' | 'stamp'
  | 'washi' | 'vhs' | 'bevel' | 'corners' | 'contact' | 'stitch' | 'digicam' | 'lace';

export type StudioShootMode = 'pose-match' | 'free-strip' | 'split-lr';

export type CutShapeId =
  | 'rect' | 'arch' | 'pill' | 'ticket' | 'heart'
  | 'scallop' | 'star' | 'oval' | 'clover' | 'diamond';

export type FrameTemplateCategory = 'all' | 'digital' | 'couple' | 'cute' | 'series' | 'music' | 'birthday';

export interface CollageSlotSpec {
  xPct: number;
  yPct: number;
  wPct: number;
  hPct: number;
  radius?: number;
}

export type FrameTemplateSizeFilter = 'all' | 'strip' | '2cut-3cut' | '6cut' | 'story';

export interface GalleryFrameSelection {
  layoutId: LayoutId;
  frameTemplateId: string | null;
  customFrameOverlayUrl: string | null;
  bgColor: string;
  caption: string;
  label: string;
  targetSplitMode?: SplitMode;
  nonce: number;
}

export type MotionClipDuration = 0 | 1.5 | 2;

export type MotionPlaybackStyle = 'loop' | 'boomerang';

export interface PoseCustomization {
  couplePoses: string[];
  soloGuides: string[];
  showIdeaCard: boolean;
  customRefImageUrl: string | null;
}

export type TimerSeconds = 0 | 3 | 5 | 10;

export type CaptureMode = 'auto' | 'single';

export type ThemeMode = 'light' | 'dark';

export type StudioPaletteId = 'forest' | 'cobalt' | 'orange' | 'espresso';

export type CameraStatus = 'idle' | 'requesting' | 'ready' | 'denied' | 'unavailable';

export interface CapturedShot {
  id: string;
  dataUrl: string;
  originalUrl?: string;
  motionFrames?: string[];
  source: 'camera' | 'upload';
  capturedAt: number;
}

export interface StripSticker {
  id: string;
  content: string;
  xPct: number;
  yPct: number;
  size: number;
  rotation: number;
  outlined: boolean;
}

export interface LayoutPreset {
  id: LayoutId;
  label: string;
  shortLabel: string;
  columns: number;
  rows: number;
  slotCount: number;
  baseWidth: number;
  paddingX: number;
  paddingTop: number;
  gap: number;
  footerHeight: number;
  slotAspect: number;
  slotRadius: number;
}

export interface CornerRadii {
  tl: number;
  tr: number;
  br: number;
  bl: number;
}

export interface StripSlotRect {
  index: number;
  cutIndex: number;
  side: 'full' | 'left' | 'right';
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  radii: CornerRadii;
}

export interface StripCutGroup {
  cutIndex: number;
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
  slotIndices: number[];
}

export interface StripGeometry {
  width: number;
  height: number;
  paddingX: number;
  footerY: number;
  footerHeight: number;
  slotRadius: number;
  slots: StripSlotRect[];
  cuts: StripCutGroup[];
}

export interface StyleOverridesMap {
  slotFilters: Readonly<Record<number, FilterId>>;
  cutOverlays: Readonly<Record<number, FrameOverlayId>>;
}

export interface StripRenderOptions {
  layout: LayoutPreset;
  splitMode: SplitMode;
  filter: FilterPreset;
  slotFilterOverrides?: Readonly<Record<number, FilterId>>;
  frame: FramePreset;
  paperBackground?: PaperBackgroundConfig;
  frameOverlay: FrameOverlayId;
  cutOverlayOverrides?: Readonly<Record<number, FrameOverlayId>>;
  cutPoseIds?: ReadonlyArray<string>;
  bakePoseOverlay: boolean;
  effects: EffectOptions;
  stickers: ReadonlyArray<StripSticker>;
  selectedStickerId?: string | null;
  caption: string;
  showDateStamp: boolean;
  scale?: number;
  date?: Date;
  skipForeground?: boolean;
  shouldAbort?: () => boolean;
}

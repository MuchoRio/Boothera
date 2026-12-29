import type { EffectTargetSide } from '../types/boothStyling';

export type BlurMode = 'off' | 'shake' | 'zoom' | 'spin' | 'soft';

export type PoseBlurTarget = 'both' | 'user' | 'sample';

export interface BlurEffectConfig {
  mode: BlurMode;
  intensity: number;
  poseTarget?: PoseBlurTarget;
  targetSide?: EffectTargetSide;
}

export const BLUR_INTENSITY_MIN = 0;
export const BLUR_INTENSITY_MAX = 100;
export const BLUR_INTENSITY_DEFAULT = 55;

export const DEFAULT_BLUR_EFFECT: BlurEffectConfig = {
  mode: 'off',
  intensity: BLUR_INTENSITY_DEFAULT,
  poseTarget: 'both',
  targetSide: 'both',
};

export const BLUR_MODE_OPTIONS: ReadonlyArray<{ id: BlurMode; label: string }> = [
  { id: 'off', label: 'Off' },
  { id: 'shake', label: 'Shake' },
  { id: 'zoom', label: 'Zoom' },
  { id: 'spin', label: 'Spin' },
  { id: 'soft', label: 'Soft' },
];

export const BLUR_INTENSITY_PRESETS: ReadonlyArray<{ label: string; value: number }> = [
  { label: 'Low', value: 25 },
  { label: 'Med', value: 55 },
  { label: 'Chaos', value: 90 },
];

export const POSE_BLUR_TARGET_OPTIONS: ReadonlyArray<{ id: PoseBlurTarget; label: string }> = [
  { id: 'both', label: 'Both' },
  { id: 'user', label: 'My Photo' },
  { id: 'sample', label: 'Pose' },
];

export const CLASSIC_BLUR_SIDE_OPTIONS: ReadonlyArray<{ id: EffectTargetSide; label: string }> = [
  { id: 'both', label: 'Both' },
  { id: 'left', label: 'Left' },
  { id: 'right', label: 'Right' },
];

export function clampBlurIntensity(value: number): number {
  if (!Number.isFinite(value)) return BLUR_INTENSITY_DEFAULT;
  return Math.min(BLUR_INTENSITY_MAX, Math.max(BLUR_INTENSITY_MIN, Math.round(value)));
}

export function isBlurMode(value: unknown): value is BlurMode {
  return value === 'off' || value === 'shake' || value === 'zoom' || value === 'spin' || value === 'soft';
}

export function isBlurActive(config?: BlurEffectConfig | null): boolean {
  return Boolean(config && config.mode !== 'off' && clampBlurIntensity(config.intensity) > 0);
}

export function sanitizeBlurEffect(raw?: Partial<BlurEffectConfig> | null): BlurEffectConfig {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_BLUR_EFFECT };
  const mode: BlurMode = isBlurMode(raw.mode) ? raw.mode : 'off';
  const intensity = typeof raw.intensity === 'number' ? clampBlurIntensity(raw.intensity) : BLUR_INTENSITY_DEFAULT;
  const poseTarget: PoseBlurTarget =
    raw.poseTarget === 'user' || raw.poseTarget === 'sample' || raw.poseTarget === 'both' ? raw.poseTarget : 'both';
  const targetSide: EffectTargetSide =
    raw.targetSide === 'left' || raw.targetSide === 'right' || raw.targetSide === 'both' ? raw.targetSide : 'both';
  return { mode, intensity, poseTarget, targetSide };
}

export function shouldApplyBlurToPosePanel(config: BlurEffectConfig | undefined, isSample: boolean): boolean {
  if (!isBlurActive(config)) return false;
  const target = config?.poseTarget ?? 'both';
  if (target === 'both') return true;
  return isSample ? target === 'sample' : target === 'user';
}

export function shouldApplyBlurToClassicSlot(
  config: BlurEffectConfig | undefined,
  slotSide: 'full' | 'left' | 'right',
): boolean {
  if (!isBlurActive(config)) return false;
  if (slotSide === 'full') return true;
  const target = config?.targetSide ?? 'both';
  return target === 'both' || target === slotSide;
}

export interface LiveBlurSpec {
  active: boolean;
  mode: BlurMode;
  cssFilterSuffix: string;
  scaleBoost: number;
  zoomPerimeterBlurPx: number;
}

export function computeLiveBlurSpec(config: BlurEffectConfig | undefined): LiveBlurSpec {
  if (!isBlurActive(config) || !config) {
    return { active: false, mode: 'off', cssFilterSuffix: '', scaleBoost: 1, zoomPerimeterBlurPx: 0 };
  }
  const t = clampBlurIntensity(config.intensity) / 100;
  if (config.mode === 'shake') {
    // Pure GPU CSS blur avoids iOS/Safari WebKit blank-frame bugs with SVG url(#...) on <video>
    const shakePx = Number((1.1 + t * 5.8).toFixed(2));
    return {
      active: true,
      mode: 'shake',
      cssFilterSuffix: `blur(${shakePx}px)`,
      scaleBoost: Number((1 + 0.03 + t * 0.07).toFixed(3)),
      zoomPerimeterBlurPx: 0,
    };
  }
  if (config.mode === 'zoom' || config.mode === 'spin') {
    const centerBlur = Number((0.4 + t * (config.mode === 'spin' ? 2.0 : 2.4)).toFixed(2));
    const perimeterBlur = Number((2.2 + t * 11.5).toFixed(2));
    return {
      active: true,
      mode: config.mode,
      cssFilterSuffix: `blur(${centerBlur}px)`,
      scaleBoost: Number((1 + 0.03 + t * 0.08).toFixed(3)),
      zoomPerimeterBlurPx: perimeterBlur,
    };
  }
  const softPx = Number((0.9 + t * 8.5).toFixed(2));
  return {
    active: true,
    mode: 'soft',
    cssFilterSuffix: `blur(${softPx}px)`,
    scaleBoost: Number((1 + 0.02 + t * 0.06).toFixed(3)),
    zoomPerimeterBlurPx: 0,
  };
}

export function appendCssFilter(baseFilter: string, suffix: string): string {
  const cleanSuffix = suffix.trim();
  if (!cleanSuffix) return baseFilter || 'none';
  if (!baseFilter || baseFilter === 'none') return cleanSuffix;
  return `${baseFilter} ${cleanSuffix}`;
}

export function composeLiveTransformWithBlur(baseTransform: string, scaleBoost: number): string {
  if (scaleBoost <= 1.001) return baseTransform || 'none';
  const boost = `scale(${scaleBoost})`;
  if (!baseTransform || baseTransform === 'none') return boost;
  return `${baseTransform} ${boost}`;
}

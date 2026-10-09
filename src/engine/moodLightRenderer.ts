import type {
  MoodLightConfig,
  MoodLightPresetId,
  MoodLightSpotId,
} from '../types/booth';

export interface MoodLightRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type RgbaTuple = readonly [number, number, number, number];

export interface MoodLightPresetSpec {
  id: MoodLightPresetId;
  label: string;
  surroundRgba: RgbaTuple;
  colorCore: RgbaTuple;
  colorMid: RgbaTuple;
  bloomCore: RgbaTuple;
  bloomMid: RgbaTuple;
  fullFrameTint: boolean;
  swatch: string;
}

export interface MoodLightSpotSpec {
  id: MoodLightSpotId;
  label: string;
  xPct: number;
  yPct: number;
}

export const DEFAULT_MOOD_LIGHT: MoodLightConfig = {
  enabled: false,
  preset: 'red-flash',
  spot: 'face',
  intensity: 0.85,
};

export const MOOD_LIGHT_PRESETS: readonly MoodLightPresetSpec[] = [
  {
    id: 'red-flash',
    label: 'Red Flash',
    surroundRgba: [6, 3, 3, 0.82],
    colorCore: [255, 32, 18, 0.92],
    colorMid: [220, 20, 14, 0.64],
    bloomCore: [255, 52, 28, 0.44],
    bloomMid: [210, 18, 12, 0.18],
    fullFrameTint: false,
    swatch: '#E02418',
  },
  {
    id: 'infrared',
    label: 'Infrared',
    surroundRgba: [8, 2, 4, 0.72],
    colorCore: [255, 20, 56, 0.90],
    colorMid: [228, 18, 44, 0.78],
    bloomCore: [255, 68, 48, 0.38],
    bloomMid: [215, 22, 42, 0.20],
    fullFrameTint: true,
    swatch: '#D81B48',
  },
  {
    id: 'sunset',
    label: 'Sunset Beam',
    surroundRgba: [12, 6, 4, 0.68],
    colorCore: [255, 118, 44, 0.84],
    colorMid: [232, 82, 32, 0.54],
    bloomCore: [255, 152, 74, 0.36],
    bloomMid: [224, 96, 42, 0.15],
    fullFrameTint: false,
    swatch: '#E86A2C',
  },
  {
    id: 'midnight',
    label: 'Midnight Blue',
    surroundRgba: [4, 7, 14, 0.76],
    colorCore: [38, 134, 255, 0.84],
    colorMid: [26, 86, 220, 0.56],
    bloomCore: [76, 178, 255, 0.34],
    bloomMid: [34, 108, 232, 0.14],
    fullFrameTint: false,
    swatch: '#2678E8',
  },
];

export const MOOD_LIGHT_SPOTS: readonly MoodLightSpotSpec[] = [
  { id: 'face', label: 'Face', xPct: 0.50, yPct: 0.42 },
  { id: 'center', label: 'Center', xPct: 0.50, yPct: 0.52 },
  { id: 'top-left', label: 'Top-Left', xPct: 0.34, yPct: 0.34 },
  { id: 'top-right', label: 'Top-Right', xPct: 0.66, yPct: 0.34 },
];

export function rgbaString(tuple: RgbaTuple, intensityScale: number): string {
  const alpha = Math.min(1, Math.max(0, tuple[3] * intensityScale));
  return `rgba(${tuple[0]}, ${tuple[1]}, ${tuple[2]}, ${alpha.toFixed(3)})`;
}

export function getMoodLightPresetSpec(id: MoodLightPresetId): MoodLightPresetSpec {
  return MOOD_LIGHT_PRESETS.find((p) => p.id === id) ?? MOOD_LIGHT_PRESETS[0]!;
}

export function computeMoodSpotCenter(
  x: number,
  y: number,
  w: number,
  h: number,
  spotId: MoodLightSpotId,
): { cx: number; cy: number; xPct: number; yPct: number } {
  const spot = MOOD_LIGHT_SPOTS.find((s) => s.id === spotId) ?? MOOD_LIGHT_SPOTS[0]!;
  return {
    cx: x + w * spot.xPct,
    cy: y + h * spot.yPct,
    xPct: spot.xPct * 100,
    yPct: spot.yPct * 100,
  };
}

export function drawMoodLightOnCut(
  ctx: CanvasRenderingContext2D,
  rect: MoodLightRect,
  config: MoodLightConfig,
): void {
  const spec = getMoodLightPresetSpec(config.preset);
  const intensity = Math.min(1, Math.max(0.3, Number.isFinite(config.intensity) ? config.intensity : 0.85));
  const { cx, cy } = computeMoodSpotCenter(rect.x, rect.y, rect.width, rect.height, config.spot);
  const radius = Math.hypot(rect.width, rect.height) * 0.52;

  ctx.save();
  ctx.beginPath();
  ctx.rect(rect.x, rect.y, rect.width, rect.height);
  ctx.clip();

  const surroundGrad = ctx.createRadialGradient(cx, cy, radius * 0.20, cx, cy, radius * 0.96);
  surroundGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
  surroundGrad.addColorStop(1, rgbaString(spec.surroundRgba, intensity));
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = surroundGrad;
  ctx.fillRect(rect.x, rect.y, rect.width, rect.height);

  const colorGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * 0.78);
  colorGrad.addColorStop(0, rgbaString(spec.colorCore, intensity));
  colorGrad.addColorStop(0.48, rgbaString(spec.colorMid, intensity));
  colorGrad.addColorStop(
    1,
    spec.fullFrameTint ? rgbaString(spec.colorMid, intensity * 0.65) : 'rgba(0, 0, 0, 0)',
  );
  ctx.globalCompositeOperation = 'color';
  ctx.fillStyle = colorGrad;
  ctx.fillRect(rect.x, rect.y, rect.width, rect.height);

  const bloomGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * 0.64);
  bloomGrad.addColorStop(0, rgbaString(spec.bloomCore, intensity));
  bloomGrad.addColorStop(0.46, rgbaString(spec.bloomMid, intensity));
  bloomGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = bloomGrad;
  ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
  ctx.restore();
}

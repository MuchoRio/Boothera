import type {
  FramePreset,
  PaperBackgroundConfig,
  PaperPatternId,
  PaperPatternRelief,
  PaperPatternScale,
} from '../types/booth';

export interface PaperPatternSpec {
  id: PaperPatternId;
  label: string;
  tactile?: boolean;
}

export const PAPER_PATTERN_PRESETS: readonly PaperPatternSpec[] = [
  { id: 'quilted', label: 'Quilted', tactile: true },
  { id: 'puff-hearts', label: 'Puff Hearts', tactile: true },
  { id: 'pearls', label: 'Pearls', tactile: true },
  { id: 'ribbed', label: 'Ribbed', tactile: true },
  { id: 'waffle', label: 'Waffle', tactile: true },
  { id: 'fluted', label: 'Fluted', tactile: true },
  { id: 'puff-stars', label: 'Puff Stars', tactile: true },
  { id: 'linen', label: 'Linen', tactile: true },
  { id: 'foil', label: 'Foil Shine', tactile: true },
  { id: 'polka', label: 'Polka Dot' },
  { id: 'waves', label: 'Waves' },
  { id: 'swirl', label: 'Swirl' },
  { id: 'wavy-checker', label: 'Wavy Check' },
  { id: 'terrazzo', label: 'Terrazzo' },
  { id: 'aura', label: 'Aura Blur' },
  { id: 'scallop', label: 'Scallop' },
  { id: 'hearts', label: 'Hearts' },
  { id: 'bows', label: 'Ribbons' },
  { id: 'clouds', label: 'Clouds' },
  { id: 'confetti', label: 'Confetti' },
  { id: 'sparkles', label: 'Sparkles' },
  { id: 'diagonal', label: 'Diagonal' },
  { id: 'gingham', label: 'Gingham' },
  { id: 'checker', label: 'Checker' },
  { id: 'stripes', label: 'Pin Stripes' },
  { id: 'grid', label: 'Grid' },
  { id: 'stars', label: 'Micro Stars' },
];

export const PAPER_PATTERN_SCALES: ReadonlyArray<{ id: PaperPatternScale; label: string; multiplier: number }> = [
  { id: 'compact', label: 'Compact', multiplier: 0.72 },
  { id: 'normal', label: 'Normal', multiplier: 1 },
  { id: 'bold', label: 'Bold', multiplier: 1.38 },
];

export const PAPER_PATTERN_RELIEFS: ReadonlyArray<{ id: PaperPatternRelief; label: string }> = [
  { id: 'flat', label: 'Flat' },
  { id: 'raised', label: 'Raised' },
  { id: 'deboss', label: 'Deboss' },
];

export function resolvePatternScaleMultiplier(scale?: PaperPatternScale): number {
  return PAPER_PATTERN_SCALES.find((item) => item.id === scale)?.multiplier ?? 1;
}

export function resolvePatternRelief(relief?: PaperPatternRelief): PaperPatternRelief {
  if (relief === 'raised' || relief === 'deboss') return relief;
  return 'flat';
}

export const DEFAULT_PAPER_BACKGROUND: PaperBackgroundConfig = {
  mode: 'preset',
  customColor: '#F3ECE0',
  patternId: 'polka',
  patternColor: '#D97B8A',
  patternScale: 'normal',
  patternRelief: 'flat',
  imageDataUrl: null,
  imageFit: 'cover',
};

export function isValidHexColor(hex: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(hex.trim());
}

function parseHexRgb(hex: string): [number, number, number] {
  const clean = isValidHexColor(hex) ? hex.trim() : '#F3ECE0';
  return [
    parseInt(clean.slice(1, 3), 16),
    parseInt(clean.slice(3, 5), 16),
    parseInt(clean.slice(5, 7), 16),
  ];
}

export function computeRelativeLuminance(hex: string): number {
  const [r, g, b] = parseHexRgb(hex).map((ch) => {
    const c = ch / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function shiftChannel(val: number, delta: number): number {
  return Math.max(0, Math.min(255, Math.round(val + delta)));
}

function rgbHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => shiftChannel(n, 0).toString(16).padStart(2, '0').toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function deriveFrameColorsFromHex(hex: string, label = 'Custom Paper'): FramePreset {
  const safeHex = isValidHexColor(hex) ? hex.trim().toUpperCase() : '#F3ECE0';
  const [r, g, b] = parseHexRgb(safeHex);
  const lum = computeRelativeLuminance(safeHex);
  const isLight = lum > 0.34;
  const slotShift = isLight ? -18 : 20;
  const borderShift = isLight ? -34 : 36;

  return {
    id: 'white',
    label,
    bgColor: safeHex,
    inkColor: isLight ? '#171615' : '#F4F1EA',
    mutedInkColor: isLight ? '#4F4A43' : '#C2BBB0',
    slotBgColor: rgbHex(r + slotShift, g + slotShift, b + slotShift),
    borderColor: rgbHex(r + borderShift, g + borderShift, b + borderShift),
  };
}

export function needsFooterReadabilityPill(paperBg?: PaperBackgroundConfig): boolean {
  if (!paperBg || paperBg.mode === 'preset' || paperBg.mode === 'custom-color') return false;
  if (paperBg.mode === 'image' && !paperBg.imageDataUrl) return false;
  return true;
}

export function resolveEffectiveFrame(
  basePreset: FramePreset,
  paperBg?: PaperBackgroundConfig,
): FramePreset {
  if (!paperBg || paperBg.mode === 'preset') {
    return basePreset;
  }
  if (paperBg.mode === 'custom-color' || paperBg.mode === 'pattern') {
    const label = paperBg.mode === 'pattern' ? 'Pattern Paper' : 'Custom Color';
    return {
      ...deriveFrameColorsFromHex(paperBg.customColor, label),
      id: basePreset.id,
    };
  }
  return basePreset;
}

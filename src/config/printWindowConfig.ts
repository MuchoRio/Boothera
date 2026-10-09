import { type CropRect, computeCoverCropRect } from '../engine/layoutMath';
import type {
  LayoutPreset,
  PrintWindowAlign,
  PrintWindowConfig,
  PrintWindowFontId,
  PrintWindowOutputMode,
  PrintWindowTone,
  SplitMode,
  StripGeometry,
} from '../types/booth';

export interface PrintWindowToneSpec {
  id: PrintWindowTone;
  label: string;
  insetFilter: string;
  outerFilter: string | null;
  insetWashRgba: string | null;
  fineGrainAlpha: number;
}

export interface PrintWindowFontSpec {
  id: PrintWindowFontId;
  label: string;
  cssFamily: string;
  sizeScale: number;
}

export interface PrintWindowBox {
  x: number;
  y: number;
  width: number;
  height: number;
  noteSide: 'left' | 'right';
  noteX: number;
  noteMaxWidth: number;
  noteStartY: number;
  fontSize: number;
  lineHeight: number;
}

export const MAX_PRINT_NOTE_LENGTH = 80;

export const DEFAULT_PRINT_WINDOW: PrintWindowConfig = {
  enabled: false,
  outputMode: 'scene',
  tone: 'warm-bw',
  align: 'left',
  widthPct: 0.36,
  heightPct: 0.80,
  offsetX: 0,
  offsetY: 0,
  noteText: '',
  noteFont: 'gaegu',
  noteOffsetX: 0,
  noteOffsetY: 0,
  staggeredNote: true,
};

export const PRINT_WINDOW_OUTPUT_MODES: ReadonlyArray<{ id: PrintWindowOutputMode; label: string }> = [
  { id: 'scene', label: 'Full Scene' },
  { id: 'box-only', label: 'Box Only' },
];

export const PRINT_WINDOW_TONES: readonly PrintWindowToneSpec[] = [
  {
    id: 'warm-bw',
    label: 'Warm Print',
    insetFilter: 'grayscale(1) sepia(0.24) contrast(1.24) brightness(1.03)',
    outerFilter: null,
    insetWashRgba: 'rgba(225, 205, 175, 0.09)',
    fineGrainAlpha: 0.065,
  },
  {
    id: 'grain-bw',
    label: 'B&W Grain',
    insetFilter: 'grayscale(1) contrast(1.34) brightness(0.98)',
    outerFilter: null,
    insetWashRgba: null,
    fineGrainAlpha: 0.105,
  },
  {
    id: 'color-pop',
    label: 'Color Pop',
    insetFilter: 'contrast(1.06) saturate(1.16)',
    outerFilter: 'grayscale(1) contrast(1.12) brightness(0.96)',
    insetWashRgba: null,
    fineGrainAlpha: 0.02,
  },
];

export const PRINT_WINDOW_ALIGNS: ReadonlyArray<{ id: PrintWindowAlign; label: string }> = [
  { id: 'left', label: 'Left' },
  { id: 'center', label: 'Center' },
  { id: 'right', label: 'Right' },
];

export const PRINT_WINDOW_FONTS: readonly PrintWindowFontSpec[] = [
  { id: 'gaegu', label: 'Gaegu', cssFamily: '"Gaegu", "Marker Felt", cursive', sizeScale: 1.0 },
  { id: 'nanum-pen', label: 'Nanum Pen', cssFamily: '"Nanum Pen Script", "Gaegu", cursive', sizeScale: 1.2 },
  { id: 'caveat', label: 'Caveat', cssFamily: '"Caveat", "Marker Felt", cursive', sizeScale: 1.04 },
];

export const PRINT_WINDOW_NOTE_PRESETS: ReadonlyArray<string> = [
  'but you still\ncatch\nmy\neye',
  "it doesn't\nsurprise me",
  'stay right\nhere with me',
  'just you\n& me',
];

export const STAGGER_FACTORS: readonly number[] = [0, 0, 0.26, 0.36];

export function clampPrintOffset(val: number, min: number, max: number): number {
  const safe = Number.isFinite(val) ? val : 0;
  return Math.min(max, Math.max(min, safe));
}

export function getPrintWindowToneSpec(tone: PrintWindowTone): PrintWindowToneSpec {
  return PRINT_WINDOW_TONES.find((t) => t.id === tone) ?? PRINT_WINDOW_TONES[0]!;
}

export function getPrintWindowFontSpec(fontId: PrintWindowFontId): PrintWindowFontSpec {
  return PRINT_WINDOW_FONTS.find((f) => f.id === fontId) ?? PRINT_WINDOW_FONTS[0]!;
}

export function computePrintWindowRect(
  cutX: number,
  cutY: number,
  cutW: number,
  cutH: number,
  config: PrintWindowConfig,
  isHalfSlot = false,
): PrintWindowBox {
  const wPct = isHalfSlot
    ? clampPrintOffset((config.widthPct || 0.36) * 1.95, 0.58, 0.86)
    : clampPrintOffset(config.widthPct || 0.36, 0.28, 0.56);
  const hPct = clampPrintOffset(config.heightPct || 0.80, 0.62, 0.90);
  const width = cutW * wPct;
  const height = cutH * hPct;

  let baseX: number;
  if (isHalfSlot || config.align === 'center') {
    baseX = cutX + (cutW - width) / 2;
  } else if (config.align === 'left') {
    baseX = cutX + cutW * Math.min(0.18, Math.max(0.06, 0.54 - wPct));
  } else {
    baseX = cutX + cutW * Math.max(0.06, 0.82 - wPct);
  }

  const baseY = cutY + (cutH - height) * 0.54;
  const padX = isHalfSlot ? 0.04 : 0.02;
  const padY = isHalfSlot ? 0.03 : 0.02;
  const minBoxX = cutX + cutW * padX;
  const maxBoxX = cutX + cutW - width - cutW * padX;
  const minBoxY = cutY + cutH * padY;
  const maxBoxY = cutY + cutH - height - cutH * padY;

  const x = clampPrintOffset(baseX + (config.offsetX ?? 0) * cutW, minBoxX, Math.max(minBoxX, maxBoxX));
  const y = clampPrintOffset(baseY + (config.offsetY ?? 0) * cutH, minBoxY, Math.max(minBoxY, maxBoxY));

  const fontSpec = getPrintWindowFontSpec(config.noteFont ?? 'gaegu');
  if (isHalfSlot) {
    const fontSize = Math.round(Math.max(10, Math.min(cutW * 0.11, cutH * 0.072)) * fontSpec.sizeScale);
    const noteX = clampPrintOffset(x + width * 0.08 + (config.noteOffsetX ?? 0) * cutW, cutX + cutW * 0.05, cutX + cutW * 0.72);
    const noteStartY = clampPrintOffset(y + height * 0.66 + (config.noteOffsetY ?? 0) * cutH, cutY + cutH * 0.06, cutY + cutH * 0.86);
    return { x, y, width, height, noteSide: 'right', noteX, noteMaxWidth: Math.max(24, width * 0.84), noteStartY, fontSize, lineHeight: fontSize * 1.32 };
  }

  const noteSide: 'left' | 'right' = config.align === 'right' ? 'left' : 'right';
  const sidePad = cutW * 0.035;
  const gapFromBox = cutW * (config.align === 'center' ? 0.03 : 0.055);
  const baseNoteX = noteSide === 'right' ? baseX + width + gapFromBox : cutX + sidePad;
  const noteX = clampPrintOffset(
    baseNoteX + (config.noteOffsetX ?? 0) * cutW,
    cutX + cutW * 0.02,
    cutX + cutW - cutW * 0.1,
  );
  const noteStartY = clampPrintOffset(
    cutY + cutH * 0.34 + (config.noteOffsetY ?? 0) * cutH,
    cutY + cutH * 0.04,
    cutY + cutH - cutH * 0.14,
  );
  const noteMaxWidth =
    noteSide === 'right'
      ? Math.max(24, cutX + cutW - sidePad - baseNoteX)
      : Math.max(24, baseX - gapFromBox - baseNoteX);

  const fontSize = Math.round(Math.max(12, Math.min(cutW * 0.048, cutH * 0.088)) * fontSpec.sizeScale);
  return { x, y, width, height, noteSide, noteX, noteMaxWidth, noteStartY, fontSize, lineHeight: fontSize * 1.38 };
}

export function resolveEffectiveLayout(
  layout: LayoutPreset,
  printWindow: PrintWindowConfig,
  splitMode: SplitMode,
): LayoutPreset {
  if (!printWindow.enabled || printWindow.outputMode !== 'box-only' || splitMode !== 'full') {
    return layout;
  }
  const wPct = clampPrintOffset(printWindow.widthPct || 0.36, 0.28, 0.56);
  const hPct = clampPrintOffset(printWindow.heightPct || 0.80, 0.62, 0.90);
  const isSingle = layout.id === '1cut';
  return {
    ...layout,
    baseWidth: isSingle ? 540 : layout.columns === 1 ? 340 : 620,
    paddingX: isSingle ? 0 : layout.columns === 1 ? 22 : 28,
    paddingTop: isSingle ? 0 : 22,
    gap: isSingle ? 0 : 14,
    footerHeight: isSingle ? 0 : 72,
    slotAspect: (layout.slotAspect * wPct) / hPct,
  };
}

export function computeBoxCropFromSource(
  srcW: number,
  srcH: number,
  sourceAspect: number,
  dstAspect: number,
  config: PrintWindowConfig,
  isHalfSlot = false,
): CropRect {
  const baseCrop = computeCoverCropRect(srcW, srcH, sourceAspect);
  const normBox = computePrintWindowRect(0, 0, 1, 1, config, isHalfSlot);
  const subSx = baseCrop.sx + normBox.x * baseCrop.sw;
  const subSy = baseCrop.sy + normBox.y * baseCrop.sh;
  const subSw = normBox.width * baseCrop.sw;
  const subSh = normBox.height * baseCrop.sh;
  const fit = computeCoverCropRect(subSw, subSh, dstAspect);
  return { sx: subSx + fit.sx, sy: subSy + fit.sy, sw: fit.sw, sh: fit.sh };
}

export function hitTestPrintWindowTarget(
  normX: number,
  normY: number,
  geometry: StripGeometry,
  config: PrintWindowConfig,
): { target: 'box' | 'note'; cutWidth: number; cutHeight: number } | null {
  if (!config.enabled) return null;
  const px = normX * geometry.width;
  const py = normY * geometry.height;
  const hasNote = config.noteText.trim().length > 0;
  const lineCount = hasNote ? Math.max(1, config.noteText.replace(/\r/g, '').split('\n').slice(0, 4).length) : 0;

  for (const cut of geometry.cuts) {
    if (config.outputMode === 'box-only') {
      if (hasNote) {
        const nx = cut.x + cut.width * 0.08 + (config.noteOffsetX ?? 0) * cut.width;
        const ny = cut.y + cut.height * 0.66 + (config.noteOffsetY ?? 0) * cut.height;
        const nh = Math.max(18, lineCount * Math.max(14, cut.width * 0.095));
        if (px >= nx - 10 && px <= nx + cut.width * 0.8 + 10 && py >= ny - 10 && py <= ny + nh + 10) {
          return { target: 'note', cutWidth: cut.width, cutHeight: cut.height };
        }
      }
      if (px >= cut.x && px <= cut.x + cut.width && py >= cut.y && py <= cut.y + cut.height) {
        return { target: 'box', cutWidth: cut.width, cutHeight: cut.height };
      }
      continue;
    }

    if (cut.slotIndices.length > 1) {
      for (const [offsetIdx, slotIdx] of cut.slotIndices.entries()) {
        const slot = geometry.slots[slotIdx];
        if (!slot) continue;
        const box = computePrintWindowRect(slot.x, slot.y, slot.width, slot.height, config, true);
        if (offsetIdx === 0 && hasNote) {
          const noteHeight = Math.max(box.lineHeight, lineCount * box.lineHeight);
          if (px >= box.noteX - 10 && px <= box.noteX + box.noteMaxWidth + 10 && py >= box.noteStartY - 10 && py <= box.noteStartY + noteHeight + 10) {
            return { target: 'note', cutWidth: slot.width, cutHeight: slot.height };
          }
        }
        if (px >= box.x && px <= box.x + box.width && py >= box.y && py <= box.y + box.height) {
          return { target: 'box', cutWidth: slot.width, cutHeight: slot.height };
        }
      }
      continue;
    }

    const box = computePrintWindowRect(cut.x, cut.y, cut.width, cut.height, config);
    if (hasNote) {
      const noteHeight = Math.max(box.lineHeight, lineCount * box.lineHeight);
      const noteRight = Math.min(cut.x + cut.width, box.noteX + box.noteMaxWidth + 24);
      if (px >= box.noteX - 10 && px <= noteRight + 10 && py >= box.noteStartY - 10 && py <= box.noteStartY + noteHeight + 10) {
        return { target: 'note', cutWidth: cut.width, cutHeight: cut.height };
      }
    }
    if (px >= box.x && px <= box.x + box.width && py >= box.y && py <= box.y + box.height) {
      return { target: 'box', cutWidth: cut.width, cutHeight: cut.height };
    }
  }
  return null;
}

import { DEFAULT_CAPTION, MAX_CAPTION_LENGTH } from '../config/presets';
import type {
  LayoutId,
  LayoutPreset,
  SplitMode,
  StripCutGroup,
  StripGeometry,
  StripSlotRect,
} from '../types/booth';

export interface CropRect {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

export function getTotalSlotCount(layout: LayoutPreset, splitMode: SplitMode): number {
  return splitMode === 'half' ? layout.slotCount * 2 : layout.slotCount;
}

export function getSlotAspect(layout: LayoutPreset, splitMode: SplitMode): number {
  return splitMode === 'half' ? layout.slotAspect / 2 : layout.slotAspect;
}

export function computeStripGeometry(
  layout: LayoutPreset,
  scale = 1,
  splitMode: SplitMode = 'full',
): StripGeometry {
  const safeScale = Math.max(0.25, scale);
  const width = Math.round(layout.baseWidth * safeScale);
  const paddingX = Math.round(layout.paddingX * safeScale);
  const paddingTop = Math.round(layout.paddingTop * safeScale);
  const gap = Math.round(layout.gap * safeScale);
  const footerHeight = Math.round(layout.footerHeight * safeScale);
  const slotRadius = Math.round(layout.slotRadius * safeScale);

  const innerWidth = width - paddingX * 2;
  const totalHorizontalGaps = Math.max(0, layout.columns - 1) * gap;
  const slotWidth = Math.floor((innerWidth - totalHorizontalGaps) / layout.columns);
  const slotHeight = Math.round(slotWidth / layout.slotAspect);

  const slots: StripSlotRect[] = [];
  const cuts: StripCutGroup[] = [];

  for (let cutIdx = 0; cutIdx < layout.slotCount; cutIdx += 1) {
    const col = cutIdx % layout.columns;
    const row = Math.floor(cutIdx / layout.columns);
    const x = paddingX + col * (slotWidth + gap);
    const y = paddingTop + row * (slotHeight + gap);
    const cutNum = String(cutIdx + 1).padStart(2, '0');

    if (splitMode === 'half') {
      const leftWidth = Math.floor(slotWidth / 2);
      const rightWidth = slotWidth - leftWidth;
      const leftIndex = cutIdx * 2;
      const rightIndex = cutIdx * 2 + 1;

      slots.push({
        index: leftIndex,
        cutIndex: cutIdx,
        side: 'left',
        label: `${cutNum}L`,
        x,
        y,
        width: leftWidth,
        height: slotHeight,
        radii: { tl: slotRadius, tr: 0, br: 0, bl: slotRadius },
      });
      slots.push({
        index: rightIndex,
        cutIndex: cutIdx,
        side: 'right',
        label: `${cutNum}R`,
        x: x + leftWidth,
        y,
        width: rightWidth,
        height: slotHeight,
        radii: { tl: 0, tr: slotRadius, br: slotRadius, bl: 0 },
      });
      cuts.push({
        cutIndex: cutIdx,
        x,
        y,
        width: slotWidth,
        height: slotHeight,
        radius: slotRadius,
        slotIndices: [leftIndex, rightIndex],
      });
    } else {
      slots.push({
        index: cutIdx,
        cutIndex: cutIdx,
        side: 'full',
        label: cutNum,
        x,
        y,
        width: slotWidth,
        height: slotHeight,
        radii: { tl: slotRadius, tr: slotRadius, br: slotRadius, bl: slotRadius },
      });
      cuts.push({
        cutIndex: cutIdx,
        x,
        y,
        width: slotWidth,
        height: slotHeight,
        radius: slotRadius,
        slotIndices: [cutIdx],
      });
    }
  }

  const gridHeight = layout.rows * slotHeight + Math.max(0, layout.rows - 1) * gap;
  const footerY = paddingTop + gridHeight;
  const height = footerY + footerHeight;

  return {
    width,
    height,
    paddingX,
    footerY,
    footerHeight,
    slotRadius,
    slots,
    cuts,
  };
}

export function computeCoverCropRect(srcW: number, srcH: number, targetAspect: number): CropRect {
  if (srcW <= 0 || srcH <= 0 || targetAspect <= 0) {
    return { sx: 0, sy: 0, sw: Math.max(0, srcW), sh: Math.max(0, srcH) };
  }

  const srcAspect = srcW / srcH;
  if (Math.abs(srcAspect - targetAspect) < 0.001) {
    return { sx: 0, sy: 0, sw: srcW, sh: srcH };
  }

  if (srcAspect > targetAspect) {
    const sw = srcH * targetAspect;
    return {
      sx: (srcW - sw) / 2,
      sy: 0,
      sw,
      sh: srcH,
    };
  }

  const sh = srcW / targetAspect;
  return {
    sx: 0,
    sy: (srcH - sh) / 2,
    sw: srcW,
    sh,
  };
}

export function clampCaption(raw: string, maxLength = MAX_CAPTION_LENGTH): string {
  const normalized = raw.replace(/\s+/g, ' ').trim();
  if (!normalized) {
    return DEFAULT_CAPTION;
  }
  return Array.from(normalized).slice(0, maxLength).join('');
}

export function formatDateStamp(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}.${m}.${d}`;
}

export function formatLedDateStamp(date = new Date()): string {
  const yy = String(date.getFullYear()).slice(-2);
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `'${yy} ${m} ${d}`;
}

export function buildExportFilename(
  layoutId: LayoutId,
  splitMode: SplitMode = 'full',
  date = new Date(),
): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  const suffix = splitMode === 'half' ? `${layoutId}-half` : layoutId;
  return `half-booth-${suffix}-${y}${m}${d}-${hh}${mm}${ss}.png`;
}

import { clampCameraZoom } from '../config/cameraOptics';
import { isStripSeamless } from '../config/effectTargets';
import { DEFAULT_CAPTION, MAX_CAPTION_LENGTH } from '../config/presets';
import type {
  CollageSlotSpec,
  FrameId,
  LayoutId,
  LayoutPreset,
  PaperBackgroundConfig,
  PrintWindowConfig,
  SplitMode,
  StripCutGroup,
  StripGeometry,
  StripPanelRatioPreset,
  StripSlotRect,
} from '../types/booth';

const CLASSIC_PANEL_RATIO_MAP: Readonly<Record<Exclude<StripPanelRatioPreset, 'auto'>, number>> = {
  '4:3': 4 / 3,
  '1:1': 1,
  '3:4': 3 / 4,
  '16:9': 16 / 9,
};

export function resolveClassicPanelRatio(preset?: StripPanelRatioPreset): number | null {
  if (!preset || preset === 'auto') return null;
  return CLASSIC_PANEL_RATIO_MAP[preset] ?? null;
}

export function resolveEffectiveLayout(
  layout: LayoutPreset,
  printWindow: PrintWindowConfig,
  splitMode: SplitMode,
  paperBackground?: PaperBackgroundConfig,
  frameId?: FrameId,
): LayoutPreset {
  const customAspect = resolveClassicPanelRatio(paperBackground?.panelRatio);
  const baseLayout = customAspect ? { ...layout, slotAspect: customAspect } : layout;
  const seamless = isStripSeamless(baseLayout.id, paperBackground, frameId);
  if (printWindow.enabled && printWindow.outputMode === 'box-only' && splitMode === 'full') {
    const safeW = Number.isFinite(printWindow.widthPct) ? printWindow.widthPct || 0.36 : 0.36;
    const safeH = Number.isFinite(printWindow.heightPct) ? printWindow.heightPct || 0.80 : 0.80;
    const wPct = Math.min(0.56, Math.max(0.28, safeW));
    const hPct = Math.min(0.90, Math.max(0.62, safeH));
    const isSingle = baseLayout.id === '1cut';
    return {
      ...baseLayout,
      baseWidth: isSingle ? 540 : baseLayout.columns === 1 ? 340 : 620,
      paddingX: seamless ? 0 : isSingle ? 28 : baseLayout.columns === 1 ? 22 : 28,
      paddingTop: seamless ? 0 : isSingle ? 28 : 22,
      gap: seamless || isSingle ? 0 : 14,
      footerHeight: seamless ? 0 : 72,
      slotRadius: seamless ? 0 : isSingle ? 8 : baseLayout.slotRadius,
      slotAspect: (baseLayout.slotAspect * wPct) / hPct,
    };
  }
  if (seamless) {
    return { ...baseLayout, paddingX: 0, paddingTop: 0, gap: 0, footerHeight: 0, slotRadius: 0 };
  }
  if (baseLayout.id === '1cut') {
    return { ...baseLayout, paddingX: 38, paddingTop: 38, footerHeight: 82, slotRadius: 8 };
  }
  return baseLayout;
}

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
  collageSlots?: ReadonlyArray<CollageSlotSpec>,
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
  const gridHeight = layout.rows * slotHeight + Math.max(0, layout.rows - 1) * gap;
  const footerY = paddingTop + gridHeight;
  const height = footerY + footerHeight;
  const useCollage = Boolean(collageSlots && collageSlots.length === layout.slotCount);

  const slots: StripSlotRect[] = [];
  const cuts: StripCutGroup[] = [];

  for (let cutIdx = 0; cutIdx < layout.slotCount; cutIdx += 1) {
    const spec = useCollage ? collageSlots![cutIdx]! : null;
    const col = cutIdx % layout.columns;
    const row = Math.floor(cutIdx / layout.columns);
    const x = spec ? Math.round(spec.xPct * width) : paddingX + col * (slotWidth + gap);
    const y = spec ? Math.round(spec.yPct * height) : paddingTop + row * (slotHeight + gap);
    const cw = spec ? Math.round(spec.wPct * width) : slotWidth;
    const ch = spec ? Math.round(spec.hPct * height) : slotHeight;
    const cRad = spec && spec.radius !== undefined ? Math.round(spec.radius * safeScale) : slotRadius;
    const cutNum = String(cutIdx + 1).padStart(2, '0');

    if (splitMode === 'half') {
      const leftWidth = Math.floor(cw / 2);
      const rightWidth = cw - leftWidth;
      const leftIndex = cutIdx * 2;
      const rightIndex = cutIdx * 2 + 1;

      slots.push({
        index: leftIndex, cutIndex: cutIdx, side: 'left', label: `${cutNum}L`,
        x, y, width: leftWidth, height: ch, radii: { tl: cRad, tr: 0, br: 0, bl: cRad },
      });
      slots.push({
        index: rightIndex, cutIndex: cutIdx, side: 'right', label: `${cutNum}R`,
        x: x + leftWidth, y, width: rightWidth, height: ch, radii: { tl: 0, tr: cRad, br: cRad, bl: 0 },
      });
      cuts.push({ cutIndex: cutIdx, x, y, width: cw, height: ch, radius: cRad, slotIndices: [leftIndex, rightIndex] });
    } else {
      slots.push({
        index: cutIdx, cutIndex: cutIdx, side: 'full', label: cutNum,
        x, y, width: cw, height: ch, radii: { tl: cRad, tr: cRad, br: cRad, bl: cRad },
      });
      cuts.push({ cutIndex: cutIdx, x, y, width: cw, height: ch, radius: cRad, slotIndices: [cutIdx] });
    }
  }

  return { width, height, paddingX, footerY, footerHeight, slotRadius, slots, cuts };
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

export function computeZoomedCoverCropRect(
  srcW: number,
  srcH: number,
  targetAspect: number,
  zoom = 1,
): CropRect {
  const base = computeCoverCropRect(srcW, srcH, targetAspect);
  const safeZoom = clampCameraZoom(zoom);
  if (safeZoom <= 1.001) {
    return base;
  }
  const sw = base.sw / safeZoom;
  const sh = base.sh / safeZoom;
  return {
    sx: base.sx + (base.sw - sw) / 2,
    sy: base.sy + (base.sh - sh) / 2,
    sw,
    sh,
  };
}

export interface DrawRect {
  dx: number;
  dy: number;
  dw: number;
  dh: number;
}

export function computeContainDrawRect(
  srcW: number,
  srcH: number,
  dstW: number,
  dstH: number,
): DrawRect {
  if (srcW <= 0 || srcH <= 0 || dstW <= 0 || dstH <= 0) {
    return { dx: 0, dy: 0, dw: Math.max(0, dstW), dh: Math.max(0, dstH) };
  }
  const scale = Math.min(dstW / srcW, dstH / srcH);
  const dw = srcW * scale;
  const dh = srcH * scale;
  return {
    dx: (dstW - dw) / 2,
    dy: (dstH - dh) / 2,
    dw,
    dh,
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
  return `boothera-${suffix}-${y}${m}${d}-${hh}${mm}${ss}.png`;
}

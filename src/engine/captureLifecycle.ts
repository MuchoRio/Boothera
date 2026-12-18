import { isStripSeamless } from '../config/effectTargets';
import { getFrameGalleryTemplate } from '../config/frameGallery';
import { resolveEffectiveLayout } from '../config/printWindowConfig';
import type {
  CaptureMode,
  FrameId,
  LayoutPreset,
  PaperBackgroundConfig,
  PrintWindowConfig,
  SplitMode,
  StripSlotRect,
  TimerSeconds,
} from '../types/booth';
import { computeStripGeometry, getSlotAspect } from './layoutMath';

/** Resolve active capture pace: instant 0s timer always captures 1 shot per tap. */
export function resolveEffectiveCaptureMode(captureMode: CaptureMode, timerSeconds: TimerSeconds): CaptureMode {
  return timerSeconds === 0 ? 'single' : captureMode;
}

export interface ClassicAutoCloseParams {
  completed: boolean;
  wasSingleRetake: boolean;
  nextFilledCount: number;
  totalSlots: number;
}

/** Decide whether Classic camera view should close after finishing capture. */
export function shouldAutoCloseAfterClassicCapture(params: ClassicAutoCloseParams): boolean {
  if (!params.completed) return false;
  if (params.wasSingleRetake) return true;
  return params.totalSlots > 0 && params.nextFilledCount >= params.totalSlots;
}

/** Compute effective strip geometry and per-slot target aspect ratios (respecting collages). */
export function resolveClassicSlotAspects(
  layout: LayoutPreset,
  printWindow: PrintWindowConfig,
  splitMode: SplitMode,
  paperBackground: PaperBackgroundConfig,
  frameId: FrameId,
) {
  const effectiveLayout = resolveEffectiveLayout(layout, printWindow, splitMode, paperBackground, frameId);
  const isSeamless = isStripSeamless(layout.id, paperBackground, frameId);
  const activeTemplate = isSeamless ? null : getFrameGalleryTemplate(paperBackground.frameTemplateId);
  const geometry = computeStripGeometry(effectiveLayout, 1, splitMode, activeTemplate?.collageSlots);
  const fallbackAspect = getSlotAspect(effectiveLayout, splitMode);

  const getAspectForSlot = (slotIndex: number): number => {
    const slot = geometry.slots[slotIndex];
    if (slot && slot.height > 0 && slot.width > 0) {
      return slot.width / slot.height;
    }
    return fallbackAspect;
  };

  return { effectiveLayout, isSeamless, activeTemplate, geometry, fallbackAspect, getAspectForSlot };
}

const pct = (val: number) => `${Math.max(0, Math.min(100, val)).toFixed(2)}%`;

/** Compute CSS polygon clip-path to cut out an overlapping higher-z collage card corner. */
export function computeOccludedSlotClipPath(
  activeSlot: StripSlotRect,
  higherSlots: ReadonlyArray<StripSlotRect>,
): string | undefined {
  if (activeSlot.width <= 0 || activeSlot.height <= 0 || higherSlots.length === 0) {
    return undefined;
  }

  const ax1 = activeSlot.x;
  const ay1 = activeSlot.y;
  const ax2 = ax1 + activeSlot.width;
  const ay2 = ay1 + activeSlot.height;

  for (const occ of higherSlots) {
    if (occ.width <= 0 || occ.height <= 0) continue;
    const ox1 = Math.max(ax1, occ.x);
    const oy1 = Math.max(ay1, occ.y);
    const ox2 = Math.min(ax2, occ.x + occ.width);
    const oy2 = Math.min(ay2, occ.y + occ.height);
    if (ox2 <= ox1 || oy2 <= oy1) continue;

    const ix0 = ((ox1 - ax1) / activeSlot.width) * 100;
    const iy0 = ((oy1 - ay1) / activeSlot.height) * 100;
    const ix1 = ((ox2 - ax1) / activeSlot.width) * 100;
    const iy1 = ((oy2 - ay1) / activeSlot.height) * 100;

    const left = ix0 <= 0.5;
    const top = iy0 <= 0.5;
    const right = ix1 >= 99.5;
    const bottom = iy1 >= 99.5;

    if (!left && !top && right && bottom) {
      return `polygon(0% 0%, 100% 0%, 100% ${pct(iy0)}, ${pct(ix0)} ${pct(iy0)}, ${pct(ix0)} 100%, 0% 100%)`;
    }
    if (left && !top && !right && bottom) {
      return `polygon(0% 0%, 100% 0%, 100% 100%, ${pct(ix1)} 100%, ${pct(ix1)} ${pct(iy0)}, 0% ${pct(iy0)})`;
    }
    if (!left && top && right && !bottom) {
      return `polygon(0% 0%, ${pct(ix0)} 0%, ${pct(ix0)} ${pct(iy1)}, 100% ${pct(iy1)}, 100% 100%, 0% 100%)`;
    }
    if (left && top && !right && !bottom) {
      return `polygon(${pct(ix1)} 0%, 100% 0%, 100% 100%, 0% 100%, 0% ${pct(iy1)}, ${pct(ix1)} ${pct(iy1)})`;
    }
    if (left && right && bottom && !top) {
      return `polygon(0% 0%, 100% 0%, 100% ${pct(iy0)}, 0% ${pct(iy0)})`;
    }
    if (left && right && top && !bottom) {
      return `polygon(0% ${pct(iy1)}, 100% ${pct(iy1)}, 100% 100%, 0% 100%)`;
    }
  }

  return undefined;
}

/** Map active paper background mode to its corresponding inspector tab. */
export function resolvePaperTab(mode: PaperBackgroundConfig['mode']): 'presets' | 'pattern' | 'import' {
  if (mode === 'image') return 'import';
  if (mode === 'custom-color' || mode === 'pattern') return 'pattern';
  return 'presets';
}

/** Derive human-readable finish summary label across all paper background modes. */
export function resolveFinishLabel(mode: PaperBackgroundConfig['mode'], presetLabel: string): string {
  if (mode === 'pattern') return 'Pattern';
  if (mode === 'custom-color') return 'Custom Color';
  if (mode === 'image') return 'Custom Image';
  return presetLabel;
}

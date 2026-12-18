import { describe, expect, it } from 'vitest';
import { getFrameGalleryTemplate } from '../config/frameGallery';
import { DEFAULT_PAPER_BACKGROUND } from '../config/paperPatterns';
import { getLayoutPreset } from '../config/presets';
import { DEFAULT_PRINT_WINDOW } from '../config/printWindowConfig';
import {
  computeOccludedSlotClipPath,
  resolveClassicSlotAspects,
  resolveEffectiveCaptureMode,
  resolveFinishLabel,
  resolvePaperTab,
  shouldAutoCloseAfterClassicCapture,
} from '../engine/captureLifecycle';
import { resolveClassicUploadIndices } from '../engine/slotOperations';
import type { CapturedShot, StripSlotRect } from '../types/booth';

function makeShot(id: string): CapturedShot {
  return { id, dataUrl: `data:image/png;base64,${id}`, source: 'upload', capturedAt: 1000 };
}

function makeRect(index: number, x: number, y: number, width: number, height: number): StripSlotRect {
  return {
    index,
    cutIndex: index,
    side: 'full',
    label: `0${index + 1}`,
    x,
    y,
    width,
    height,
    radii: { tl: 4, tr: 4, br: 4, bl: 4 },
  };
}

describe('captureLifecycle', () => {
  it('controls auto-close accurately across complete, cancelled, partial split, and single retake runs', () => {
    expect(shouldAutoCloseAfterClassicCapture({ completed: true, wasSingleRetake: false, nextFilledCount: 4, totalSlots: 4 })).toBe(true);
    expect(shouldAutoCloseAfterClassicCapture({ completed: false, wasSingleRetake: false, nextFilledCount: 1, totalSlots: 4 })).toBe(false);
    expect(shouldAutoCloseAfterClassicCapture({ completed: true, wasSingleRetake: false, nextFilledCount: 4, totalSlots: 8 })).toBe(false);
    expect(shouldAutoCloseAfterClassicCapture({ completed: true, wasSingleRetake: false, nextFilledCount: 8, totalSlots: 8 })).toBe(true);
    expect(shouldAutoCloseAfterClassicCapture({ completed: true, wasSingleRetake: true, nextFilledCount: 2, totalSlots: 4 })).toBe(true);
    expect(shouldAutoCloseAfterClassicCapture({ completed: false, wasSingleRetake: true, nextFilledCount: 2, totalSlots: 4 })).toBe(false);
  });

  it('computes asymmetric Digital OS collage slot aspects and suppresses collage on borderless strips', () => {
    const macosTpl = getFrameGalleryTemplate('finder-desktop-2cut');
    expect(macosTpl).not.toBeNull();
    const layout2Cut = getLayoutPreset('2cut');

    const framed = resolveClassicSlotAspects(
      layout2Cut,
      DEFAULT_PRINT_WINDOW,
      'full',
      { ...DEFAULT_PAPER_BACKGROUND, mode: 'custom-color', frameTemplateId: macosTpl!.id, stripFrameStyle: 'framed' },
      'white',
    );
    expect(framed.isSeamless).toBe(false);
    expect(framed.activeTemplate?.id).toBe('finder-desktop-2cut');
    expect(framed.getAspectForSlot(0)).toBeCloseTo(
      framed.geometry.slots[0]!.width / framed.geometry.slots[0]!.height,
      4,
    );
    expect(framed.getAspectForSlot(0)).not.toBeCloseTo(layout2Cut.slotAspect, 2);
    expect(framed.getAspectForSlot(99)).toBeCloseTo(framed.fallbackAspect, 4);

    const borderless = resolveClassicSlotAspects(
      layout2Cut,
      DEFAULT_PRINT_WINDOW,
      'full',
      { ...DEFAULT_PAPER_BACKGROUND, mode: 'custom-color', frameTemplateId: macosTpl!.id, stripFrameStyle: 'seamless' },
      'white',
    );
    expect(borderless.isSeamless).toBe(true);
    expect(borderless.activeTemplate).toBeNull();
    expect(borderless.getAspectForSlot(0)).toBeCloseTo(layout2Cut.slotAspect, 4);

    const boxOnly = resolveClassicSlotAspects(
      layout2Cut,
      { ...DEFAULT_PRINT_WINDOW, enabled: true, outputMode: 'box-only' },
      'full',
      DEFAULT_PAPER_BACKGROUND,
      'white',
    );
    expect(boxOnly.getAspectForSlot(0)).toBeCloseTo(
      boxOnly.geometry.slots[0]!.width / boxOnly.geometry.slots[0]!.height,
      6,
    );
    expect(boxOnly.getAspectForSlot(0)).toBeCloseTo(boxOnly.fallbackAspect, 2);
    expect(boxOnly.getAspectForSlot(0)).toBeLessThan(layout2Cut.slotAspect);
  });

  it('resolves upload target indices honoring Split L/R candidate filtering', () => {
    const halfSlots = [makeShot('0L'), null, null, null, makeShot('2L'), null];
    expect(resolveClassicUploadIndices(halfSlots, 2, 'half', 'left')).toEqual([2, 0]);
    expect(resolveClassicUploadIndices(halfSlots, 2, 'half', 'right')).toEqual([1, 3]);
    expect(resolveClassicUploadIndices(halfSlots, 1, 'half', 'all', 3)).toEqual([3]);
    expect(resolveClassicUploadIndices(halfSlots, 1, 'half', 'all', 99)).toEqual([]);
  });

  it('clips bottom-right overlap between collage cards and ignores disjoint or degenerate rects', () => {
    const slot0 = makeRect(0, 30, 50, 300, 300);
    const slot1 = makeRect(1, 150, 200, 300, 300);
    const clip = computeOccludedSlotClipPath(slot0, [slot1]);
    expect(clip).toMatch(/^polygon\(0% 0%, 100% 0%, 100% 50\.00%, 40\.00% 50\.00%, 40\.00% 100%, 0% 100%\)$/);

    expect(computeOccludedSlotClipPath(slot0, [makeRect(1, 400, 400, 100, 100)])).toBeUndefined();
    expect(computeOccludedSlotClipPath(makeRect(0, 0, 0, 0, 100), [slot1])).toBeUndefined();
  });

  it('maps paper modes to active tabs and finish summary labels cleanly', () => {
    expect(resolvePaperTab('preset')).toBe('presets');
    expect(resolvePaperTab('custom-color')).toBe('pattern');
    expect(resolvePaperTab('pattern')).toBe('pattern');
    expect(resolvePaperTab('image')).toBe('import');

    expect(resolveFinishLabel('preset', 'Studio White')).toBe('Studio White');
    expect(resolveFinishLabel('pattern', 'Studio White')).toBe('Pattern');
    expect(resolveFinishLabel('custom-color', 'Studio White')).toBe('Custom Color');
    expect(resolveFinishLabel('image', 'Studio White')).toBe('Custom Image');
  });

  it('enforces instant 0s single-shot capture while preserving Auto or 1-by-1 pace on timed countdowns', () => {
    expect(resolveEffectiveCaptureMode('auto', 0)).toBe('single');
    expect(resolveEffectiveCaptureMode('single', 0)).toBe('single');
    expect(resolveEffectiveCaptureMode('auto', 3)).toBe('auto');
    expect(resolveEffectiveCaptureMode('single', 3)).toBe('single');
    expect(resolveEffectiveCaptureMode('auto', 5)).toBe('auto');
    expect(resolveEffectiveCaptureMode('single', 10)).toBe('single');
  });
});

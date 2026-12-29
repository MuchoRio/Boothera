import { describe, expect, it, vi } from 'vitest';
import {
  BLUR_INTENSITY_DEFAULT,
  BLUR_INTENSITY_PRESETS,
  DEFAULT_BLUR_EFFECT,
  appendCssFilter,
  clampBlurIntensity,
  composeLiveTransformWithBlur,
  computeLiveBlurSpec,
  isBlurActive,
  sanitizeBlurEffect,
  shouldApplyBlurToClassicSlot,
  shouldApplyBlurToPosePanel,
} from '../config/blurEffect';
import { drawImageWithBlur } from '../engine/blurRenderer';

function createMockCanvasCtx() {
  return {
    filter: 'none',
    globalAlpha: 1,
    save: vi.fn(),
    restore: vi.fn(),
    beginPath: vi.fn(),
    rect: vi.fn(),
    clip: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    drawImage: vi.fn(),
  } as unknown as CanvasRenderingContext2D;
}

describe('blurEffect', () => {
  it('clamps intensity and sanitizes persisted or malformed blur configs safely', () => {
    expect(clampBlurIntensity(-15)).toBe(0);
    expect(clampBlurIntensity(142.8)).toBe(100);
    expect(clampBlurIntensity(Number.NaN)).toBe(BLUR_INTENSITY_DEFAULT);
    expect(clampBlurIntensity(62.4)).toBe(62);

    expect(sanitizeBlurEffect(undefined)).toEqual(DEFAULT_BLUR_EFFECT);
    expect(sanitizeBlurEffect({ mode: 'invalid' as never, intensity: 999, poseTarget: 'weird' as never })).toEqual({
      mode: 'off',
      intensity: 100,
      poseTarget: 'both',
      targetSide: 'both',
    });
    expect(sanitizeBlurEffect({ mode: 'shake', intensity: 70, poseTarget: 'sample', targetSide: 'left' })).toEqual({
      mode: 'shake',
      intensity: 70,
      poseTarget: 'sample',
      targetSide: 'left',
    });
  });

  it('routes blur targets cleanly across Pose Match (both/user/sample) and Classic (full/left/right)', () => {
    expect(isBlurActive({ mode: 'off', intensity: 80 })).toBe(false);
    expect(isBlurActive({ mode: 'shake', intensity: 0 })).toBe(false);
    expect(isBlurActive({ mode: 'shake', intensity: 45 })).toBe(true);

    const bothPose = { mode: 'shake' as const, intensity: 60, poseTarget: 'both' as const };
    expect(shouldApplyBlurToPosePanel(bothPose, true)).toBe(true);
    expect(shouldApplyBlurToPosePanel(bothPose, false)).toBe(true);

    const userOnly = { mode: 'zoom' as const, intensity: 50, poseTarget: 'user' as const };
    expect(shouldApplyBlurToPosePanel(userOnly, true)).toBe(false);
    expect(shouldApplyBlurToPosePanel(userOnly, false)).toBe(true);

    const sampleOnly = { mode: 'soft' as const, intensity: 40, poseTarget: 'sample' as const };
    expect(shouldApplyBlurToPosePanel(sampleOnly, true)).toBe(true);
    expect(shouldApplyBlurToPosePanel(sampleOnly, false)).toBe(false);

    const leftClassic = { mode: 'shake' as const, intensity: 65, targetSide: 'left' as const };
    expect(shouldApplyBlurToClassicSlot(leftClassic, 'full')).toBe(true);
    expect(shouldApplyBlurToClassicSlot(leftClassic, 'left')).toBe(true);
    expect(shouldApplyBlurToClassicSlot(leftClassic, 'right')).toBe(false);

    const bothClassic = { mode: 'zoom' as const, intensity: 65, targetSide: 'both' as const };
    expect(shouldApplyBlurToClassicSlot(bothClassic, 'left')).toBe(true);
    expect(shouldApplyBlurToClassicSlot(bothClassic, 'right')).toBe(true);
  });

  it('computes WebKit-safe live CSS blur specs and transforms without leaking none', () => {
    const offSpec = computeLiveBlurSpec(DEFAULT_BLUR_EFFECT);
    expect(offSpec.active).toBe(false);
    expect(offSpec.cssFilterSuffix).toBe('');
    expect(offSpec.scaleBoost).toBe(1);

    const shakeSpec = computeLiveBlurSpec({ mode: 'shake', intensity: 75 });
    expect(shakeSpec.active).toBe(true);
    expect(shakeSpec.cssFilterSuffix).toMatch(/^blur\(\d+(\.\d+)?px\)$/);
    expect(shakeSpec.scaleBoost).toBeGreaterThan(1.03);

    const zoomSpec = computeLiveBlurSpec({ mode: 'zoom', intensity: 80 });
    expect(zoomSpec.active).toBe(true);
    expect(zoomSpec.zoomPerimeterBlurPx).toBeGreaterThan(8);

    const spinSpec = computeLiveBlurSpec({ mode: 'spin', intensity: 90 });
    expect(spinSpec.active).toBe(true);
    expect(spinSpec.mode).toBe('spin');
    expect(spinSpec.zoomPerimeterBlurPx).toBeGreaterThan(9);
    expect(BLUR_INTENSITY_PRESETS.map((p) => p.value)).toEqual([25, 55, 90]);

    expect(appendCssFilter('none', 'blur(4px)')).toBe('blur(4px)');
    expect(appendCssFilter('sepia(0.2)', 'blur(4px)')).toBe('sepia(0.2) blur(4px)');
    expect(composeLiveTransformWithBlur('scaleX(-1)', 1.06)).toBe('scaleX(-1) scale(1.06)');
    expect(composeLiveTransformWithBlur('none', 1.06)).toBe('scale(1.06)');
  });

  it('renders single fast pass when off and multi-tap directional/radial/optical compositing when active', () => {
    const fakeImg = { naturalWidth: 800, naturalHeight: 600 } as HTMLImageElement;
    const src = { sx: 0, sy: 0, sw: 800, sh: 600 };
    const dst = { x: 20, y: 30, width: 400, height: 300 };

    const ctxOff = createMockCanvasCtx();
    drawImageWithBlur(ctxOff, fakeImg, src, dst, 'contrast(1.1)', { mode: 'off', intensity: 60 });
    expect(ctxOff.drawImage).toHaveBeenCalledTimes(1);
    expect(ctxOff.filter).toBe('none');

    const ctxShake = createMockCanvasCtx();
    drawImageWithBlur(ctxShake, fakeImg, src, dst, 'none', { mode: 'shake', intensity: 70 });
    expect(ctxShake.save).toHaveBeenCalledTimes(1);
    expect(ctxShake.clip).toHaveBeenCalledTimes(1);
    expect(ctxShake.restore).toHaveBeenCalledTimes(1);
    expect(ctxShake.drawImage).toHaveBeenCalledTimes(12);

    const ctxZoom = createMockCanvasCtx();
    drawImageWithBlur(ctxZoom, fakeImg, src, dst, 'sepia(0.1)', { mode: 'zoom', intensity: 85 });
    expect(ctxZoom.clip).toHaveBeenCalledTimes(1);
    expect(ctxZoom.restore).toHaveBeenCalledTimes(1);
    expect(ctxZoom.drawImage).toHaveBeenCalledTimes(11);

    const ctxSpin = createMockCanvasCtx();
    drawImageWithBlur(ctxSpin, fakeImg, src, dst, 'none', { mode: 'spin', intensity: 90 });
    expect(ctxSpin.clip).toHaveBeenCalledTimes(1);
    expect(ctxSpin.translate).toHaveBeenCalledTimes(1);
    expect(ctxSpin.rotate).toHaveBeenCalledTimes(11);
    expect(ctxSpin.drawImage).toHaveBeenCalledTimes(12);

    const ctxSoft = createMockCanvasCtx();
    drawImageWithBlur(ctxSoft, fakeImg, src, dst, 'none', { mode: 'soft', intensity: 50 });
    expect(ctxSoft.clip).toHaveBeenCalledTimes(1);
    expect(ctxSoft.restore).toHaveBeenCalledTimes(1);
    expect(ctxSoft.drawImage).toHaveBeenCalledTimes(9);
  });
});

import { describe, expect, it } from 'vitest';
import {
  computePanZoomCropRect,
  resolveTargetCropAspect,
} from '../engine/imageEditor';

describe('imageEditor', () => {
  it('resolves Original, Horizontal, Vertical, Square, Wide 16:9, rotated, and locked aspects accurately', () => {
    expect(resolveTargetCropAspect(1600, 1200, 0, 'original')).toBeCloseTo(4 / 3, 4);
    expect(resolveTargetCropAspect(1600, 1200, 90, 'original')).toBeCloseTo(3 / 4, 4);
    expect(resolveTargetCropAspect(1600, 1200, 270, 'original')).toBeCloseTo(3 / 4, 4);
    expect(resolveTargetCropAspect(800, 1200, 0, 'horizontal')).toBeCloseTo(4 / 3, 4);
    expect(resolveTargetCropAspect(1600, 1200, 0, 'vertical')).toBeCloseTo(3 / 4, 4);
    expect(resolveTargetCropAspect(1600, 1200, 0, 'square')).toBe(1);
    expect(resolveTargetCropAspect(1600, 1200, 0, 'wide')).toBeCloseTo(16 / 9, 4);
    expect(resolveTargetCropAspect(1600, 1200, 0, 'wide', 0.75)).toBe(0.75);
  });

  it('computes bounded pan and zoom crop rects within image dimensions', () => {
    const centered = computePanZoomCropRect(1600, 1200, 4 / 3, 1, 0, 0);
    expect(centered).toEqual({ sx: 0, sy: 0, sw: 1600, sh: 1200 });

    const zoomed = computePanZoomCropRect(1600, 1200, 4 / 3, 2, 0, 0);
    expect(zoomed).toEqual({ sx: 400, sy: 300, sw: 800, sh: 600 });

    const clampedPan = computePanZoomCropRect(1600, 1200, 4 / 3, 2, 5, -5);
    expect(clampedPan.sx).toBeGreaterThanOrEqual(0);
    expect(clampedPan.sy).toBeGreaterThanOrEqual(0);
    expect(clampedPan.sx + clampedPan.sw).toBeLessThanOrEqual(1600);
    expect(clampedPan.sy + clampedPan.sh).toBeLessThanOrEqual(1200);
  });
});

import { describe, expect, it } from 'vitest';
import {
  clampCameraBrightness,
  clampCameraZoom,
  composeVideoFilter,
  composeVideoTransform,
  formatZoomLabel,
  stepCameraZoom,
} from '../config/cameraOptics';
import { computeCoverCropRect, computeZoomedCoverCropRect } from '../engine/layoutMath';

describe('cameraOptics helpers', () => {
  it('clamps and steps zoom safely between 1x and 4x', () => {
    expect(clampCameraZoom(0.4)).toBe(1);
    expect(clampCameraZoom(5.5)).toBe(4);
    expect(clampCameraZoom(Number.NaN)).toBe(1);
    expect(stepCameraZoom(1, 1)).toBe(1.25);
    expect(stepCameraZoom(1, -1)).toBe(1);
    expect(stepCameraZoom(4, 1)).toBe(4);
    expect(formatZoomLabel(1)).toBe('1x');
    expect(formatZoomLabel(1.5)).toBe('1.5x');
    expect(formatZoomLabel(2)).toBe('2x');
    expect(formatZoomLabel(4)).toBe('4x');
  });

  it('composes video transform and brightness filter cleanly', () => {
    expect(composeVideoTransform(false, 1)).toBe('none');
    expect(composeVideoTransform(true, 1)).toBe('scaleX(-1)');
    expect(composeVideoTransform(true, 2)).toBe('scaleX(-1) scale(2)');
    expect(composeVideoTransform(false, 4)).toBe('scale(4)');

    expect(clampCameraBrightness(200)).toBe(130);
    expect(clampCameraBrightness(20)).toBe(80);
    expect(composeVideoFilter('none', 100)).toBe('none');
    expect(composeVideoFilter('none', 120)).toBe('brightness(1.20)');
    expect(composeVideoFilter('contrast(1.06)', 90)).toBe('contrast(1.06) brightness(0.90)');
  });

  it('computes centered zoomed crop rects matching zoom divisor', () => {
    const base = computeCoverCropRect(1280, 960, 0.75);
    const z1 = computeZoomedCoverCropRect(1280, 960, 0.75, 1);
    expect(z1).toEqual(base);

    const z2 = computeZoomedCoverCropRect(1280, 960, 0.75, 2);
    expect(z2.sw).toBeCloseTo(base.sw / 2, 4);
    expect(z2.sh).toBeCloseTo(base.sh / 2, 4);
    expect(z2.sx).toBeCloseTo(base.sx + base.sw * 0.25, 4);
    expect(z2.sy).toBeCloseTo(base.sy + base.sh * 0.25, 4);

    const z4 = computeZoomedCoverCropRect(1280, 960, 0.75, 4);
    expect(z4.sw).toBeCloseTo(base.sw / 4, 4);
    expect(z4.sh).toBeCloseTo(base.sh / 4, 4);
  });
});

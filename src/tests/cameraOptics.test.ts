import { describe, expect, it } from 'vitest';
import {
  clampCameraBrightness,
  clampCameraZoom,
  composeVideoFilter,
  composeVideoTransform,
  findUltraWideDevice,
  formatZoomLabel,
  isWideZoom,
  resolveEffectiveDigitalZoom,
  stepCameraZoom,
} from '../config/cameraOptics';
import {
  computeContainDrawRect,
  computeCoverCropRect,
  computeZoomedCoverCropRect,
} from '../engine/layoutMath';

describe('cameraOptics helpers', () => {
  it('clamps and steps zoom safely between 0.5x wide and 4x', () => {
    expect(clampCameraZoom(0.2)).toBe(0.5);
    expect(clampCameraZoom(0.5)).toBe(0.5);
    expect(clampCameraZoom(5.5)).toBe(4);
    expect(clampCameraZoom(Number.NaN)).toBe(1);
    expect(isWideZoom(0.5)).toBe(true);
    expect(isWideZoom(0.75)).toBe(true);
    expect(isWideZoom(1)).toBe(false);
    expect(stepCameraZoom(1, 1)).toBe(1.25);
    expect(stepCameraZoom(1, -1)).toBe(0.75);
    expect(stepCameraZoom(0.5, -1)).toBe(0.5);
    expect(stepCameraZoom(4, 1)).toBe(4);
    expect(formatZoomLabel(0.5)).toBe('0.5x');
    expect(formatZoomLabel(1)).toBe('1x');
    expect(formatZoomLabel(1.5)).toBe('1.5x');
    expect(formatZoomLabel(2)).toBe('2x');
    expect(formatZoomLabel(4)).toBe('4x');
  });

  it('composes video transform, hardware wide bypass, ultra-wide lookup, and brightness filter', () => {
    expect(composeVideoTransform(false, 1)).toBe('scale(1.35)');
    expect(composeVideoTransform(true, 1)).toBe('scaleX(-1) scale(1.35)');
    expect(composeVideoTransform(true, 0.5)).toBe('scaleX(-1)');
    expect(composeVideoTransform(false, 0.5)).toBe('none');
    expect(composeVideoTransform(false, 1, true)).toBe('none');
    expect(composeVideoTransform(false, 2, true)).toBe('scale(2)');
    expect(composeVideoTransform(true, 2)).toBe('scaleX(-1) scale(2.233)');
    expect(composeVideoTransform(false, 4)).toBe('scale(4)');

    expect(resolveEffectiveDigitalZoom(0.5, false)).toBe(1);
    expect(resolveEffectiveDigitalZoom(1, false)).toBe(1.35);
    expect(resolveEffectiveDigitalZoom(4, false)).toBe(4);
    expect(resolveEffectiveDigitalZoom(0.5, true)).toBe(1);
    expect(resolveEffectiveDigitalZoom(1, true)).toBe(1);
    expect(resolveEffectiveDigitalZoom(2, true)).toBe(2);

    expect(
      findUltraWideDevice([
        { deviceId: 'tele', label: 'Back Telephoto Camera' },
        { deviceId: 'front', label: 'FaceTime HD Camera' },
        { deviceId: 'uw', label: 'Back Ultra Wide Camera (0.5x)' },
      ])?.deviceId,
    ).toBe('uw');
    expect(findUltraWideDevice([{ deviceId: 'front', label: 'FaceTime HD Camera' }])).toBeNull();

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

    const contain = computeContainDrawRect(1920, 1080, 1200, 1600);
    expect(contain.dx).toBe(0);
    expect(contain.dw).toBe(1200);
    expect(contain.dh).toBe(675);
    expect(contain.dy).toBeCloseTo(462.5, 4);
  });
});

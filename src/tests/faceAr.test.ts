import { describe, expect, it, vi } from 'vitest';
import {
  FACE_AR_FILTERS,
  getActiveFaceArAnimal,
  getFaceArFilterPreset,
  isFaceArFilterId,
  parseFaceArFilter,
} from '../config/faceArFilters';
import { projectFaceLandmarksToRig, smoothFaceRigs, type RawLandmark } from '../engine/faceArMath';
import { drawFaceArFilters } from '../engine/faceArRenderer';

function createSyntheticLandmarks(overrides: Partial<Record<number, RawLandmark>> = {}): RawLandmark[] {
  const pts: RawLandmark[] = Array.from({ length: 468 }, () => ({ x: 0.5, y: 0.5, z: 0 }));
  const defaults: Record<number, RawLandmark> = {
    10: { x: 0.5, y: 0.25 },   // forehead
    152: { x: 0.5, y: 0.75 },  // chin
    1: { x: 0.5, y: 0.52 },    // nose tip
    33: { x: 0.4, y: 0.42 },   // subject right eye (viewer left when unmirrored)
    263: { x: 0.6, y: 0.42 },  // subject left eye (viewer right when unmirrored)
    234: { x: 0.34, y: 0.48 }, // subject right temple
    454: { x: 0.66, y: 0.48 }, // subject left temple
    50: { x: 0.4, y: 0.56 },   // cheek
    280: { x: 0.6, y: 0.56 },  // cheek
    13: { x: 0.5, y: 0.62 },   // upper lip
    14: { x: 0.5, y: 0.63 },   // lower lip (closed)
  };
  for (const [k, v] of Object.entries(defaults)) pts[Number(k)] = v;
  for (const [k, v] of Object.entries(overrides)) {
    if (v) pts[Number(k)] = v;
  }
  return pts;
}

function createMockCtx(): CanvasRenderingContext2D {
  const grad = { addColorStop: vi.fn() };
  return {
    fillStyle: '#000',
    strokeStyle: '#000',
    lineWidth: 1,
    lineCap: 'butt',
    lineJoin: 'miter',
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    beginPath: vi.fn(),
    closePath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    arc: vi.fn(),
    ellipse: vi.fn(),
    quadraticCurveTo: vi.fn(),
    bezierCurveTo: vi.fn(),
    clip: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    createRadialGradient: vi.fn(() => grad),
  } as unknown as CanvasRenderingContext2D;
}

describe('faceAr', () => {
  it('registers all 7 Face AR presets and 24 coat color variants and validates IDs safely', () => {
    expect(FACE_AR_FILTERS).toHaveLength(7);
    expect(new Set(FACE_AR_FILTERS.map((f) => f.id)).size).toBe(7);
    expect(FACE_AR_FILTERS.map((f) => f.id)).toEqual(['none', 'fox', 'dog', 'cat', 'bunny', 'bear', 'panda']);

    const allVariants = FACE_AR_FILTERS.flatMap((f) => f.variants);
    expect(allVariants).toHaveLength(24);
    expect(new Set(allVariants.map((v) => v.id)).size).toBe(24);

    expect(isFaceArFilterId('fox')).toBe(true);
    expect(isFaceArFilterId('cat:shiro-neko')).toBe(true);
    expect(isFaceArFilterId('cat:kuro-neko')).toBe(true);
    expect(isFaceArFilterId('dog:kuro-inu')).toBe(true);
    expect(isFaceArFilterId('fox:kitsune')).toBe(true);
    expect(isFaceArFilterId('unknown')).toBe(false);
    expect(getFaceArFilterPreset('cat:kuro-neko').id).toBe('cat');
    expect(getFaceArFilterPreset('invalid').id).toBe('none');
    expect(getActiveFaceArAnimal('dog:kuro-inu')).toBe('dog');
    expect(parseFaceArFilter('cat').variant?.key).toBe('shiro-neko');
    expect(parseFaceArFilter('dog:kuro-inu').variant?.label).toBe('Kuro Inu');
  });

  it('projects landmarks accurately across mirror, zoom, cover-crop, head roll, and mouth open states', () => {
    const raw = createSyntheticLandmarks();
    const unmirrored = projectFaceLandmarksToRig(raw, 1280, 720, 480, 360, false, 1)!;
    const mirrored = projectFaceLandmarksToRig(raw, 1280, 720, 480, 360, true, 1)!;
    const zoomed = projectFaceLandmarksToRig(raw, 1280, 720, 480, 360, true, 2)!;

    expect(unmirrored).not.toBeNull();
    expect(unmirrored.leftEye.x).toBeLessThan(unmirrored.rightEye.x);
    expect(mirrored.leftEye.x).toBeLessThan(mirrored.rightEye.x);
    expect(unmirrored.roll).toBeCloseTo(0, 4);
    expect(mirrored.roll).toBeCloseTo(0, 4);
    expect(mirrored.crownLeft.y).toBeLessThan(mirrored.forehead.y);
    expect(zoomed.faceWidth).toBeCloseTo(mirrored.faceWidth * 2, 1);

    // Tilted + mouth open (triggers Puppy tongue)
    const tiltedOpen = projectFaceLandmarksToRig(
      createSyntheticLandmarks({
        33: { x: 0.4, y: 0.38 },
        263: { x: 0.6, y: 0.46 },
        13: { x: 0.5, y: 0.60 },
        14: { x: 0.5, y: 0.70 },
      }),
      1280, 720, 480, 360, false, 1,
    )!;
    expect(tiltedOpen.roll).toBeGreaterThan(0.2);
    expect(tiltedOpen.mouthOpenRatio).toBeGreaterThan(0.15);

    // Rejects malformed / degenerate inputs cleanly
    expect(projectFaceLandmarksToRig([], 1280, 720, 480, 360, false, 1)).toBeNull();
    expect(projectFaceLandmarksToRig(raw, 0, 720, 480, 360, false, 1)).toBeNull();
  });

  it('smooths face rigs adaptively and renders every Animal Pack filter cleanly including dog tongue', () => {
    const rigA = projectFaceLandmarksToRig(createSyntheticLandmarks(), 1280, 720, 600, 450, true, 1)!;
    const rigB = projectFaceLandmarksToRig(
      createSyntheticLandmarks({
        1: { x: 0.52, y: 0.53 },
        13: { x: 0.5, y: 0.60 },
        14: { x: 0.5, y: 0.69 },
      }),
      1280, 720, 600, 450, true, 1,
    )!;

    const smoothed = smoothFaceRigs([rigA], [rigB], 0.5);
    expect(smoothed).toHaveLength(1);
    expect(smoothed[0]!.nose.x).toBeLessThan(rigA.nose.x);
    expect(smoothed[0]!.nose.x).toBeGreaterThan(rigB.nose.x);

    const noneCtx = createMockCtx();
    drawFaceArFilters(noneCtx, [rigB], 'none');
    expect(noneCtx.fill).not.toHaveBeenCalled();

    for (const preset of FACE_AR_FILTERS) {
      for (const variant of preset.variants) {
        const ctx = createMockCtx();
        expect(() => drawFaceArFilters(ctx, [rigB], variant.id)).not.toThrow();
        expect(ctx.fill).toHaveBeenCalled();
      }
    }
  });
});

import { describe, expect, it } from 'vitest';
import {
  FRAME_OVERLAY_PRESETS,
  getCutShapeForIndex,
  getFrameOverlaysForMode,
  getLightLeakCornerForCut,
  getPoseForCut,
  getPoseMatchCutStyles,
  getSoloGuideForCut,
  sanitizeFrameOverlayForMode,
} from '../config/frameOverlays';
import {
  COUPLE_POSE_LIBRARY,
  SOLO_GUIDE_LIBRARY,
  shufflePoseIds,
} from '../config/poseLibrary';
import { COUPLE_POSE_VECTORS } from '../config/poseVectors';
import { drawExtraCutOverlayDecorations } from '../engine/cutDecorationsExtra';
import type { FrameOverlayId } from '../types/booth';

function createMockCutCtx(): CanvasRenderingContext2D {
  const noop = () => undefined;
  return {
    fillStyle: '',
    strokeStyle: '',
    shadowColor: '',
    shadowBlur: 0,
    lineWidth: 1,
    lineCap: 'butt',
    font: '',
    textBaseline: 'alphabetic',
    textAlign: 'start',
    save: noop,
    restore: noop,
    beginPath: noop,
    closePath: noop,
    moveTo: noop,
    lineTo: noop,
    arc: noop,
    rect: noop,
    roundRect: noop,
    fill: noop,
    stroke: noop,
    fillRect: noop,
    strokeRect: noop,
    fillText: noop,
    setLineDash: noop,
  } as unknown as CanvasRenderingContext2D;
}

describe('frameOverlays', () => {
  it('defines 16 unique overlay presets across Classic modes and 14 Pose Match cut styles', () => {
    expect(FRAME_OVERLAY_PRESETS).toHaveLength(16);
    expect(FRAME_OVERLAY_PRESETS[0]?.id).toBe('none');
    expect(new Set(FRAME_OVERLAY_PRESETS.map((p) => p.id)).size).toBe(16);

    const extraIds: FrameOverlayId[] = ['bevel', 'corners', 'contact', 'stitch', 'digicam', 'lace'];
    const soloIds = getFrameOverlaysForMode('full').map((p) => p.id);
    expect(soloIds).toHaveLength(15);
    expect(soloIds).not.toContain('poses');
    expect(soloIds).toContain('solo-guides');
    expect(soloIds).toContain('stamp');
    expect(soloIds).toContain('washi');
    expect(soloIds).toContain('vhs');
    for (const id of extraIds) expect(soloIds).toContain(id);

    const halfIds = getFrameOverlaysForMode('half').map((p) => p.id);
    expect(halfIds).toHaveLength(15);
    expect(halfIds).toContain('poses');
    expect(halfIds).not.toContain('solo-guides');
    expect(halfIds).toContain('stamp');
    expect(halfIds).toContain('washi');
    expect(halfIds).toContain('vhs');
    for (const id of extraIds) expect(halfIds).toContain(id);

    const poseMatchStyles = getPoseMatchCutStyles().map((p) => p.id);
    expect(poseMatchStyles).toHaveLength(14);
    expect(poseMatchStyles).not.toContain('poses');
    expect(poseMatchStyles).not.toContain('solo-guides');
    for (const id of extraIds) expect(poseMatchStyles).toContain(id);

    expect(sanitizeFrameOverlayForMode('poses', 'full')).toBe('none');
    expect(sanitizeFrameOverlayForMode('solo-guides', 'half')).toBe('none');
    expect(sanitizeFrameOverlayForMode('stamp', 'full')).toBe('stamp');
    expect(sanitizeFrameOverlayForMode('vhs', 'half')).toBe('vhs');
    expect(sanitizeFrameOverlayForMode('digicam', 'full')).toBe('digicam');
    expect(sanitizeFrameOverlayForMode('lace', 'half')).toBe('lace');
  });

  it('draws all 6 extra Cut Style decorations cleanly without runtime errors', () => {
    const ctx = createMockCutCtx();
    const cut = { cutIndex: 0, x: 10, y: 10, width: 320, height: 240, radius: 6, slotIndices: [0] };
    const extraIds: FrameOverlayId[] = ['bevel', 'corners', 'contact', 'stitch', 'digicam', 'lace'];
    for (const id of extraIds) {
      expect(drawExtraCutOverlayDecorations(ctx, cut, id, 0, 1)).toBe(true);
    }
    expect(drawExtraCutOverlayDecorations(ctx, cut, 'none', 0, 1)).toBe(false);
  });

  it('provides 12 couple poses, 10 solo guides, custom per-cut overrides, and shuffling', () => {
    expect(COUPLE_POSE_LIBRARY).toHaveLength(12);
    expect(SOLO_GUIDE_LIBRARY).toHaveLength(10);

    expect(getPoseForCut(0, ['serious-blep', 'shy-smug']).id).toBe('serious-blep');
    expect(getPoseForCut(1, ['serious-blep', 'shy-smug']).id).toBe('shy-smug');
    expect(getSoloGuideForCut(0, ['goofy-blep', 'chin-rest']).id).toBe('goofy-blep');

    const shuffled = shufflePoseIds(COUPLE_POSE_LIBRARY, 6);
    expect(shuffled).toHaveLength(6);
    expect(new Set(shuffled).size).toBe(6);

    const vectorSignatures = COUPLE_POSE_LIBRARY.map((pose) => {
      const vec = COUPLE_POSE_VECTORS[pose.id];
      expect(vec).toBeDefined();
      expect(vec!.leftPaths.length).toBeGreaterThan(0);
      expect(vec!.rightPaths.length).toBeGreaterThan(0);
      return JSON.stringify([vec!.leftPaths, vec!.rightPaths]);
    });
    expect(new Set(vectorSignatures).size).toBe(12);
  });

  it('cycles through distinct couple pose, solo guide, shape, and film leak variations per cut', () => {
    const poses = [0, 1, 2, 3].map((i) => getPoseForCut(i).id);
    expect(new Set(poses).size).toBe(4);

    const soloGuides = [0, 1, 2, 3].map((i) => getSoloGuideForCut(i).id);
    expect(new Set(soloGuides).size).toBe(4);

    expect(getCutShapeForIndex(0, 'none')).toBe('rect');
    expect([0, 1, 2, 3, 4, 5, 6, 7].map((i) => getCutShapeForIndex(i, 'shapes'))).toEqual([
      'rect',
      'arch',
      'heart',
      'scallop',
      'pill',
      'clover',
      'oval',
      'star',
    ]);

    const leaks = [0, 1, 2, 3].map((i) => getLightLeakCornerForCut(i));
    expect(new Set(leaks).size).toBe(4);
  });
});

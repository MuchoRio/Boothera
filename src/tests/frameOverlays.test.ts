import { describe, expect, it } from 'vitest';
import {
  FRAME_OVERLAY_PRESETS,
  getCutShapeForIndex,
  getFrameOverlaysForMode,
  getLightLeakCornerForCut,
  getPoseForCut,
  getSoloGuideForCut,
  sanitizeFrameOverlayForMode,
} from '../config/frameOverlays';

describe('frameOverlays', () => {
  it('defines 7 unique overlay presets and filters cleanly per Solo Frame vs Split L|R mode', () => {
    expect(FRAME_OVERLAY_PRESETS).toHaveLength(7);
    expect(FRAME_OVERLAY_PRESETS[0]?.id).toBe('none');
    expect(new Set(FRAME_OVERLAY_PRESETS.map((p) => p.id)).size).toBe(7);

    const soloIds = getFrameOverlaysForMode('full').map((p) => p.id);
    expect(soloIds).toHaveLength(6);
    expect(soloIds).not.toContain('poses');
    expect(soloIds).toContain('solo-guides');
    expect(soloIds).toContain('polaroid');
    expect(soloIds).toContain('editorial');

    const halfIds = getFrameOverlaysForMode('half').map((p) => p.id);
    expect(halfIds).toHaveLength(6);
    expect(halfIds).toContain('poses');
    expect(halfIds).not.toContain('solo-guides');

    expect(sanitizeFrameOverlayForMode('poses', 'full')).toBe('none');
    expect(sanitizeFrameOverlayForMode('solo-guides', 'half')).toBe('none');
    expect(sanitizeFrameOverlayForMode('polaroid', 'full')).toBe('polaroid');
    expect(sanitizeFrameOverlayForMode('editorial', 'half')).toBe('editorial');
  });

  it('cycles through distinct couple pose, solo guide, shape, and film leak variations per cut', () => {
    const poses = [0, 1, 2, 3].map((i) => getPoseForCut(i).id);
    expect(new Set(poses).size).toBe(4);

    const soloGuides = [0, 1, 2, 3].map((i) => getSoloGuideForCut(i).id);
    expect(new Set(soloGuides).size).toBe(4);

    expect(getCutShapeForIndex(0, 'none')).toBe('rect');
    expect(getCutShapeForIndex(1, 'none')).toBe('rect');
    expect([0, 1, 2, 3].map((i) => getCutShapeForIndex(i, 'shapes'))).toEqual([
      'rect',
      'arch',
      'pill',
      'ticket',
    ]);

    const leaks = [0, 1, 2, 3].map((i) => getLightLeakCornerForCut(i));
    expect(new Set(leaks).size).toBe(4);
  });
});

import { describe, expect, it } from 'vitest';
import {
  FRAME_OVERLAY_PRESETS,
  getCutShapeForIndex,
  getLightLeakCornerForCut,
  getPoseForCut,
} from '../config/frameOverlays';

describe('frameOverlays', () => {
  it('defines 4 unique overlay presets starting with clean none default', () => {
    expect(FRAME_OVERLAY_PRESETS).toHaveLength(4);
    expect(FRAME_OVERLAY_PRESETS[0]?.id).toBe('none');
    expect(new Set(FRAME_OVERLAY_PRESETS.map((p) => p.id)).size).toBe(4);
  });

  it('cycles through distinct pose, shape, and film leak variations per cut', () => {
    const poses = [0, 1, 2, 3].map((i) => getPoseForCut(i).id);
    expect(new Set(poses).size).toBe(4);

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

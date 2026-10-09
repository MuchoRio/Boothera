import { describe, expect, it } from 'vitest';
import {
  DEFAULT_MOOD_LIGHT,
  MOOD_LIGHT_PRESETS,
  MOOD_LIGHT_SPOTS,
  computeMoodSpotCenter,
  getMoodLightPresetSpec,
} from '../engine/moodLightRenderer';

describe('moodLightRenderer', () => {
  it('defines 4 unique mood light presets and 4 spotlight positions', () => {
    expect(MOOD_LIGHT_PRESETS).toHaveLength(4);
    expect(MOOD_LIGHT_SPOTS).toHaveLength(4);
    expect(new Set(MOOD_LIGHT_PRESETS.map((p) => p.id)).size).toBe(4);
    expect(new Set(MOOD_LIGHT_SPOTS.map((s) => s.id)).size).toBe(4);
    expect(DEFAULT_MOOD_LIGHT.enabled).toBe(false);
    expect(DEFAULT_MOOD_LIGHT.preset).toBe('red-flash');
  });

  it('computes spotlight centers within cut bounds for every spot option', () => {
    for (const spot of MOOD_LIGHT_SPOTS) {
      const { cx, cy, xPct, yPct } = computeMoodSpotCenter(10, 20, 960, 540, spot.id);
      expect(cx).toBeGreaterThan(10);
      expect(cx).toBeLessThan(10 + 960);
      expect(cy).toBeGreaterThan(20);
      expect(cy).toBeLessThan(20 + 540);
      expect(xPct).toBeGreaterThan(0);
      expect(yPct).toBeGreaterThan(0);
    }
    expect(getMoodLightPresetSpec('red-flash').label).toBe('Red Flash');
    expect(getMoodLightPresetSpec('infrared').fullFrameTint).toBe(true);
  });

  it('centers face spotlights independently at 25% and 75% across Split L and R slots', () => {
    const leftSpot = computeMoodSpotCenter(0, 0, 220, 300, 'face');
    const rightSpot = computeMoodSpotCenter(220, 0, 220, 300, 'face');
    expect(leftSpot.cx).toBe(110);
    expect(rightSpot.cx).toBe(330);
    expect(leftSpot.cx).not.toBe(220);
  });
});

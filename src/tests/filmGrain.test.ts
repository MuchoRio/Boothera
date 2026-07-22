import { describe, expect, it } from 'vitest';
import { createOrganicNoiseBytes, resolveGrainAlpha } from '../engine/filmGrain';

describe('filmGrain', () => {
  it('returns zero alpha when grainLevel is off even for grainy filter presets', () => {
    expect(resolveGrainAlpha('off', 0.05)).toBe(0);
    expect(resolveGrainAlpha('subtle', 0)).toBeGreaterThan(0);
    expect(resolveGrainAlpha('strong', 0)).toBeGreaterThan(resolveGrainAlpha('subtle', 0));
  });

  it('generates 1px per-pixel grayscale noise tiles without color shifts', () => {
    const size = 32;
    const bytes = createOrganicNoiseBytes(size, 1);
    expect(bytes).toHaveLength(size * size * 4);

    const uniqueLums = new Set<number>();
    for (let i = 0; i < bytes.length; i += 4) {
      expect(bytes[i]).toBe(bytes[i + 1]);
      expect(bytes[i + 1]).toBe(bytes[i + 2]);
      expect(bytes[i + 3]).toBe(255);
      uniqueLums.add(bytes[i]!);
    }
    expect(uniqueLums.size).toBeGreaterThan(10);
  });
});

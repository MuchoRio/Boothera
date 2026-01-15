import { describe, expect, it } from 'vitest';
import { DEFAULT_CAPTION, LAYOUT_PRESETS } from '../config/presets';
import {
  buildExportFilename,
  clampCaption,
  computeCoverCropRect,
  computeStripGeometry,
  formatDateStamp,
  formatLedDateStamp,
  getSlotAspect,
  getTotalSlotCount,
} from '../engine/layoutMath';

describe('layoutMath', () => {
  it('computes valid non-overlapping slot geometry for full and half modes', () => {
    for (const preset of LAYOUT_PRESETS) {
      const fullGeo = computeStripGeometry(preset, 2, 'full');
      expect(fullGeo.slots).toHaveLength(preset.slotCount);
      expect(fullGeo.width).toBe(preset.baseWidth * 2);

      const halfGeo = computeStripGeometry(preset, 2, 'half');
      expect(halfGeo.slots).toHaveLength(preset.slotCount * 2);
      expect(halfGeo.cuts).toHaveLength(preset.slotCount);
      expect(getTotalSlotCount(preset, 'half')).toBe(preset.slotCount * 2);
      expect(getSlotAspect(preset, 'half')).toBeCloseTo(preset.slotAspect / 2);

      for (let i = 0; i < preset.slotCount; i += 1) {
        const left = halfGeo.slots[i * 2]!;
        const right = halfGeo.slots[i * 2 + 1]!;
        expect(left.side).toBe('left');
        expect(right.side).toBe('right');
        expect(left.x + left.width).toBe(right.x);
        expect(left.y).toBe(right.y);
        expect(left.label).toBe(`${String(i + 1).padStart(2, '0')}L`);
        expect(right.label).toBe(`${String(i + 1).padStart(2, '0')}R`);
      }
    }
  });

  it('centers crop rectangle for wider, taller, and matching aspect ratios', () => {
    const wide = computeCoverCropRect(1920, 1080, 4 / 3);
    expect(Math.round(wide.sw)).toBe(1440);
    expect(wide.sh).toBe(1080);

    const tall = computeCoverCropRect(800, 1200, 4 / 3);
    expect(tall.sw).toBe(800);
    expect(tall.sh).toBe(600);

    const exact = computeCoverCropRect(1200, 900, 4 / 3);
    expect(exact).toEqual({ sx: 0, sy: 0, sw: 1200, sh: 900 });
  });

  it('normalizes captions with emojis, date stamps, and filenames cleanly', () => {
    expect(clampCaption('   ')).toBe(DEFAULT_CAPTION);
    expect(clampCaption('  Seoul 🫶 Love  ')).toBe('Seoul 🫶 Love');
    expect(Array.from(clampCaption('❤️'.repeat(50)))).toHaveLength(36);

    const fixedDate = new Date(2026, 11, 2, 16, 5, 9);
    expect(formatDateStamp(fixedDate)).toBe('2026.12.02');
    expect(formatLedDateStamp(fixedDate)).toBe("'26 12 02");
    expect(buildExportFilename('4cut', 'half', fixedDate)).toBe('half-booth-4cut-half-20261202-160509.png');
  });
});

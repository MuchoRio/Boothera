import { describe, expect, it } from 'vitest';
import { cycleCameraZoomPreset } from '../config/cameraOptics';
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
  resolveClassicPanelRatio,
  resolveEffectiveLayout,
} from '../engine/layoutMath';
import type { PaperBackgroundConfig, PrintWindowConfig } from '../types/booth';

const BASE_PRINT_WINDOW: PrintWindowConfig = {
  enabled: false,
  outputMode: 'scene',
  tone: 'warm-bw',
  align: 'center',
  widthPct: 0.36,
  heightPct: 0.8,
  offsetX: 0,
  offsetY: 0,
  noteText: '',
  noteFont: 'gaegu',
  noteOffsetX: 0,
  noteOffsetY: 0,
  staggeredNote: false,
};

const BASE_PAPER_BG: PaperBackgroundConfig = {
  mode: 'preset',
  customColor: '#ffffff',
  patternId: 'diagonal',
  patternColor: '#d6d3d1',
  imageDataUrl: null,
  imageFit: 'cover',
};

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
    expect(buildExportFilename('4cut', 'half', fixedDate)).toBe('boothera-4cut-half-20261202-160509.png');
  });

  it('overrides Classic strip slot aspect via paperBackground.panelRatio in full and half modes', () => {
    const fourCut = LAYOUT_PRESETS.find((p) => p.id === '4cut')!;
    expect(resolveClassicPanelRatio('auto')).toBeNull();
    expect(resolveClassicPanelRatio('1:1')).toBe(1);
    expect(resolveClassicPanelRatio('3:4')).toBeCloseTo(3 / 4);
    expect(resolveClassicPanelRatio('16:9')).toBeCloseTo(16 / 9);

    const autoLayout = resolveEffectiveLayout(fourCut, BASE_PRINT_WINDOW, 'full', {
      ...BASE_PAPER_BG,
      panelRatio: 'auto',
    });
    expect(autoLayout.slotAspect).toBeCloseTo(fourCut.slotAspect);

    const squareLayout = resolveEffectiveLayout(fourCut, BASE_PRINT_WINDOW, 'full', {
      ...BASE_PAPER_BG,
      panelRatio: '1:1',
    });
    expect(squareLayout.slotAspect).toBe(1);
    expect(getSlotAspect(squareLayout, 'full')).toBe(1);
    expect(getSlotAspect(squareLayout, 'half')).toBe(0.5);

    const squareGeo = computeStripGeometry(squareLayout, 1, 'full');
    expect(squareGeo.slots[0]!.width).toBe(squareGeo.slots[0]!.height);

    const portraitLayout = resolveEffectiveLayout(fourCut, BASE_PRINT_WINDOW, 'full', {
      ...BASE_PAPER_BG,
      panelRatio: '3:4',
    });
    const wideLayout = resolveEffectiveLayout(fourCut, BASE_PRINT_WINDOW, 'half', {
      ...BASE_PAPER_BG,
      panelRatio: '16:9',
    });
    expect(portraitLayout.slotAspect).toBeCloseTo(3 / 4);
    expect(wideLayout.slotAspect).toBeCloseTo(16 / 9);
    expect(getSlotAspect(wideLayout, 'half')).toBeCloseTo(8 / 9);
  });

  it('cycles camera zoom across unified 0.5x / 1x / 1.5x / 2x / 4x presets', () => {
    expect(cycleCameraZoomPreset(0.5)).toBe(1);
    expect(cycleCameraZoomPreset(1)).toBe(1.5);
    expect(cycleCameraZoomPreset(1.5)).toBe(2);
    expect(cycleCameraZoomPreset(2)).toBe(4);
    expect(cycleCameraZoomPreset(4)).toBe(0.5);
  });
});

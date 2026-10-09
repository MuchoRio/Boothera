import { describe, expect, it } from 'vitest';
import { getLayoutPreset } from '../config/presets';
import {
  DEFAULT_PRINT_WINDOW,
  PRINT_WINDOW_FONTS,
  PRINT_WINDOW_OUTPUT_MODES,
  PRINT_WINDOW_TONES,
  computeBoxCropFromSource,
  computePrintWindowRect,
  getPrintWindowFontSpec,
  getPrintWindowToneSpec,
  hitTestPrintWindowTarget,
  resolveEffectiveLayout,
} from '../config/printWindowConfig';
import { computeStripGeometry } from '../engine/layoutMath';

describe('printWindowRenderer', () => {
  it('keeps inset cutout strictly inside cut bounds for all alignments, offsets, and extreme ratios', () => {
    for (const align of ['left', 'center', 'right'] as const) {
      for (const widthPct of [0.1, 0.36, 0.9]) {
        const box = computePrintWindowRect(20, 40, 960, 540, {
          ...DEFAULT_PRINT_WINDOW,
          enabled: true,
          align,
          widthPct,
          heightPct: 0.85,
          offsetX: 0.45,
          offsetY: -0.35,
        });
        expect(box.x).toBeGreaterThanOrEqual(20);
        expect(box.y).toBeGreaterThanOrEqual(40);
        expect(box.x + box.width).toBeLessThanOrEqual(20 + 960);
        expect(box.y + box.height).toBeLessThanOrEqual(40 + 540);
      }
    }
  });

  it('places handwritten note on open margin and hit-tests both box and note targets', () => {
    const leftBox = computePrintWindowRect(0, 0, 960, 540, {
      ...DEFAULT_PRINT_WINDOW,
      enabled: true,
      align: 'left',
    });
    expect(leftBox.noteSide).toBe('right');
    expect(leftBox.noteX).toBeGreaterThan(leftBox.x + leftBox.width);

    const rightBox = computePrintWindowRect(0, 0, 960, 540, {
      ...DEFAULT_PRINT_WINDOW,
      enabled: true,
      align: 'right',
    });
    expect(rightBox.noteSide).toBe('left');
    expect(rightBox.noteX + rightBox.noteMaxWidth).toBeLessThan(rightBox.x);

    const geo = computeStripGeometry(getLayoutPreset('1cut'), 1, 'full');
    const cfg = { ...DEFAULT_PRINT_WINDOW, enabled: true, noteText: 'hello\nworld' };
    const boxHit = hitTestPrintWindowTarget(
      (leftBox.x + leftBox.width * 0.5) / geo.width,
      (leftBox.y + leftBox.height * 0.5) / geo.height,
      geo,
      cfg,
    );
    expect(boxHit?.target).toBe('box');

    const noteHit = hitTestPrintWindowTarget(
      (leftBox.noteX + 20) / geo.width,
      (leftBox.noteStartY + 12) / geo.height,
      geo,
      cfg,
    );
    expect(noteHit?.target).toBe('note');
  });

  it('computes full-bleed 1920x1080 2x geometry for 1cut wide layout and resolves tones and fonts', () => {
    const wide = getLayoutPreset('1cut');
    const geo = computeStripGeometry(wide, 2, 'full');
    expect(geo.width).toBe(1920);
    expect(geo.height).toBe(1080);
    expect(geo.footerHeight).toBe(0);
    expect(geo.paddingX).toBe(0);
    expect(geo.slots).toHaveLength(1);

    expect(PRINT_WINDOW_TONES).toHaveLength(3);
    expect(getPrintWindowToneSpec('color-pop').outerFilter).toBeTruthy();
    expect(getPrintWindowToneSpec('warm-bw').outerFilter).toBeNull();

    expect(PRINT_WINDOW_FONTS).toHaveLength(3);
    expect(getPrintWindowFontSpec('nanum-pen').cssFamily).toContain('Nanum Pen Script');
    expect(getPrintWindowFontSpec('caveat').cssFamily).toContain('Caveat');
    expect(PRINT_WINDOW_OUTPUT_MODES).toHaveLength(2);
  });

  it('derives portrait card layout and tight box sub-crop for Box Only output mode', () => {
    const wide = getLayoutPreset('1cut');
    const sceneLayout = resolveEffectiveLayout(wide, { ...DEFAULT_PRINT_WINDOW, enabled: true, outputMode: 'scene' }, 'full');
    expect(sceneLayout.baseWidth).toBe(960);
    expect(sceneLayout.slotAspect).toBeCloseTo(16 / 9);

    const boxOnlyLayout = resolveEffectiveLayout(
      wide,
      { ...DEFAULT_PRINT_WINDOW, enabled: true, outputMode: 'box-only', widthPct: 0.36, heightPct: 0.80 },
      'full',
    );
    expect(boxOnlyLayout.baseWidth).toBe(540);
    expect(boxOnlyLayout.slotAspect).toBeCloseTo((16 / 9) * (0.36 / 0.8));

    const crop = computeBoxCropFromSource(1600, 900, 16 / 9, boxOnlyLayout.slotAspect, {
      ...DEFAULT_PRINT_WINDOW,
      enabled: true,
      outputMode: 'box-only',
      align: 'left',
      widthPct: 0.36,
      heightPct: 0.80,
    });
    expect(crop.sx).toBeGreaterThan(0);
    expect(crop.sy).toBeGreaterThan(0);
    expect(crop.sw).toBeCloseTo(1600 * 0.36, 0);
    expect(crop.sh).toBeCloseTo(900 * 0.8, 0);

    const fourCut = getLayoutPreset('4cut');
    const fourBoxLayout = resolveEffectiveLayout(
      fourCut,
      { ...DEFAULT_PRINT_WINDOW, enabled: true, outputMode: 'box-only', widthPct: 0.36, heightPct: 0.80 },
      'full',
    );
    expect(fourBoxLayout.baseWidth).toBe(340);
    expect(fourBoxLayout.footerHeight).toBe(72);
    expect(fourBoxLayout.slotAspect).toBeCloseTo((4 / 3) * (0.36 / 0.8));

    const fourCrop = computeBoxCropFromSource(1200, 900, 4 / 3, fourBoxLayout.slotAspect, {
      ...DEFAULT_PRINT_WINDOW,
      enabled: true,
      outputMode: 'box-only',
      widthPct: 0.36,
      heightPct: 0.80,
    });
    expect(fourCrop.sw).toBeCloseTo(1200 * 0.36, 0);
    expect(fourCrop.sh).toBeCloseTo(900 * 0.8, 0);
  });

  it('centers Print Window cleanly inside each half slot and hit-tests L and R halves in Split mode', () => {
    const halfLeft = computePrintWindowRect(0, 0, 220, 300, {
      ...DEFAULT_PRINT_WINDOW,
      enabled: true,
      align: 'left',
      widthPct: 0.36,
      heightPct: 0.8,
    }, true);
    expect(halfLeft.x).toBeGreaterThanOrEqual(220 * 0.04);
    expect(halfLeft.x + halfLeft.width).toBeLessThanOrEqual(220 - 220 * 0.04 + 0.01);
    const leftMargin = halfLeft.x;
    const rightMargin = 220 - (halfLeft.x + halfLeft.width);
    expect(Math.abs(leftMargin - rightMargin)).toBeLessThan(0.5);

    const extremeHalf = computePrintWindowRect(220, 0, 220, 300, {
      ...DEFAULT_PRINT_WINDOW,
      enabled: true,
      widthPct: 0.9,
      offsetX: 0.5,
      offsetY: -0.5,
    }, true);
    expect(extremeHalf.x).toBeGreaterThanOrEqual(220 + 220 * 0.04);
    expect(extremeHalf.x + extremeHalf.width).toBeLessThanOrEqual(440);

    const halfCrop = computeBoxCropFromSource(
      800,
      900,
      2 / 3,
      2 / 3,
      { ...DEFAULT_PRINT_WINDOW, enabled: true, align: 'left', widthPct: 0.36, heightPct: 0.8 },
      true,
    );
    const centerLeft = halfCrop.sx;
    const centerRight = 800 - (halfCrop.sx + halfCrop.sw);
    expect(Math.abs(centerLeft - centerRight)).toBeLessThan(2);

    const splitGeo = computeStripGeometry(getLayoutPreset('4cut'), 1, 'half');
    const leftSlot = splitGeo.slots[0]!;
    const rightSlot = splitGeo.slots[1]!;
    const cfg = { ...DEFAULT_PRINT_WINDOW, enabled: true };
    const leftBox = computePrintWindowRect(leftSlot.x, leftSlot.y, leftSlot.width, leftSlot.height, cfg, true);
    const rightBox = computePrintWindowRect(rightSlot.x, rightSlot.y, rightSlot.width, rightSlot.height, cfg, true);

    expect(
      hitTestPrintWindowTarget((leftBox.x + leftBox.width / 2) / splitGeo.width, (leftBox.y + leftBox.height / 2) / splitGeo.height, splitGeo, cfg)?.target,
    ).toBe('box');
    expect(
      hitTestPrintWindowTarget((rightBox.x + rightBox.width / 2) / splitGeo.width, (rightBox.y + rightBox.height / 2) / splitGeo.height, splitGeo, cfg)?.target,
    ).toBe('box');
  });
});

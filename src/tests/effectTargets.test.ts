import { describe, expect, it } from 'vitest';
import {
  isOneCutFramed,
  shouldApplyEffectToSlot,
  toggleCutInTarget,
} from '../config/effectTargets';
import { DEFAULT_PAPER_BACKGROUND } from '../config/paperPatterns';
import { getLayoutPreset } from '../config/presets';
import { DEFAULT_PRINT_WINDOW } from '../config/printWindowConfig';
import { resolveEffectiveLayout } from '../engine/layoutMath';

describe('effectTargets & 1-cut framing', () => {
  it('filters side and cut targeting cleanly across Both, Left, Right, and custom cuts', () => {
    expect(shouldApplyEffectToSlot('both', null, 'left', 0)).toBe(true);
    expect(shouldApplyEffectToSlot('both', null, 'right', 3)).toBe(true);
    expect(shouldApplyEffectToSlot('left', null, 'left', 0)).toBe(true);
    expect(shouldApplyEffectToSlot('left', null, 'right', 0)).toBe(false);
    expect(shouldApplyEffectToSlot('right', null, 'left', 1)).toBe(false);
    expect(shouldApplyEffectToSlot('right', null, 'right', 1)).toBe(true);
    expect(shouldApplyEffectToSlot('left', null, 'full', 2)).toBe(true);

    expect(shouldApplyEffectToSlot('both', [0, 2], 'left', 0)).toBe(true);
    expect(shouldApplyEffectToSlot('both', [0, 2], 'right', 1)).toBe(false);
    expect(shouldApplyEffectToSlot('right', [0, 2], 'right', 2)).toBe(true);
    expect(shouldApplyEffectToSlot('right', [0, 2], 'left', 2)).toBe(false);
  });

  it('toggles individual cuts cleanly and falls back to all cuts when deselected or all active', () => {
    expect(toggleCutInTarget(null, 1, 4)).toEqual([1]);
    expect(toggleCutInTarget([1], 3, 4)).toEqual([1, 3]);
    expect(toggleCutInTarget([1, 3], 1, 4)).toEqual([3]);
    expect(toggleCutInTarget([3], 3, 4)).toBeNull();
    expect(toggleCutInTarget([0, 1, 2], 3, 4)).toBeNull();
  });

  it('enables paper border and footer on 1-cut whenever patterns, colors, or non-white presets are active', () => {
    const wide = getLayoutPreset('1cut');
    expect(isOneCutFramed(DEFAULT_PAPER_BACKGROUND, 'white')).toBe(false);
    expect(resolveEffectiveLayout(wide, DEFAULT_PRINT_WINDOW, 'half', DEFAULT_PAPER_BACKGROUND, 'white').paddingX).toBe(0);

    const polkaBg = { ...DEFAULT_PAPER_BACKGROUND, mode: 'pattern' as const, patternId: 'polka' as const };
    expect(isOneCutFramed(polkaBg, 'white')).toBe(true);
    const framedLayout = resolveEffectiveLayout(wide, DEFAULT_PRINT_WINDOW, 'half', polkaBg, 'white');
    expect(framedLayout.paddingX).toBeGreaterThan(0);
    expect(framedLayout.footerHeight).toBeGreaterThan(0);

    expect(isOneCutFramed(DEFAULT_PAPER_BACKGROUND, 'blush')).toBe(true);
    expect(isOneCutFramed({ ...polkaBg, framed1Cut: false }, 'blush')).toBe(false);
  });
});

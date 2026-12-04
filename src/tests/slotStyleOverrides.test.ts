import { describe, expect, it } from 'vitest';
import {
  applyFilterOverrideForScope,
  applyOverlayOverrideForScope,
  getActiveFilterForScope,
  getActiveOverlayForScope,
  getSlotIndicesForFilterScope,
  hasAnyGuideOverlay,
  hasCustomFilterOverrides,
  hasCustomOverlayOverrides,
  hasScopeFilterOverride,
  pruneCutOverlayOverrides,
  pruneSlotFilterOverrides,
  resolveFilterIdForSlot,
  resolveOverlayForCut,
} from '../config/slotStyleOverrides';

describe('slotStyleOverrides', () => {
  it('resolves slot indices accurately for All, Side, and Cut scopes', () => {
    expect(getSlotIndicesForFilterScope({ kind: 'all' }, 8, 'half')).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    expect(getSlotIndicesForFilterScope({ kind: 'side', side: 'left' }, 8, 'half')).toEqual([0, 2, 4, 6]);
    expect(getSlotIndicesForFilterScope({ kind: 'side', side: 'right' }, 8, 'half')).toEqual([1, 3, 5, 7]);
    expect(getSlotIndicesForFilterScope({ kind: 'cut', cutIndex: 1 }, 8, 'half')).toEqual([2, 3]);
    expect(getSlotIndicesForFilterScope({ kind: 'cut', cutIndex: 2 }, 4, 'full')).toEqual([2]);
  });

  it('applies Right-half noir override independently from Left-half Seongsu and clears back cleanly', () => {
    const step1 = applyFilterOverrideForScope({ kind: 'side', side: 'right' }, 'noir', 'seongsu', {}, 8, 'half');
    expect(step1.defaultFilterId).toBe('seongsu');
    expect(step1.overrides).toEqual({ 1: 'noir', 3: 'noir', 5: 'noir', 7: 'noir' });
    expect(resolveFilterIdForSlot(0, step1.defaultFilterId, step1.overrides)).toBe('seongsu');
    expect(resolveFilterIdForSlot(1, step1.defaultFilterId, step1.overrides)).toBe('noir');
    expect(getActiveFilterForScope({ kind: 'all' }, step1.defaultFilterId, step1.overrides, 8, 'half')).toBeNull();
    expect(getActiveFilterForScope({ kind: 'side', side: 'right' }, step1.defaultFilterId, step1.overrides, 8, 'half')).toBe('noir');
    expect(hasScopeFilterOverride({ kind: 'side', side: 'right' }, step1.defaultFilterId, step1.overrides, 8, 'half')).toBe(true);
    expect(hasScopeFilterOverride({ kind: 'side', side: 'left' }, step1.defaultFilterId, step1.overrides, 8, 'half')).toBe(false);

    const step2 = applyFilterOverrideForScope({ kind: 'side', side: 'right' }, 'seongsu', step1.defaultFilterId, step1.overrides, 8, 'half');
    expect(step2.overrides).toEqual({});
    expect(hasCustomFilterOverrides(step2.overrides)).toBe(false);
  });

  it('unifies all slots and clears overrides when All filter is changed', () => {
    const res = applyFilterOverrideForScope({ kind: 'all' }, 'peach', 'seongsu', { 1: 'noir', 2: 'warm35' }, 8, 'half');
    expect(res).toEqual({ defaultFilterId: 'peach', overrides: {} });
  });

  it('applies per-cut cut style overrides and detects mixed vs guide overlays', () => {
    const s1 = applyOverlayOverrideForScope({ kind: 'cut', cutIndex: 0 }, 'polaroid', 'none', {}, 'half');
    const s2 = applyOverlayOverrideForScope({ kind: 'cut', cutIndex: 1 }, 'stamp', s1.defaultOverlay, s1.overrides, 'half');
    expect(resolveOverlayForCut(0, s2.defaultOverlay, s2.overrides, 'half')).toBe('polaroid');
    expect(resolveOverlayForCut(1, s2.defaultOverlay, s2.overrides, 'half')).toBe('stamp');
    expect(resolveOverlayForCut(2, s2.defaultOverlay, s2.overrides, 'half')).toBe('none');
    expect(getActiveOverlayForScope({ kind: 'all' }, s2.defaultOverlay, s2.overrides, 4, 'half')).toBeNull();
    expect(getActiveOverlayForScope({ kind: 'cut', cutIndex: 1 }, s2.defaultOverlay, s2.overrides, 4, 'half')).toBe('stamp');
    expect(hasCustomOverlayOverrides(s2.overrides)).toBe(true);
    expect(hasAnyGuideOverlay(s2.defaultOverlay, s2.overrides, 4, 'half')).toBe(false);

    const s3 = applyOverlayOverrideForScope({ kind: 'cut', cutIndex: 2 }, 'poses', s2.defaultOverlay, s2.overrides, 'half');
    expect(hasAnyGuideOverlay(s3.defaultOverlay, s3.overrides, 4, 'half')).toBe(true);
  });

  it('prunes filter and cut overlay overrides safely when switching layout or splitMode', () => {
    expect(pruneSlotFilterOverrides({ 1: 'noir', 5: 'peach' }, 'seongsu', 4, false)).toEqual({ 1: 'noir' });
    expect(pruneSlotFilterOverrides({ 1: 'noir', 5: 'peach' }, 'seongsu', 4, true)).toEqual({});

    const prunedOverlays = pruneCutOverlayOverrides({ 0: 'poses', 1: 'stamp', 3: 'film' }, 'none', 2, 'full');
    expect(prunedOverlays).toEqual({ 1: 'stamp' });
  });
});

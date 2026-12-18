import { describe, expect, it } from 'vitest';
import {
  createEmptySlots,
  mergeUploadedShots,
  resizeSlots,
  resolveCaptureTargets,
  resolveUploadTargetIndices,
  swapCutHalves,
} from '../engine/slotOperations';
import type { CapturedShot } from '../types/booth';

function makeShot(id: string): CapturedShot {
  return {
    id,
    dataUrl: `data:image/png;base64,${id}`,
    source: 'upload',
    capturedAt: 1000,
  };
}

describe('slotOperations', () => {
  it('resizes slots while preserving existing shots in order', () => {
    const initial = [makeShot('a'), makeShot('b'), null, makeShot('d')];
    const shrunk = resizeSlots(initial, 2);
    expect(shrunk.map((s) => s?.id ?? null)).toEqual(['a', 'b']);

    const expanded = resizeSlots(shrunk, 4);
    expect(expanded.map((s) => s?.id ?? null)).toEqual(['a', 'b', null, null]);
  });

  it('swaps left and right halves cleanly for a single cut without mutating others', () => {
    const initial = [makeShot('1L'), makeShot('1R'), makeShot('2L'), null];
    const swapped = swapCutHalves(initial, 0);
    expect(swapped.map((s) => s?.id ?? null)).toEqual(['1R', '1L', '2L', null]);
    expect(initial[0]?.id).toBe('1L');

    const swappedPartial = swapCutHalves(swapped, 1);
    expect(swappedPartial.map((s) => s?.id ?? null)).toEqual(['1R', '1L', null, '2L']);
    expect(swapCutHalves(initial, 99).map((s) => s?.id ?? null)).toEqual(['1L', '1R', '2L', null]);
  });

  it('resolves left, right, and all capture targets accurately in half-split mode', () => {
    const slots = createEmptySlots(6);
    slots[0] = makeShot('L1');

    expect(resolveCaptureTargets(slots, 'half', 'left')).toEqual({
      targets: [2, 4],
      replaceAllSelected: false,
    });
    expect(resolveCaptureTargets(slots, 'half', 'right')).toEqual({
      targets: [1, 3, 5],
      replaceAllSelected: false,
    });
    expect(resolveCaptureTargets(slots, 'half', 'all')).toEqual({
      targets: [1, 2, 3, 4, 5],
      replaceAllSelected: false,
    });

    expect(resolveCaptureTargets(slots, 'half', 'left', 'single')).toEqual({ targets: [2], replaceAllSelected: false });
    expect(resolveCaptureTargets(slots, 'half', 'right', 'single')).toEqual({ targets: [1], replaceAllSelected: false });
    expect(resolveCaptureTargets(slots, 'half', 'all', 'single')).toEqual({ targets: [1], replaceAllSelected: false });

    const fullSlots = Array.from({ length: 4 }, (_, idx) => makeShot(`f${idx}`));
    expect(resolveCaptureTargets(fullSlots, 'full', 'all', 'single')).toEqual({ targets: [0], replaceAllSelected: true });
    expect(resolveCaptureTargets(fullSlots, 'half', 'right', 'single')).toEqual({ targets: [1], replaceAllSelected: true });
  });

  it('merges uploaded shots for selected side or replaces targeted slot', () => {
    const base = createEmptySlots(4);
    const leftFilled = mergeUploadedShots(base, [makeShot('u1'), makeShot('u2')], 'half', 'left');
    expect(leftFilled.map((s) => s?.id ?? null)).toEqual(['u1', null, 'u2', null]);

    const rightFilled = mergeUploadedShots(leftFilled, [makeShot('r1')], 'half', 'right');
    expect(rightFilled.map((s) => s?.id ?? null)).toEqual(['u1', 'r1', 'u2', null]);

    const replaced = mergeUploadedShots(rightFilled, [makeShot('fix')], 'half', 'all', 0);
    expect(replaced.map((s) => s?.id ?? null)).toEqual(['fix', 'r1', 'u2', null]);
  });

  it('resolves upload target indices matching mergeUploadedShots empty-first and wrap order', () => {
    const partial = [makeShot('s0'), null, makeShot('s2')];
    expect(resolveUploadTargetIndices(partial, 2)).toEqual([1, 0]);
    expect(resolveUploadTargetIndices(partial, 5)).toEqual([1, 0, 2]);
    expect(resolveUploadTargetIndices(partial, 1, 2)).toEqual([2]);
    expect(resolveUploadTargetIndices(partial, 1, 99)).toEqual([]);
    expect(resolveUploadTargetIndices(partial, 0)).toEqual([]);

    const decoded = [makeShot('u1'), makeShot('u2')];
    const merged = mergeUploadedShots(partial, decoded, 'full', 'all');
    const indices = resolveUploadTargetIndices(partial, decoded.length);
    const applied = [...partial];
    indices.forEach((dest, i) => {
      applied[dest] = decoded[i] ?? null;
    });
    expect(applied.map((s) => s?.id ?? null)).toEqual(merged.map((s) => s?.id ?? null));
  });
});

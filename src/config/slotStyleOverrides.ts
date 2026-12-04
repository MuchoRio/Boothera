import { sanitizeFrameOverlayForMode } from './frameOverlays';
import type { FilterId, FrameOverlayId, SplitMode } from '../types/booth';

export type FilterTargetScope =
  | { kind: 'all' }
  | { kind: 'side'; side: 'left' | 'right' }
  | { kind: 'cut'; cutIndex: number };

export type CutStyleTargetScope =
  | { kind: 'all' }
  | { kind: 'cut'; cutIndex: number };

export function getSlotIndicesForFilterScope(
  scope: FilterTargetScope,
  totalSlots: number,
  splitMode: SplitMode,
): number[] {
  const safeTotal = Math.max(0, totalSlots);
  if (scope.kind === 'all') {
    return Array.from({ length: safeTotal }, (_, idx) => idx);
  }
  if (scope.kind === 'side') {
    if (splitMode !== 'half') {
      return Array.from({ length: safeTotal }, (_, idx) => idx);
    }
    const wantRemainder = scope.side === 'right' ? 1 : 0;
    const indices: number[] = [];
    for (let idx = 0; idx < safeTotal; idx += 1) {
      if (idx % 2 === wantRemainder) indices.push(idx);
    }
    return indices;
  }
  if (splitMode === 'half') {
    const base = scope.cutIndex * 2;
    return [base, base + 1].filter((idx) => idx >= 0 && idx < safeTotal);
  }
  return scope.cutIndex >= 0 && scope.cutIndex < safeTotal ? [scope.cutIndex] : [];
}

export function resolveFilterIdForSlot(
  slotIndex: number,
  defaultFilterId: FilterId,
  overrides?: Readonly<Record<number, FilterId>>,
): FilterId {
  return overrides?.[slotIndex] ?? defaultFilterId;
}

export function applyFilterOverrideForScope(
  scope: FilterTargetScope,
  nextFilterId: FilterId,
  defaultFilterId: FilterId,
  overrides: Readonly<Record<number, FilterId>>,
  totalSlots: number,
  splitMode: SplitMode,
): { defaultFilterId: FilterId; overrides: Record<number, FilterId> } {
  if (scope.kind === 'all') {
    return { defaultFilterId: nextFilterId, overrides: {} };
  }
  const next: Record<number, FilterId> = { ...overrides };
  const indices = getSlotIndicesForFilterScope(scope, totalSlots, splitMode);
  for (const idx of indices) {
    if (nextFilterId === defaultFilterId) {
      delete next[idx];
    } else {
      next[idx] = nextFilterId;
    }
  }
  return { defaultFilterId, overrides: next };
}

export function getActiveFilterForScope(
  scope: FilterTargetScope,
  defaultFilterId: FilterId,
  overrides: Readonly<Record<number, FilterId>>,
  totalSlots: number,
  splitMode: SplitMode,
): FilterId | null {
  const indices = getSlotIndicesForFilterScope(scope, totalSlots, splitMode);
  if (indices.length === 0) return defaultFilterId;
  const first = resolveFilterIdForSlot(indices[0]!, defaultFilterId, overrides);
  for (let i = 1; i < indices.length; i += 1) {
    if (resolveFilterIdForSlot(indices[i]!, defaultFilterId, overrides) !== first) {
      return null;
    }
  }
  return first;
}

export function hasScopeFilterOverride(
  scope: Exclude<FilterTargetScope, { kind: 'all' }>,
  defaultFilterId: FilterId,
  overrides: Readonly<Record<number, FilterId>>,
  totalSlots: number,
  splitMode: SplitMode,
): boolean {
  const indices = getSlotIndicesForFilterScope(scope, totalSlots, splitMode);
  return indices.some((idx) => resolveFilterIdForSlot(idx, defaultFilterId, overrides) !== defaultFilterId);
}

export function hasCustomFilterOverrides(overrides?: Readonly<Record<number, FilterId>>): boolean {
  return Boolean(overrides && Object.keys(overrides).length > 0);
}

export function resolveOverlayForCut(
  cutIndex: number,
  defaultOverlay: FrameOverlayId,
  overrides: Readonly<Record<number, FrameOverlayId>> | undefined,
  splitMode: SplitMode,
): FrameOverlayId {
  return sanitizeFrameOverlayForMode(overrides?.[cutIndex] ?? defaultOverlay, splitMode);
}

export function applyOverlayOverrideForScope(
  scope: CutStyleTargetScope,
  nextOverlay: FrameOverlayId,
  defaultOverlay: FrameOverlayId,
  overrides: Readonly<Record<number, FrameOverlayId>>,
  splitMode: SplitMode,
): { defaultOverlay: FrameOverlayId; overrides: Record<number, FrameOverlayId> } {
  const safeNext = sanitizeFrameOverlayForMode(nextOverlay, splitMode);
  if (scope.kind === 'all') {
    return { defaultOverlay: safeNext, overrides: {} };
  }
  const next: Record<number, FrameOverlayId> = { ...overrides };
  if (safeNext === defaultOverlay) {
    delete next[scope.cutIndex];
  } else {
    next[scope.cutIndex] = safeNext;
  }
  return { defaultOverlay, overrides: next };
}

export function getActiveOverlayForScope(
  scope: CutStyleTargetScope,
  defaultOverlay: FrameOverlayId,
  overrides: Readonly<Record<number, FrameOverlayId>>,
  cutCount: number,
  splitMode: SplitMode,
): FrameOverlayId | null {
  if (scope.kind === 'cut') {
    return resolveOverlayForCut(scope.cutIndex, defaultOverlay, overrides, splitMode);
  }
  const safeCount = Math.max(0, cutCount);
  if (safeCount === 0) return sanitizeFrameOverlayForMode(defaultOverlay, splitMode);
  const first = resolveOverlayForCut(0, defaultOverlay, overrides, splitMode);
  for (let i = 1; i < safeCount; i += 1) {
    if (resolveOverlayForCut(i, defaultOverlay, overrides, splitMode) !== first) {
      return null;
    }
  }
  return first;
}

export function hasCustomOverlayOverrides(overrides?: Readonly<Record<number, FrameOverlayId>>): boolean {
  return Boolean(overrides && Object.keys(overrides).length > 0);
}

export function hasAnyGuideOverlay(
  defaultOverlay: FrameOverlayId,
  overrides: Readonly<Record<number, FrameOverlayId>>,
  cutCount: number,
  splitMode: SplitMode,
): boolean {
  const targetGuide: FrameOverlayId = splitMode === 'half' ? 'poses' : 'solo-guides';
  for (let i = 0; i < cutCount; i += 1) {
    if (resolveOverlayForCut(i, defaultOverlay, overrides, splitMode) === targetGuide) {
      return true;
    }
  }
  return false;
}

export function pruneSlotFilterOverrides(
  overrides: Readonly<Record<number, FilterId>>,
  defaultFilterId: FilterId,
  nextTotalSlots: number,
  splitModeChanged: boolean,
): Record<number, FilterId> {
  if (splitModeChanged) return {};
  const next: Record<number, FilterId> = {};
  for (const [rawIdx, filterId] of Object.entries(overrides)) {
    const idx = Number(rawIdx);
    if (Number.isInteger(idx) && idx >= 0 && idx < nextTotalSlots && filterId !== defaultFilterId) {
      next[idx] = filterId;
    }
  }
  return next;
}

export function pruneCutOverlayOverrides(
  overrides: Readonly<Record<number, FrameOverlayId>>,
  nextDefaultOverlay: FrameOverlayId,
  nextCutCount: number,
  nextSplitMode: SplitMode,
): Record<number, FrameOverlayId> {
  const safeDefault = sanitizeFrameOverlayForMode(nextDefaultOverlay, nextSplitMode);
  const next: Record<number, FrameOverlayId> = {};
  for (const [rawIdx, overlayId] of Object.entries(overrides)) {
    const cutIdx = Number(rawIdx);
    if (!Number.isInteger(cutIdx) || cutIdx < 0 || cutIdx >= nextCutCount) continue;
    const sanitized = sanitizeFrameOverlayForMode(overlayId, nextSplitMode);
    if (sanitized !== safeDefault) {
      next[cutIdx] = sanitized;
    }
  }
  return next;
}

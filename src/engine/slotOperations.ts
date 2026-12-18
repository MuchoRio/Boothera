import type { CaptureMode, CaptureSide, CapturedShot, SplitMode } from '../types/booth';
import { deliverExportBlob, type ExportDeliveryOutcome } from './exportDelivery';

export function createEmptySlots(count: number): Array<CapturedShot | null> {
  return Array.from({ length: count }, () => null);
}

export function resizeSlots(
  prev: ReadonlyArray<CapturedShot | null>,
  targetCount: number,
): Array<CapturedShot | null> {
  return Array.from({ length: targetCount }, (_, i) => prev[i] ?? null);
}

export function swapCutHalves(
  prev: ReadonlyArray<CapturedShot | null>,
  cutIndex: number,
): Array<CapturedShot | null> {
  const leftIdx = cutIndex * 2;
  const rightIdx = leftIdx + 1;
  if (cutIndex < 0 || rightIdx >= prev.length) {
    return [...prev];
  }
  const next = [...prev];
  const leftShot = next[leftIdx] ?? null;
  next[leftIdx] = next[rightIdx] ?? null;
  next[rightIdx] = leftShot;
  return next;
}

export function getCandidateIndicesForSide(
  totalSlots: number,
  splitMode: SplitMode,
  captureSide: CaptureSide,
): number[] {
  const allIndices = Array.from({ length: totalSlots }, (_, i) => i);
  if (splitMode !== 'half' || captureSide === 'all') {
    return allIndices;
  }
  return allIndices.filter((idx) => (captureSide === 'left' ? idx % 2 === 0 : idx % 2 === 1));
}

export function resolveCaptureTargets(
  shots: ReadonlyArray<CapturedShot | null>,
  splitMode: SplitMode,
  captureSide: CaptureSide,
  captureMode: CaptureMode = 'auto',
): { targets: number[]; replaceAllSelected: boolean } {
  const candidates = getCandidateIndicesForSide(shots.length, splitMode, captureSide);
  const emptyCandidates = candidates.filter((idx) => shots[idx] === null);
  if (emptyCandidates.length > 0) {
    return {
      targets: captureMode === 'single' ? [emptyCandidates[0]!] : emptyCandidates,
      replaceAllSelected: false,
    };
  }
  return {
    targets: captureMode === 'single' ? [candidates[0]!] : candidates,
    replaceAllSelected: true,
  };
}

export function resolveUploadTargetIndices(
  prev: ReadonlyArray<CapturedShot | null>,
  fileCount: number,
  targetSlotIndex?: number,
): number[] {
  if (fileCount <= 0 || prev.length === 0) {
    return [];
  }
  if (typeof targetSlotIndex === 'number') {
    return targetSlotIndex >= 0 && targetSlotIndex < prev.length ? [targetSlotIndex] : [];
  }
  const maxTargets = Math.min(fileCount, prev.length);
  const destinations: number[] = [];
  for (let idx = 0; idx < prev.length && destinations.length < maxTargets; idx += 1) {
    if (prev[idx] === null) {
      destinations.push(idx);
    }
  }
  for (let idx = 0; idx < prev.length && destinations.length < maxTargets; idx += 1) {
    if (!destinations.includes(idx)) {
      destinations.push(idx);
    }
  }
  return destinations;
}

export function resolveClassicUploadIndices(
  prev: ReadonlyArray<CapturedShot | null>,
  fileCount: number,
  splitMode: SplitMode = 'full',
  captureSide: CaptureSide = 'all',
  targetSlotIndex?: number,
): number[] {
  if (fileCount <= 0 || prev.length === 0) return [];
  if (typeof targetSlotIndex === 'number') {
    return targetSlotIndex >= 0 && targetSlotIndex < prev.length ? [targetSlotIndex] : [];
  }
  const candidates = getCandidateIndicesForSide(prev.length, splitMode, captureSide);
  const maxTargets = Math.min(fileCount, candidates.length);
  const targets: number[] = [];
  for (const idx of candidates) {
    if (targets.length >= maxTargets) break;
    if (prev[idx] === null) targets.push(idx);
  }
  for (const idx of candidates) {
    if (targets.length >= maxTargets) break;
    if (!targets.includes(idx)) targets.push(idx);
  }
  return targets;
}

export function mergeUploadedShots(
  prev: ReadonlyArray<CapturedShot | null>,
  decoded: ReadonlyArray<CapturedShot>,
  splitMode: SplitMode = 'full',
  captureSide: CaptureSide = 'all',
  targetSlotIndex?: number,
): Array<CapturedShot | null> {
  const next = [...prev];
  if (typeof targetSlotIndex === 'number' && decoded[0] && targetSlotIndex < next.length) {
    next[targetSlotIndex] = decoded[0];
    return next;
  }

  const candidates = getCandidateIndicesForSide(next.length, splitMode, captureSide);
  let cursor = 0;

  for (const idx of candidates) {
    if (cursor >= decoded.length) {
      break;
    }
    if (next[idx] === null) {
      next[idx] = decoded[cursor] ?? null;
      cursor += 1;
    }
  }
  for (const idx of candidates) {
    if (cursor >= decoded.length) {
      break;
    }
    next[idx] = decoded[cursor] ?? null;
    cursor += 1;
  }
  return next;
}

export function triggerBlobDownload(blob: Blob, filename: string): ExportDeliveryOutcome {
  return deliverExportBlob(blob, filename);
}

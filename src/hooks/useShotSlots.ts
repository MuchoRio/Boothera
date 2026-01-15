import { useCallback, useState } from 'react';
import {
  createEmptySlots,
  resizeSlots,
  swapCutHalves,
} from '../engine/slotOperations';
import type { CapturedShot } from '../types/booth';

const MAX_UNDO_HISTORY = 15;

export function useShotSlots(initialCount: number, totalSlots: number) {
  const [shots, setShots] = useState<Array<CapturedShot | null>>(() => createEmptySlots(initialCount));
  const [shotHistory, setShotHistory] = useState<Array<Array<CapturedShot | null>>>([]);

  const pushHistory = useCallback((snapshot: ReadonlyArray<CapturedShot | null>) => {
    setShotHistory((prev) => [...prev.slice(-(MAX_UNDO_HISTORY - 1)), [...snapshot]]);
  }, []);

  const updateShotsWithHistory = useCallback(
    (updater: (prev: ReadonlyArray<CapturedShot | null>) => Array<CapturedShot | null>) => {
      setShots((prev) => {
        pushHistory(prev);
        return updater(prev);
      });
    },
    [pushHistory],
  );

  const resizeForMode = useCallback((nextCount: number) => {
    setShots((prev) => resizeSlots(prev, nextCount));
    setShotHistory([]);
  }, []);

  const swapCut = useCallback(
    (cutIndex: number) => {
      updateShotsWithHistory((prev) => swapCutHalves(prev, cutIndex));
    },
    [updateShotsWithHistory],
  );

  const clearSlot = useCallback(
    (slotIndex: number) => {
      updateShotsWithHistory((prev) => prev.map((s, idx) => (idx === slotIndex ? null : s)));
    },
    [updateShotsWithHistory],
  );

  const resetSlots = useCallback(() => {
    setShots((prev) => {
      if (prev.some(Boolean)) pushHistory(prev);
      return createEmptySlots(totalSlots);
    });
  }, [pushHistory, totalSlots]);

  const undoLastChange = useCallback(() => {
    setShotHistory((prevHist) => {
      const previous = prevHist[prevHist.length - 1];
      if (!previous) return prevHist;
      setShots(resizeSlots(previous, totalSlots));
      return prevHist.slice(0, -1);
    });
  }, [totalSlots]);

  return {
    shots,
    canUndo: shotHistory.length > 0,
    updateShotsWithHistory,
    resizeForMode,
    swapCut,
    clearSlot,
    resetSlots,
    undoLastChange,
  };
}

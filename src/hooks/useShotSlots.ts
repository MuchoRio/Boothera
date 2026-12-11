import { useCallback, useState } from 'react';
import {
  createEmptySlots,
  resizeSlots,
  swapCutHalves,
} from '../engine/slotOperations';
import type { CapturedShot } from '../types/booth';

const MAX_UNDO_HISTORY = 15;

interface SlotHistoryState {
  shots: Array<CapturedShot | null>;
  history: Array<Array<CapturedShot | null>>;
}

export function useShotSlots(initialCount: number, totalSlots: number) {
  const [state, setState] = useState<SlotHistoryState>(() => ({
    shots: createEmptySlots(initialCount),
    history: [],
  }));

  const updateShotsWithHistory = useCallback(
    (updater: (prev: ReadonlyArray<CapturedShot | null>) => Array<CapturedShot | null>) => {
      setState((prev) => ({
        shots: updater(prev.shots),
        history: [...prev.history.slice(-(MAX_UNDO_HISTORY - 1)), [...prev.shots]],
      }));
    },
    [],
  );

  const resizeForMode = useCallback((nextCount: number) => {
    setState((prev) => ({
      shots: resizeSlots(prev.shots, nextCount),
      history: [],
    }));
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
    setState((prev) => ({
      shots: createEmptySlots(totalSlots),
      history: prev.shots.some(Boolean)
        ? [...prev.history.slice(-(MAX_UNDO_HISTORY - 1)), [...prev.shots]]
        : prev.history,
    }));
  }, [totalSlots]);

  const undoLastChange = useCallback(() => {
    setState((prev) => {
      const previous = prev.history[prev.history.length - 1];
      if (!previous) return prev;
      return {
        shots: resizeSlots(previous, totalSlots),
        history: prev.history.slice(0, -1),
      };
    });
  }, [totalSlots]);

  const hydrateShots = useCallback((saved: ReadonlyArray<CapturedShot | null>, targetCount: number) => {
    setState({ shots: resizeSlots(saved, targetCount), history: [] });
  }, []);

  return {
    shots: state.shots,
    canUndo: state.history.length > 0,
    updateShotsWithHistory,
    resizeForMode,
    hydrateShots,
    swapCut,
    clearSlot,
    resetSlots,
    undoLastChange,
  };
}

import { useCallback, useState } from 'react';
import {
  clampStickerPosition,
  clampStickerRotation,
  clampStickerSize,
  createSticker,
} from '../config/stickers';
import type { StripSticker } from '../types/booth';

export function useStickerState() {
  const [stickers, setStickers] = useState<StripSticker[]>([]);
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(null);

  const addSticker = useCallback((rawContent: string, outlined?: boolean) => {
    setStickers((prev) => {
      const created = createSticker(rawContent, prev.length, outlined);
      if (!created) return prev;
      setSelectedStickerId(created.id);
      return [...prev, created];
    });
  }, []);

  const moveSticker = useCallback((id: string, xPct: number, yPct: number) => {
    setStickers((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, xPct: clampStickerPosition(xPct), yPct: clampStickerPosition(yPct) } : s,
      ),
    );
  }, []);

  const updateSticker = useCallback(
    (id: string, patch: { size?: number; rotation?: number; outlined?: boolean }) => {
      setStickers((prev) =>
        prev.map((s) =>
          s.id === id
            ? {
                ...s,
                size: patch.size !== undefined ? clampStickerSize(patch.size) : s.size,
                rotation: patch.rotation !== undefined ? clampStickerRotation(patch.rotation) : s.rotation,
                outlined: patch.outlined !== undefined ? patch.outlined : s.outlined,
              }
            : s,
        ),
      );
    },
    [],
  );

  const removeSticker = useCallback((id: string) => {
    setStickers((prev) => prev.filter((s) => s.id !== id));
    setSelectedStickerId((prev) => (prev === id ? null : prev));
  }, []);

  const clearStickers = useCallback(() => {
    setStickers([]);
    setSelectedStickerId(null);
  }, []);

  const hydrateStickers = useCallback((saved: ReadonlyArray<StripSticker>) => {
    setStickers(Array.isArray(saved) ? saved : []);
    setSelectedStickerId(null);
  }, []);

  return {
    stickers,
    selectedStickerId,
    setSelectedStickerId,
    addSticker,
    moveSticker,
    updateSticker,
    removeSticker,
    clearStickers,
    hydrateStickers,
  };
}

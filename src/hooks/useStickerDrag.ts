import { useRef } from 'react';
import { hitTestSticker } from '../engine/stickerRenderer';
import type { StripSticker } from '../types/booth';

interface UseStickerDragParams {
  width: number;
  height: number;
  stickers: ReadonlyArray<StripSticker>;
  onSelectSticker: (id: string | null) => void;
  onMoveSticker: (id: string, xPct: number, yPct: number) => void;
}

export function useStickerDrag({
  width,
  height,
  stickers,
  onSelectSticker,
  onMoveSticker,
}: UseStickerDragParams) {
  const activeIdRef = useRef<string | null>(null);

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    return {
      normX: (e.clientX - rect.left) / rect.width,
      normY: (e.clientY - rect.top) / rect.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const coords = getCoords(e);
    if (!coords) return;
    if (stickers.length > 0) {
      const hit = hitTestSticker(stickers, coords.normX, coords.normY, width, height);
      if (hit) {
        activeIdRef.current = hit.id;
        onSelectSticker(hit.id);
        e.currentTarget.setPointerCapture(e.pointerId);
        return;
      }
    }
    onSelectSticker(null);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!activeIdRef.current) return;
    const coords = getCoords(e);
    if (coords) onMoveSticker(activeIdRef.current, coords.normX, coords.normY);
  };

  const handlePointerUp = () => {
    activeIdRef.current = null;
  };

  return { handlePointerDown, handlePointerMove, handlePointerUp };
}

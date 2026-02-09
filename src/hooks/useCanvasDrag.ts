import { useRef } from 'react';
import { clampPrintOffset, hitTestPrintWindowTarget } from '../config/printWindowConfig';
import { hitTestSticker } from '../engine/stickerRenderer';
import type { EffectOptions, StripGeometry, StripSticker } from '../types/booth';

type DragState =
  | { kind: 'sticker'; id: string }
  | {
      kind: 'printBox' | 'printNote';
      startNormX: number;
      startNormY: number;
      initialOffsetX: number;
      initialOffsetY: number;
      cutWidth: number;
      cutHeight: number;
    }
  | null;

interface UseCanvasDragParams {
  geometry: StripGeometry;
  stickers: ReadonlyArray<StripSticker>;
  effects: EffectOptions;
  onSelectSticker: (id: string | null) => void;
  onMoveSticker: (id: string, xPct: number, yPct: number) => void;
  onChangeEffects: (next: EffectOptions) => void;
}

export function useCanvasDrag({
  geometry,
  stickers,
  effects,
  onSelectSticker,
  onMoveSticker,
  onChangeEffects,
}: UseCanvasDragParams) {
  const dragRef = useRef<DragState>(null);

  const getNormalizedCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    return {
      normX: (e.clientX - rect.left) / rect.width,
      normY: (e.clientY - rect.top) / rect.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const coords = getNormalizedCoords(e);
    if (!coords) return;

    if (stickers.length > 0) {
      const hit = hitTestSticker(stickers, coords.normX, coords.normY, geometry.width, geometry.height);
      if (hit) {
        dragRef.current = { kind: 'sticker', id: hit.id };
        onSelectSticker(hit.id);
        e.currentTarget.setPointerCapture(e.pointerId);
        return;
      }
    }
    onSelectSticker(null);

    const pwHit = hitTestPrintWindowTarget(coords.normX, coords.normY, geometry, effects.printWindow);
    if (pwHit) {
      dragRef.current = {
        kind: pwHit.target === 'box' ? 'printBox' : 'printNote',
        startNormX: coords.normX,
        startNormY: coords.normY,
        initialOffsetX: pwHit.target === 'box' ? effects.printWindow.offsetX : effects.printWindow.noteOffsetX,
        initialOffsetY: pwHit.target === 'box' ? effects.printWindow.offsetY : effects.printWindow.noteOffsetY,
        cutWidth: pwHit.cutWidth,
        cutHeight: pwHit.cutHeight,
      };
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const activeDrag = dragRef.current;
    if (!activeDrag) return;
    const coords = getNormalizedCoords(e);
    if (!coords) return;

    if (activeDrag.kind === 'sticker') {
      onMoveSticker(activeDrag.id, coords.normX, coords.normY);
      return;
    }

    const dxCut = ((coords.normX - activeDrag.startNormX) * geometry.width) / Math.max(1, activeDrag.cutWidth);
    const dyCut = ((coords.normY - activeDrag.startNormY) * geometry.height) / Math.max(1, activeDrag.cutHeight);

    if (activeDrag.kind === 'printBox') {
      onChangeEffects({
        ...effects,
        printWindow: {
          ...effects.printWindow,
          offsetX: clampPrintOffset(activeDrag.initialOffsetX + dxCut, -0.35, 0.35),
          offsetY: clampPrintOffset(activeDrag.initialOffsetY + dyCut, -0.25, 0.25),
        },
      });
    } else {
      onChangeEffects({
        ...effects,
        printWindow: {
          ...effects.printWindow,
          noteOffsetX: clampPrintOffset(activeDrag.initialOffsetX + dxCut, -0.45, 0.45),
          noteOffsetY: clampPrintOffset(activeDrag.initialOffsetY + dyCut, -0.35, 0.45),
        },
      });
    }
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  return {
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
  };
}

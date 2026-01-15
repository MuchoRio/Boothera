import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Trash2, Undo2 } from 'lucide-react';
import { clampPrintOffset, hitTestPrintWindowTarget } from '../config/printWindowConfig';
import { renderPhotoStrip } from '../engine/canvasRenderer';
import { computeStripGeometry } from '../engine/layoutMath';
import { hitTestSticker } from '../engine/stickerRenderer';
import type {
  CapturedShot,
  EffectOptions,
  FilterPreset,
  FrameOverlayId,
  FramePreset,
  LayoutPreset,
  SplitMode,
  StripSticker,
} from '../types/booth';
import { FrameSlotList } from './FrameSlotList';

interface StripPreviewPanelProps {
  shots: ReadonlyArray<CapturedShot | null>;
  layout: LayoutPreset;
  splitMode: SplitMode;
  filter: FilterPreset;
  frame: FramePreset;
  frameOverlay: FrameOverlayId;
  bakePoseOverlay: boolean;
  effects: EffectOptions;
  stickers: ReadonlyArray<StripSticker>;
  selectedStickerId: string | null;
  caption: string;
  showDateStamp: boolean;
  filledCount: number;
  canUndo: boolean;
  isCameraReady: boolean;
  isCapturing: boolean;
  isExporting: boolean;
  activeSlotIndex: number | null;
  statusNotice: string | null;
  onSelectSticker: (id: string | null) => void;
  onMoveSticker: (id: string, xPct: number, yPct: number) => void;
  onChangeEffects: (next: EffectOptions) => void;
  onRetakeSlot: (slotIndex: number) => void;
  onReplaceSlotFile: (slotIndex: number, files: FileList) => void;
  onClearSlot: (slotIndex: number) => void;
  onSwapCut: (cutIndex: number) => void;
  onUndo: () => void;
  onResetSession: () => void;
  onDownloadStrip: () => void;
}

export function StripPreviewPanel(props: StripPreviewPanelProps) {
  const {
    shots, layout, splitMode, filter, frame, frameOverlay, bakePoseOverlay,
    effects, stickers, selectedStickerId, caption, showDateStamp, filledCount,
    canUndo, isCameraReady, isCapturing, isExporting, activeSlotIndex, statusNotice,
    onSelectSticker, onMoveSticker, onChangeEffects, onRetakeSlot, onReplaceSlotFile,
    onClearSlot, onSwapCut, onUndo, onResetSession, onDownloadStrip,
  } = props;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);
  const pendingReplaceSlotRef = useRef<number | null>(null);
  const dragRef = useRef<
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
    | null
  >(null);
  const [fontsReadyTick, setFontsReadyTick] = useState(0);

  const geometry = useMemo(() => computeStripGeometry(layout, 1, splitMode), [layout, splitMode]);

  useEffect(() => {
    let active = true;
    document.fonts?.ready.then(() => {
      if (active) setFontsReadyTick((n) => n + 1);
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    renderPhotoStrip(canvas, shots, {
      layout, splitMode, filter, frame, frameOverlay, bakePoseOverlay,
      effects, stickers, selectedStickerId, caption, showDateStamp, scale: 1,
    }).catch(() => undefined);
  }, [
    bakePoseOverlay, caption, effects, filter, fontsReadyTick, frame, frameOverlay,
    layout, selectedStickerId, shots, showDateStamp, splitMode, stickers,
  ]);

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

  const triggerSlotReplace = (slotIndex: number) => {
    pendingReplaceSlotRef.current = slotIndex;
    replaceInputRef.current?.click();
  };

  return (
    <section
      aria-label="Live Photo Strip Preview"
      className="flex flex-col rounded-2xl border p-3 sm:p-4"
      style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)' }}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold">Live Strip Preview</h2>
          <p className="text-xs" style={{ color: 'var(--hb-muted)' }}>
            {filledCount === 0
              ? 'Capture or import photos to build your strip'
              : `${filledCount} of ${geometry.slots.length} frames filled`}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={!canUndo || isCapturing}
            onClick={onUndo}
            aria-label="Undo last frame change"
            className="inline-flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-xs font-semibold disabled:opacity-45"
            style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
          >
            <Undo2 className="h-4 w-4" />
            <span>Undo</span>
          </button>

          <button
            type="button"
            disabled={filledCount === 0 || isCapturing}
            onClick={onResetSession}
            className="inline-flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-xs font-semibold disabled:opacity-45"
            style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
          >
            <Trash2 className="h-4 w-4" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      <div
        className="flex items-center justify-center rounded-xl border p-4"
        style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
      >
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`h-auto w-auto max-w-full rounded-sm shadow-sm ${
            stickers.length > 0 || effects.printWindow.enabled ? 'touch-none cursor-grab active:cursor-grabbing' : ''
          }`}
          style={{ maxHeight: layout.id === '6cut' ? '340px' : '420px' }}
        />
      </div>

      <input
        ref={replaceInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        aria-label="Replace individual frame photo"
        onChange={(e) => {
          const targetIdx = pendingReplaceSlotRef.current;
          if (targetIdx !== null && e.target.files && e.target.files.length > 0) {
            onReplaceSlotFile(targetIdx, e.target.files);
          }
          pendingReplaceSlotRef.current = null;
          e.target.value = '';
        }}
      />

      <div className="mt-3">
        <p className="mb-1.5 text-xs font-semibold" style={{ color: 'var(--hb-muted)' }}>
          Frame Controls
        </p>
        <FrameSlotList
          splitMode={splitMode}
          cuts={geometry.cuts}
          slots={geometry.slots}
          shots={shots}
          isCameraReady={isCameraReady}
          isCapturing={isCapturing}
          activeSlotIndex={activeSlotIndex}
          onRetakeSlot={onRetakeSlot}
          onTriggerSlotReplace={triggerSlotReplace}
          onClearSlot={onClearSlot}
          onSwapCut={onSwapCut}
        />
      </div>

      <div className="mt-3 flex flex-col gap-2">
        <button
          type="button"
          disabled={filledCount === 0 || isCapturing || isExporting}
          onClick={onDownloadStrip}
          className="inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 text-sm font-semibold disabled:opacity-45"
          style={{ backgroundColor: 'var(--hb-accent)', color: 'var(--hb-accent-ink)' }}
        >
          <Download className="h-4 w-4" />
          <span>{isExporting ? 'Rendering 2x PNG...' : 'Download Strip PNG'}</span>
        </button>

        {statusNotice && (
          <p role="status" className="text-center text-xs font-medium" style={{ color: 'var(--hb-muted)' }}>
            {statusNotice}
          </p>
        )}
      </div>
    </section>
  );
}

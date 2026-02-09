import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Trash2, Undo2 } from 'lucide-react';
import { resolveEffectiveLayout } from '../config/printWindowConfig';
import { renderPhotoStrip } from '../engine/canvasRenderer';
import { computeStripGeometry } from '../engine/layoutMath';
import { useCanvasDrag } from '../hooks/useCanvasDrag';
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
  const [fontsReadyTick, setFontsReadyTick] = useState(0);

  const effectiveLayout = useMemo(
    () => resolveEffectiveLayout(layout, effects.printWindow, splitMode),
    [effects.printWindow, layout, splitMode],
  );
  const geometry = useMemo(() => computeStripGeometry(effectiveLayout, 1, splitMode), [effectiveLayout, splitMode]);

  const { handlePointerDown, handlePointerMove, handlePointerUp } = useCanvasDrag({
    geometry,
    stickers,
    effects,
    onSelectSticker,
    onMoveSticker,
    onChangeEffects,
  });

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

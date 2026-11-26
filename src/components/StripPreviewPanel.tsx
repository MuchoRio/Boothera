import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Printer, Trash2, Undo2 } from 'lucide-react';
import { resolveEffectiveLayout } from '../config/printWindowConfig';
import { renderPhotoStrip } from '../engine/canvasRenderer';
import { computeStripGeometry } from '../engine/layoutMath';
import { playPrintDeliver } from '../engine/shutterAudio';
import { useCanvasDrag } from '../hooks/useCanvasDrag';
import type {
  CapturedShot,
  EffectOptions,
  FilterPreset,
  FrameOverlayId,
  FramePreset,
  LayoutPreset,
  PaperBackgroundConfig,
  SplitMode,
  StripSticker,
} from '../types/booth';
import { DispenserChute } from './DispenserChute';

interface StripPreviewPanelProps {
  shots: ReadonlyArray<CapturedShot | null>;
  layout: LayoutPreset;
  splitMode: SplitMode;
  filter: FilterPreset;
  frame: FramePreset;
  paperBackground: PaperBackgroundConfig;
  frameOverlay: FrameOverlayId;
  cutPoseIds: ReadonlyArray<string>;
  bakePoseOverlay: boolean;
  effects: EffectOptions;
  stickers: ReadonlyArray<StripSticker>;
  selectedStickerId: string | null;
  caption: string;
  showDateStamp: boolean;
  soundEnabled: boolean;
  filledCount: number;
  canUndo: boolean;
  isCapturing: boolean;
  isExporting: boolean;
  statusNotice: string | null;
  onSelectSticker: (id: string | null) => void;
  onMoveSticker: (id: string, xPct: number, yPct: number) => void;
  onChangeEffects: (next: EffectOptions) => void;
  onUndo: () => void;
  onResetSession: () => void;
  onDownloadStrip: () => void;
}

export function StripPreviewPanel(props: StripPreviewPanelProps) {
  const {
    shots, layout, splitMode, filter, frame, paperBackground, frameOverlay, cutPoseIds, bakePoseOverlay,
    effects, stickers, selectedStickerId, caption, showDateStamp, soundEnabled,
    filledCount, canUndo, isCapturing, isExporting, statusNotice,
    onSelectSticker, onMoveSticker, onChangeEffects, onUndo, onResetSession, onDownloadStrip,
  } = props;

  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prevFilledRef = useRef<number>(filledCount);
  const deliveryTimerRef = useRef<number | null>(null);

  const [fontsReadyTick, setFontsReadyTick] = useState(0);
  const [isDelivering, setIsDelivering] = useState(false);
  const [justDelivered, setJustDelivered] = useState(false);

  const effectiveLayout = useMemo(
    () => resolveEffectiveLayout(layout, effects.printWindow, splitMode, paperBackground, frame.id),
    [effects.printWindow, frame.id, layout, paperBackground, splitMode],
  );
  const geometry = useMemo(() => computeStripGeometry(effectiveLayout, 1, splitMode), [effectiveLayout, splitMode]);
  const maxPreviewHeight = layout.id === '6cut' ? 340 : 420;
  const maxPreviewWidth = Math.max(120, Math.round((maxPreviewHeight * geometry.width) / Math.max(1, geometry.height)));

  const triggerDelivery = () => {
    if (deliveryTimerRef.current !== null) {
      window.clearTimeout(deliveryTimerRef.current);
    }
    setIsDelivering(false);
    setJustDelivered(false);
    if (soundEnabled) playPrintDeliver();
    if (typeof window !== 'undefined' && window.innerWidth < 1024 && sectionRef.current) {
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      sectionRef.current.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest' });
    }
    window.requestAnimationFrame(() => {
      setIsDelivering(true);
      deliveryTimerRef.current = window.setTimeout(() => {
        setIsDelivering(false);
        setJustDelivered(true);
        deliveryTimerRef.current = null;
      }, 1450);
    });
  };

  useEffect(() => {
    const slotTotal = geometry.slots.length;
    if (filledCount === 0) {
      setJustDelivered(false);
    } else if (slotTotal > 0 && filledCount === slotTotal && prevFilledRef.current < filledCount) {
      triggerDelivery();
    }
    prevFilledRef.current = filledCount;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filledCount, geometry.slots.length]);

  useEffect(() => {
    return () => {
      if (deliveryTimerRef.current !== null) {
        window.clearTimeout(deliveryTimerRef.current);
      }
    };
  }, []);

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
      layout, splitMode, filter, frame, paperBackground, frameOverlay, cutPoseIds, bakePoseOverlay,
      effects, stickers, selectedStickerId, caption, showDateStamp, scale: 1,
    }).catch(() => undefined);
  }, [
    bakePoseOverlay, caption, cutPoseIds, effects, filter, fontsReadyTick, frame, frameOverlay,
    layout, paperBackground, selectedStickerId, shots, showDateStamp, splitMode, stickers,
  ]);

  return (
    <section
      ref={sectionRef}
      aria-label="Live Photo Strip Preview"
      className="flex flex-col rounded-2xl border p-3 sm:p-4"
      style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)' }}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold">Photo Dispenser</h2>
          <p className="text-xs" style={{ color: 'var(--hb-muted)' }}>
            {filledCount === 0
              ? 'Complete shots to eject your strip'
              : `${filledCount} of ${geometry.slots.length} frames filled`}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={filledCount === 0 || isCapturing}
            onClick={triggerDelivery}
            aria-label="Replay print delivery animation"
            title="Replay delivery"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border disabled:opacity-45"
            style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
          >
            <Printer className="h-4 w-4" />
          </button>

          <button
            type="button"
            disabled={!canUndo || isCapturing}
            onClick={onUndo}
            aria-label="Undo last frame change"
            title="Undo"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border disabled:opacity-45"
            style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
          >
            <Undo2 className="h-4 w-4" />
          </button>

          <button
            type="button"
            disabled={filledCount === 0 || isCapturing}
            onClick={onResetSession}
            aria-label="Reset session photos"
            title="Reset"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border disabled:opacity-45"
            style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <DispenserChute isDelivering={isDelivering}>
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`block rounded-[2px] shadow-md ${
            stickers.length > 0 || effects.printWindow.enabled ? 'touch-none cursor-grab active:cursor-grabbing' : ''
          }`}
          style={{
            width: '100%',
            maxWidth: `min(100%, ${maxPreviewWidth}px)`,
            height: 'auto',
            aspectRatio: `${geometry.width} / ${geometry.height}`,
          }}
        />
      </DispenserChute>

      {justDelivered && filledCount > 0 && !isDelivering && (
        <div
          className="hb-drawer-in mt-3 flex items-center justify-between gap-2 rounded-xl border px-3 py-2"
          style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
        >
          <span className="font-mono-tabular text-[11px] font-semibold" style={{ color: 'var(--hb-ink)' }}>
            Fresh off the booth
          </span>
          <button
            type="button"
            disabled={isExporting || isCapturing}
            onClick={onDownloadStrip}
            className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-xs font-semibold disabled:opacity-45"
            style={{ backgroundColor: 'var(--hb-ink)', color: 'var(--hb-surface)' }}
          >
            <Download className="h-3.5 w-3.5" />
            <span>Save PNG</span>
          </button>
        </div>
      )}

      <div className="mt-3 flex flex-col gap-2">
        <button
          type="button"
          disabled={filledCount === 0 || isCapturing || isExporting}
          onClick={onDownloadStrip}
          className="inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 text-sm font-semibold disabled:opacity-45"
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

import { useEffect, useMemo, useRef, useState } from 'react';
import { Camera, Download, PenLine, Trash2, Undo2, Upload } from 'lucide-react';
import { resolveEffectiveLayout } from '../config/printWindowConfig';
import { renderPhotoStrip } from '../engine/canvasRenderer';
import { computeStripGeometry } from '../engine/layoutMath';
import { playPrintDeliver } from '../engine/shutterAudio';
import { useCanvasDrag } from '../hooks/useCanvasDrag';
import type {
  CapturedShot, EffectOptions, FilterPreset, FrameOverlayId, FramePreset,
  LayoutPreset, PaperBackgroundConfig, SplitMode, StripSticker,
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
  replaySignal?: number;
  isEditStripOpen: boolean;
  hasStripDecor: boolean;
  onToggleEditStrip: () => void;
  onSelectSticker: (id: string | null) => void;
  onMoveSticker: (id: string, xPct: number, yPct: number) => void;
  onChangeEffects: (next: EffectOptions) => void;
  onUndo: () => void;
  onResetSession: () => void;
  onDownloadStrip: () => void;
  onOpenCamera: () => void;
  onUploadFiles: (files: FileList) => void;
}

export function StripPreviewPanel(props: StripPreviewPanelProps) {
  const {
    shots, layout, splitMode, filter, frame, paperBackground, frameOverlay, cutPoseIds, bakePoseOverlay,
    effects, stickers, selectedStickerId, caption, showDateStamp, soundEnabled,
    filledCount, canUndo, isCapturing, isExporting, statusNotice, replaySignal,
    isEditStripOpen, hasStripDecor, onToggleEditStrip,
    onSelectSticker, onMoveSticker, onChangeEffects, onUndo, onResetSession, onDownloadStrip,
    onOpenCamera, onUploadFiles,
  } = props;

  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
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

  const prevReplayRef = useRef(0);
  useEffect(() => {
    if (replaySignal && replaySignal > prevReplayRef.current && filledCount > 0) {
      triggerDelivery();
    }
    prevReplayRef.current = replaySignal ?? 0;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [replaySignal]);

  useEffect(() => {
    return () => { if (deliveryTimerRef.current !== null) window.clearTimeout(deliveryTimerRef.current); };
  }, []);

  const { handlePointerDown, handlePointerMove, handlePointerUp } = useCanvasDrag({
    geometry, stickers, effects, onSelectSticker, onMoveSticker, onChangeEffects,
  });

  useEffect(() => {
    let active = true;
    document.fonts?.ready.then(() => { if (active) setFontsReadyTick((n) => n + 1); }).catch(() => undefined);
    return () => { active = false; };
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
        <div className="min-w-0">
          <h2 className="text-sm font-bold">Photo Dispenser</h2>
          <p className="truncate text-xs" style={{ color: 'var(--hb-muted)' }}>
            {filledCount === 0
              ? 'Complete shots to eject your strip'
              : `${filledCount} of ${geometry.slots.length} frames filled`}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            disabled={isCapturing}
            aria-expanded={isEditStripOpen}
            aria-label="Edit strip stickers, stamp, and cuts"
            onClick={onToggleEditStrip}
            className="relative inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-xs font-semibold disabled:opacity-45"
            style={{
              backgroundColor: isEditStripOpen ? 'var(--hb-accent)' : 'var(--hb-surface-alt)',
              borderColor: isEditStripOpen ? 'var(--hb-accent)' : 'var(--hb-border)',
              color: isEditStripOpen ? 'var(--hb-accent-ink)' : 'var(--hb-ink)',
            }}
          >
            <PenLine className="h-3.5 w-3.5" />
            <span>Edit</span>
            {!isEditStripOpen && hasStripDecor && (
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: 'var(--hb-accent)' }} />
            )}
          </button>
          {[
            { disabled: !canUndo || isCapturing, onClick: onUndo, label: 'Undo last frame change', title: 'Undo', icon: Undo2 },
            { disabled: filledCount === 0 || isCapturing, onClick: onResetSession, label: 'Reset session photos', title: 'Reset', icon: Trash2 },
          ].map(({ disabled, onClick, label, title, icon: Icon }) => (
            <button
              key={title} type="button" disabled={disabled} onClick={onClick} aria-label={label} title={title}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border disabled:opacity-45"
              style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
            >
              <Icon className="h-4 w-4" />
            </button>
          ))}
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
        <div className="flex items-center gap-2">
          <button
            type="button" disabled={isCapturing} onClick={onOpenCamera}
            className={`inline-flex h-11 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 text-xs font-semibold disabled:opacity-45 ${
              filledCount === 0 ? 'flex-1 border-0' : 'border'
            }`}
            style={
              filledCount === 0
                ? { backgroundColor: 'var(--hb-accent)', color: 'var(--hb-accent-ink)' }
                : { backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }
            }
          >
            <Camera className="h-4 w-4" /><span>{filledCount === 0 ? 'Open Camera' : 'Camera'}</span>
          </button>

          {filledCount === 0 ? (
            <button
              type="button" disabled={isCapturing} onClick={() => fileInputRef.current?.click()}
              className="inline-flex h-11 flex-1 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border px-4 text-xs font-semibold disabled:opacity-45"
              style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
            >
              <Upload className="h-4 w-4" /><span>Upload Photos</span>
            </button>
          ) : (
            <button
              type="button" disabled={isCapturing || isExporting} onClick={onDownloadStrip}
              className="inline-flex h-11 flex-1 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 text-sm font-semibold disabled:opacity-45"
              style={{ backgroundColor: 'var(--hb-accent)', color: 'var(--hb-accent-ink)' }}
            >
              <Download className="h-4 w-4" /><span>{isExporting ? 'Rendering 2x PNG...' : 'Download Strip PNG'}</span>
            </button>
          )}
        </div>

        <input
          ref={fileInputRef} type="file" accept="image/*" multiple className="hidden" aria-label="Upload photos to strip slots"
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) {
              onUploadFiles(e.target.files);
              e.target.value = '';
            }
          }}
        />

        {statusNotice && (
          <p role="status" className="text-center text-xs font-medium" style={{ color: 'var(--hb-muted)' }}>
            {statusNotice}
          </p>
        )}
      </div>
    </section>
  );
}

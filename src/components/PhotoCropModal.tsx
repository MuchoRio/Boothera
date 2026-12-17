import { useEffect, useRef, useState } from 'react';
import { FlipHorizontal2, FlipVertical2, RotateCcw, RotateCw, X } from 'lucide-react';
import { useDialogFocusTrap } from '../hooks/useDialogFocusTrap';
import {
  CROP_ASPECT_PRESETS,
  DEFAULT_CROP_STATE,
  drawEditedImageToCanvas,
  renderEditedImageDataUrl,
  resolveTargetCropAspect,
  type CropTransformState,
} from '../engine/imageEditor';

interface PhotoCropModalProps {
  open: boolean;
  title: string;
  imageUrl: string;
  lockedAspect?: number;
  hasMotionClip?: boolean;
  confirmLabel?: string;
  onCancel: () => void;
  onConfirm: (result: { dataUrl: string; aspect: number }) => void;
  onResetOriginal?: () => void;
}

export function PhotoCropModal({
  open,
  title,
  imageUrl,
  lockedAspect,
  hasMotionClip = false,
  confirmLabel = 'Apply Crop',
  onCancel,
  onConfirm,
  onResetOriginal,
}: PhotoCropModalProps) {
  const [state, setState] = useState<CropTransformState>(DEFAULT_CROP_STATE);
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number }>({ w: 4, h: 3 });
  const [isApplying, setIsApplying] = useState(false);
  const [applyError, setApplyError] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const dragRef = useRef<{ startX: number; startY: number; baseOffX: number; baseOffY: number } | null>(null);

  useEffect(() => {
    if (!open) return;
    setState(DEFAULT_CROP_STATE);
    setApplyError(null);
    const img = new Image();
    img.onload = () => { imgRef.current = img; setNaturalSize({ w: img.naturalWidth || 4, h: img.naturalHeight || 3 }); };
    img.src = imageUrl;
    return () => { imgRef.current = null; };
  }, [imageUrl, open]);

  useDialogFocusTrap(dialogRef, open, onCancel);

  useEffect(() => {
    const wrap = canvasWrapRef.current;
    if (!open || !wrap) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.1 : -0.1;
      setState((prev) => ({ ...prev, zoom: Math.min(3, Math.max(1, Number((prev.zoom + delta).toFixed(2)))) }));
    };
    wrap.addEventListener('wheel', onWheel, { passive: false });
    return () => wrap.removeEventListener('wheel', onWheel);
  }, [open]);

  const targetAspect = resolveTargetCropAspect(
    naturalSize.w,
    naturalSize.h,
    state.rotationDeg,
    state.aspectPreset,
    lockedAspect,
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!open || !canvas || !img || img.naturalWidth <= 0) return;
    const dstW = 540;
    const dstH = Math.max(180, Math.round(dstW / targetAspect));
    if (canvas.width !== dstW) canvas.width = dstW;
    if (canvas.height !== dstH) canvas.height = dstH;
    const ctx = canvas.getContext('2d');
    if (ctx) drawEditedImageToCanvas(ctx, img, dstW, dstH, state, lockedAspect);
  }, [lockedAspect, naturalSize, open, state, targetAspect]);

  if (!open) return null;

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    dragRef.current = { startX: e.clientX, startY: e.clientY, baseOffX: state.offsetX, baseOffY: state.offsetY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!drag || rect.width <= 0 || rect.height <= 0) return;
    const sensitivity = Math.max(1.2, 2.2 / Math.max(1, state.zoom - 0.35));
    const dx = ((e.clientX - drag.startX) / rect.width) * sensitivity;
    const dy = ((e.clientY - drag.startY) / rect.height) * sensitivity;
    setState((prev) => ({
      ...prev,
      offsetX: Math.max(-1, Math.min(1, drag.baseOffX + dx)),
      offsetY: Math.max(-1, Math.min(1, drag.baseOffY + dy)),
    }));
  };

  const handleConfirm = async () => {
    if (isApplying) return;
    setIsApplying(true);
    setApplyError(null);
    try {
      const result = await renderEditedImageDataUrl(imageUrl, state, { lockedAspect, maxWidth: 1200 });
      onConfirm(result);
    } catch (err) {
      setApplyError(err instanceof Error ? err.message : 'Could not apply image crop.');
    } finally {
      setIsApplying(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 backdrop-blur-xs sm:p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onCancel(); }}
    >
      <div
        ref={dialogRef}
        className="flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border shadow-2xl"
        style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)' }}
      >
        <div className="flex items-center justify-between border-b px-4 py-3" style={{ borderColor: 'var(--hb-border)' }}>
          <div>
            <h2 className="text-sm font-bold" style={{ color: 'var(--hb-ink)' }}>{title}</h2>
            <p className="text-[11px]" style={{ color: 'var(--hb-muted)' }}>Drag image to reposition · Zoom or transform below</p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close crop modal"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border"
            style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          <div ref={canvasWrapRef} className="flex items-center justify-center rounded-xl border bg-[#161514] p-2.5" style={{ borderColor: 'var(--hb-border)' }}>
            <div className="relative inline-block max-w-full" style={{ width: targetAspect < 1 ? 'min(100%, 250px)' : 'min(100%, 380px)' }}>
              <canvas
                ref={canvasRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={() => { dragRef.current = null; }}
                onPointerCancel={() => { dragRef.current = null; }}
                className="block w-full touch-none cursor-grab rounded active:cursor-grabbing"
                style={{ aspectRatio: String(targetAspect) }}
              />
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded border border-white/35">
                <div className="absolute inset-y-0 left-1/3 w-px bg-white/20" />
                <div className="absolute inset-y-0 left-2/3 w-px bg-white/20" />
                <div className="absolute inset-x-0 top-1/3 h-px bg-white/20" />
                <div className="absolute inset-x-0 top-2/3 h-px bg-white/20" />
              </div>
            </div>
          </div>

          {!lockedAspect && (
            <div className="space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-wide" style={{ color: 'var(--hb-muted)' }}>
                Shape / Orientation
              </p>
              <div className="grid grid-cols-5 gap-1" role="group" aria-label="Crop aspect ratio presets">
                {CROP_ASPECT_PRESETS.map((preset) => {
                  const active = state.aspectPreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setState((prev) => ({ ...prev, aspectPreset: preset.id, offsetX: 0, offsetY: 0 }))}
                      className="flex h-10 flex-col items-center justify-center rounded-lg border px-1 leading-tight transition-colors"
                      style={{
                        backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
                        borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                        color: active ? 'var(--hb-surface)' : 'var(--hb-ink)',
                      }}
                    >
                      <span className="text-[10px] font-bold">{preset.label}</span>
                      <span className="font-mono-tabular text-[9px] opacity-75">{preset.sub}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              aria-pressed={state.flipX}
              onClick={() => setState((prev) => ({ ...prev, flipX: !prev.flipX }))}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 text-xs font-semibold"
              style={{
                backgroundColor: state.flipX ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
                borderColor: state.flipX ? 'var(--hb-ink)' : 'var(--hb-border)',
                color: state.flipX ? 'var(--hb-surface)' : 'var(--hb-ink)',
              }}
            >
              <FlipHorizontal2 className="h-3.5 w-3.5" /><span>Flip H</span>
            </button>
            <button
              type="button"
              aria-pressed={state.flipY}
              onClick={() => setState((prev) => ({ ...prev, flipY: !prev.flipY }))}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 text-xs font-semibold"
              style={{
                backgroundColor: state.flipY ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
                borderColor: state.flipY ? 'var(--hb-ink)' : 'var(--hb-border)',
                color: state.flipY ? 'var(--hb-surface)' : 'var(--hb-ink)',
              }}
            >
              <FlipVertical2 className="h-3.5 w-3.5" /><span>Flip V</span>
            </button>
            <button
              type="button"
              onClick={() => setState((prev) => ({ ...prev, rotationDeg: ((prev.rotationDeg + 90) % 360) as 0 | 90 | 180 | 270 }))}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 text-xs font-semibold"
              style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
            >
              <RotateCw className="h-3.5 w-3.5" /><span>Rotate 90°</span>
            </button>
            <button
              type="button"
              onClick={() => setState(DEFAULT_CROP_STATE)}
              className="ml-auto inline-flex h-9 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border px-2.5 text-xs font-semibold"
              style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-muted)' }}
            >
              <RotateCcw className="h-3.5 w-3.5" /><span>Reset</span>
            </button>
          </div>

          <label className="flex flex-col gap-1 text-xs font-semibold">
            <span style={{ color: 'var(--hb-muted)' }}>Crop Zoom ({state.zoom.toFixed(2).replace(/\.?0+$/, '')}x)</span>
            <input
              type="range"
              min={1}
              max={3}
              step={0.05}
              value={state.zoom}
              onChange={(e) => setState((prev) => ({ ...prev, zoom: Number(e.target.value) }))}
            />
          </label>

          {hasMotionClip && (
            <p className="rounded-lg border px-2.5 py-1.5 text-[11px] font-medium" style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-muted)' }}>
              Cropping converts this Live Motion shot into a still photo.
            </p>
          )}
          {applyError && (
            <p role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-red-500">
              {applyError}
            </p>
          )}
        </div>

        <div className={`flex items-center gap-2 border-t px-4 py-3 ${onResetOriginal ? 'justify-between' : 'justify-end'}`} style={{ borderColor: 'var(--hb-border)' }}>
          {onResetOriginal && (
            <button
              type="button"
              onClick={onResetOriginal}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold"
              style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
            >
              <RotateCcw className="h-3.5 w-3.5" /><span>Restore Original</span>
            </button>
          )}
          <div className="flex items-center gap-2">
            <button type="button" onClick={onCancel} className="inline-flex h-10 shrink-0 items-center rounded-full border px-4 text-xs font-semibold" style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}>
              Cancel
            </button>
            <button type="button" disabled={isApplying} onClick={handleConfirm} className="inline-flex h-10 shrink-0 items-center rounded-full px-5 text-xs font-semibold disabled:opacity-45" style={{ backgroundColor: 'var(--hb-accent)', color: 'var(--hb-accent-ink)' }}>
              {isApplying ? 'Applying...' : confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

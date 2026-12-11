import { ArrowLeftRight, Crop, RotateCcw, Trash2, Upload } from 'lucide-react';
import type { CapturedShot, SplitMode, StripCutGroup, StripSlotRect } from '../types/booth';

interface FrameSlotListProps {
  splitMode: SplitMode;
  cuts: ReadonlyArray<StripCutGroup>;
  slots: ReadonlyArray<StripSlotRect>;
  shots: ReadonlyArray<CapturedShot | null>;
  isCameraReady: boolean;
  isCapturing: boolean;
  activeSlotIndex: number | null;
  onRetakeSlot: (slotIndex: number) => void;
  onTriggerSlotReplace: (slotIndex: number) => void;
  onCropSlot?: (slotIndex: number) => void;
  onClearSlot: (slotIndex: number) => void;
  onSwapCut: (cutIndex: number) => void;
}

export function FrameSlotList({
  splitMode,
  cuts,
  slots,
  shots,
  isCameraReady,
  isCapturing,
  activeSlotIndex,
  onRetakeSlot,
  onTriggerSlotReplace,
  onCropSlot,
  onClearSlot,
  onSwapCut,
}: FrameSlotListProps) {
  const renderMiniActions = (slot: StripSlotRect, shot: CapturedShot | null) => (
    <div className="flex items-center gap-1">
      <button
        type="button"
        disabled={!isCameraReady || isCapturing}
        onClick={() => onRetakeSlot(slot.index)}
        aria-label={`Retake frame ${slot.label} with camera`}
        title="Retake with camera"
        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border disabled:opacity-40"
        style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
      >
        <RotateCcw className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        disabled={isCapturing}
        onClick={() => onTriggerSlotReplace(slot.index)}
        aria-label={`Upload image for frame ${slot.label}`}
        title="Upload image"
        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border disabled:opacity-40"
        style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
      >
        <Upload className="h-3.5 w-3.5" />
      </button>
      {shot && onCropSlot && (
        <button
          type="button"
          disabled={isCapturing}
          onClick={() => onCropSlot(slot.index)}
          aria-label={`Crop frame ${slot.label}`}
          title="Crop frame"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border disabled:opacity-40"
          style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
        >
          <Crop className="h-3.5 w-3.5" />
        </button>
      )}
      {shot && (
        <button
          type="button"
          disabled={isCapturing}
          onClick={() => onClearSlot(slot.index)}
          aria-label={`Clear frame ${slot.label}`}
          title="Clear frame"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border disabled:opacity-40"
          style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );

  if (splitMode === 'full') {
    return (
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
        {slots.map((slot) => {
          const shot = shots[slot.index] ?? null;
          const active = activeSlotIndex === slot.index;
          return (
            <div
              key={slot.index}
              className="flex items-center justify-between gap-1 rounded-lg border px-2 py-1"
              style={{
                backgroundColor: active ? 'var(--hb-status-bg)' : 'var(--hb-surface-alt)',
                borderColor: active ? 'var(--hb-accent)' : 'var(--hb-border)',
              }}
            >
              <span className="font-mono-tabular text-xs font-semibold">{slot.label}</span>
              {renderMiniActions(slot, shot)}
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {cuts.map((cut) => {
        const leftSlot = slots[cut.slotIndices[0] ?? -1];
        const rightSlot = slots[cut.slotIndices[1] ?? -1];
        if (!leftSlot || !rightSlot) return null;

        const leftShot = shots[leftSlot.index] ?? null;
        const rightShot = shots[rightSlot.index] ?? null;
        const cutNum = String(cut.cutIndex + 1).padStart(2, '0');
        const hasAnyShot = Boolean(leftShot || rightShot);

        return (
          <div
            key={cut.cutIndex}
            className="space-y-1.5 rounded-xl border p-2"
            style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-tabular text-[11px] font-semibold" style={{ color: 'var(--hb-muted)' }}>
                Cut {cutNum}
              </span>
              <button
                type="button"
                disabled={!hasAnyShot || isCapturing}
                onClick={() => onSwapCut(cut.cutIndex)}
                aria-label={`Swap Cut ${cutNum} left and right`}
                className="inline-flex h-7 shrink-0 items-center gap-1 whitespace-nowrap rounded-md border px-2 text-[11px] font-semibold disabled:opacity-40"
                style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
              >
                <ArrowLeftRight className="h-3 w-3" />
                <span>Swap L/R</span>
              </button>
            </div>

            {[leftSlot, rightSlot].map((slot) => {
              const shot = shots[slot.index] ?? null;
              const active = activeSlotIndex === slot.index;
              return (
                <div
                  key={slot.index}
                  className="flex items-center justify-between gap-1 rounded-lg border px-2 py-1"
                  style={{
                    backgroundColor: active ? 'var(--hb-status-bg)' : 'var(--hb-surface)',
                    borderColor: active ? 'var(--hb-accent)' : 'var(--hb-border)',
                  }}
                >
                  <span className="font-mono-tabular text-xs font-semibold">{slot.label}</span>
                  {renderMiniActions(slot, shot)}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

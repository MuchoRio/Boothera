import { Camera, Crop, RotateCcw } from 'lucide-react';
import type { CapturedShot } from '../types/booth';

interface PoseRetakeBarProps {
  userShots: ReadonlyArray<CapturedShot | null>;
  userSlotCount: number;
  isCapturing: boolean;
  onRetakeSlot: (idx: number) => void;
  onCropSlot: (idx: number) => void;
  onRetakeAll: () => void;
}

export function PoseRetakeBar({
  userShots,
  userSlotCount,
  isCapturing,
  onRetakeSlot,
  onCropSlot,
  onRetakeAll,
}: PoseRetakeBarProps) {
  const hasShot0 = Boolean(userShots[0]);

  return (
    <div
      className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2"
      style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
    >
      <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--hb-muted)' }}>
        <RotateCcw className="h-3.5 w-3.5" />
        <span>Retake / Crop</span>
      </span>

      {userSlotCount === 1 ? (
        <div className="flex items-center gap-1.5">
          {hasShot0 && (
            <button
              type="button"
              disabled={isCapturing}
              onClick={() => onCropSlot(0)}
              aria-label="Crop captured photo"
              className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-xs font-semibold transition-colors disabled:opacity-45"
              style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
            >
              <Crop className="h-3.5 w-3.5" />
              <span>Crop</span>
            </button>
          )}
          <button
            type="button"
            disabled={isCapturing}
            onClick={() => onRetakeSlot(0)}
            aria-label="Retake captured photo"
            className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-xs font-semibold transition-colors disabled:opacity-45"
            style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
          >
            <Camera className="h-3.5 w-3.5" />
            <span>Retake Photo</span>
          </button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Retake or crop pose pairs">
          {Array.from({ length: userSlotCount }, (_, idx) => {
            const shot = userShots[idx] ?? null;
            return (
              <div key={idx} className="inline-flex items-center gap-0.5">
                <button
                  type="button"
                  disabled={isCapturing}
                  onClick={() => onRetakeSlot(idx)}
                  aria-label={shot ? `Retake Pair 0${idx + 1}` : `Shoot Pair 0${idx + 1}`}
                  className="font-mono-tabular inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2 text-xs font-semibold transition-colors disabled:opacity-45"
                  style={{
                    backgroundColor: 'var(--hb-surface)',
                    borderColor: 'var(--hb-border)',
                    borderStyle: shot ? 'solid' : 'dashed',
                    color: 'var(--hb-ink)',
                  }}
                >
                  {shot && (
                    <img
                      src={shot.dataUrl}
                      alt=""
                      className="h-5 w-5 shrink-0 rounded-[3px] object-cover"
                    />
                  )}
                  <span>{shot ? `Pair 0${idx + 1}` : `Shoot 0${idx + 1}`}</span>
                </button>
                {shot && (
                  <button
                    type="button"
                    disabled={isCapturing}
                    onClick={() => onCropSlot(idx)}
                    aria-label={`Crop Pair 0${idx + 1}`}
                    title={`Crop & adjust Pair 0${idx + 1}`}
                    className="inline-flex h-9 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors disabled:opacity-45"
                    style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
                  >
                    <Crop className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            );
          })}
          <button
            type="button"
            disabled={isCapturing}
            onClick={onRetakeAll}
            aria-label="Retake all pairs"
            className="inline-flex h-9 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border px-2.5 text-xs font-semibold transition-colors disabled:opacity-45"
            style={{ backgroundColor: 'var(--hb-ink)', borderColor: 'var(--hb-ink)', color: 'var(--hb-surface)' }}
          >
            <RotateCcw className="h-3 w-3" />
            <span>All</span>
          </button>
        </div>
      )}
    </div>
  );
}

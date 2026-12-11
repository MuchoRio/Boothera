import { ArrowLeft, Camera, Square, Timer } from 'lucide-react';
import { TIMER_OPTIONS } from '../config/presets';
import type { TimerSeconds } from '../types/booth';

interface ViewfinderFooterProps {
  timerSeconds: TimerSeconds;
  onChangeTimer: (seconds: TimerSeconds) => void;
  isCapturing: boolean;
  isCameraReady: boolean;
  shutterLabel: string;
  onCloseCamera: () => void;
  onStartCapture: () => void;
  onCancelCapture: () => void;
}

export function ViewfinderFooter({
  timerSeconds,
  onChangeTimer,
  isCapturing,
  isCameraReady,
  shutterLabel,
  onCloseCamera,
  onStartCapture,
  onCancelCapture,
}: ViewfinderFooterProps) {
  const cycleTimer = () => {
    const idx = TIMER_OPTIONS.indexOf(timerSeconds);
    const next = TIMER_OPTIONS[(idx + 1) % TIMER_OPTIONS.length] ?? TIMER_OPTIONS[0]!;
    onChangeTimer(next);
  };

  return (
    <div className="mt-3 flex items-center gap-2">
      <button
        type="button"
        disabled={isCapturing}
        onClick={cycleTimer}
        aria-label={
          timerSeconds === 0
            ? 'Instant shutter (0s), tap to change'
            : `Countdown timer ${timerSeconds} seconds, tap to change`
        }
        className="font-mono-tabular inline-flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-xs font-semibold disabled:opacity-60"
        style={{
          backgroundColor: 'var(--hb-surface-alt)',
          borderColor: 'var(--hb-border)',
          color: 'var(--hb-ink)',
        }}
      >
        <Timer className="h-4 w-4" />
        <span>{timerSeconds}s</span>
      </button>

      {isCapturing ? (
        <button
          type="button"
          onClick={onCancelCapture}
          className="inline-flex h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full border px-4 text-xs font-semibold"
          style={{
            backgroundColor: 'var(--hb-ink)',
            borderColor: 'var(--hb-border)',
            color: 'var(--hb-surface)',
          }}
        >
          <Square className="h-4 w-4" />
          <span>Cancel</span>
        </button>
      ) : (
        <button
          type="button"
          disabled={!isCameraReady}
          onClick={onStartCapture}
          className="inline-flex h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 text-xs font-semibold disabled:opacity-45"
          style={{
            backgroundColor: 'var(--hb-accent)',
            color: 'var(--hb-accent-ink)',
          }}
        >
          <Camera className="h-4 w-4" />
          <span>{shutterLabel}</span>
        </button>
      )}

      <button
        type="button"
        disabled={isCapturing}
        onClick={onCloseCamera}
        className="inline-flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-xs font-semibold disabled:opacity-60"
        style={{
          backgroundColor: 'var(--hb-surface-alt)',
          borderColor: 'var(--hb-border)',
          color: 'var(--hb-ink)',
        }}
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Strip</span>
      </button>
    </div>
  );
}

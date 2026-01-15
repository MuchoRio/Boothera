import { Camera, Square, Timer, Upload } from 'lucide-react';
import { TIMER_OPTIONS } from '../config/presets';
import type { TimerSeconds } from '../types/booth';

interface ViewfinderFooterProps {
  timerSeconds: TimerSeconds;
  onChangeTimer: (seconds: TimerSeconds) => void;
  isCapturing: boolean;
  isCameraReady: boolean;
  shutterLabel: string;
  onTriggerUpload: () => void;
  onStartCapture: () => void;
  onCancelCapture: () => void;
}

export function ViewfinderFooter({
  timerSeconds,
  onChangeTimer,
  isCapturing,
  isCameraReady,
  shutterLabel,
  onTriggerUpload,
  onStartCapture,
  onCancelCapture,
}: ViewfinderFooterProps) {
  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-1.5" role="group" aria-label="Countdown timer">
        <span
          className="inline-flex h-11 shrink-0 items-center gap-1 whitespace-nowrap pr-1 text-xs font-medium"
          style={{ color: 'var(--hb-muted)' }}
        >
          <Timer className="h-4 w-4" />
          <span>Timer</span>
        </span>
        {TIMER_OPTIONS.map((sec) => {
          const active = timerSeconds === sec;
          return (
            <button
              key={sec}
              type="button"
              disabled={isCapturing}
              onClick={() => onChangeTimer(sec)}
              aria-pressed={active}
              className="font-mono-tabular h-11 min-w-[44px] shrink-0 whitespace-nowrap rounded-lg border px-3 text-xs font-semibold disabled:opacity-60"
              style={{
                backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
                borderColor: 'var(--hb-border)',
                color: active ? 'var(--hb-surface)' : 'var(--hb-ink)',
              }}
            >
              {sec}s
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={isCapturing}
          onClick={onTriggerUpload}
          className="inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border px-3.5 text-xs font-semibold disabled:opacity-60"
          style={{
            backgroundColor: 'var(--hb-surface-alt)',
            borderColor: 'var(--hb-border)',
            color: 'var(--hb-ink)',
          }}
        >
          <Upload className="h-4 w-4" />
          <span>Import</span>
        </button>

        {isCapturing ? (
          <button
            type="button"
            onClick={onCancelCapture}
            className="inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border px-4 text-xs font-semibold"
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
            className="inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-5 text-xs font-semibold disabled:opacity-45"
            style={{
              backgroundColor: 'var(--hb-accent)',
              color: 'var(--hb-accent-ink)',
            }}
          >
            <Camera className="h-4 w-4" />
            <span>{shutterLabel}</span>
          </button>
        )}
      </div>
    </div>
  );
}

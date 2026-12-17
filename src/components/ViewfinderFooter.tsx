import { ArrowLeft, Camera, Clapperboard, Square, Timer } from 'lucide-react';
import { MOTION_DURATION_OPTIONS } from '../engine/motionCapture';
import { TIMER_OPTIONS } from '../config/presets';
import type { MotionClipDuration, TimerSeconds } from '../types/booth';

interface ViewfinderFooterProps {
  timerSeconds: TimerSeconds;
  onChangeTimer: (seconds: TimerSeconds) => void;
  motionDuration?: MotionClipDuration;
  onChangeMotionDuration?: (sec: MotionClipDuration) => void;
  isRecordingMotion?: boolean;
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
  motionDuration = 0,
  onChangeMotionDuration,
  isRecordingMotion = false,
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

  const cycleMotion = () => {
    if (!onChangeMotionDuration) return;
    const idx = MOTION_DURATION_OPTIONS.indexOf(motionDuration);
    const next = MOTION_DURATION_OPTIONS[(idx + 1) % MOTION_DURATION_OPTIONS.length] ?? MOTION_DURATION_OPTIONS[0]!;
    onChangeMotionDuration(next);
  };

  return (
    <div className="mt-3 flex flex-wrap items-center gap-1.5 sm:gap-2">
      <button
        type="button"
        disabled={isCapturing}
        onClick={onCloseCamera}
        className="inline-flex h-11 shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-3 text-xs font-semibold disabled:opacity-60"
        style={{
          backgroundColor: 'var(--hb-surface-alt)',
          borderColor: 'var(--hb-border)',
          color: 'var(--hb-ink)',
        }}
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back</span>
      </button>

      {onChangeMotionDuration && (
        <button
          type="button"
          disabled={isCapturing}
          onClick={cycleMotion}
          aria-pressed={motionDuration > 0}
          aria-label={`Live motion clip ${motionDuration === 0 ? 'off' : `${motionDuration}s`}, tap to change`}
          title={motionDuration === 0 ? 'Live Motion Off' : `Record ${motionDuration}s motion clip before shutter`}
          className="font-mono-tabular inline-flex h-11 shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-2.5 text-xs font-semibold disabled:opacity-60"
          style={{
            backgroundColor: motionDuration > 0 ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
            borderColor: motionDuration > 0 ? 'var(--hb-ink)' : 'var(--hb-border)',
            color: motionDuration > 0 ? 'var(--hb-surface)' : 'var(--hb-muted)',
          }}
        >
          <Clapperboard className="h-3.5 w-3.5" />
          <span>{motionDuration === 0 ? 'Still' : `${motionDuration}s`}</span>
        </button>
      )}

      {isCapturing ? (
        <button
          type="button"
          onClick={onCancelCapture}
          className="inline-flex h-11 min-w-[112px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full border px-3 text-xs font-semibold"
          style={{
            backgroundColor: isRecordingMotion ? 'var(--hb-accent)' : 'var(--hb-ink)',
            borderColor: 'var(--hb-border)',
            color: isRecordingMotion ? 'var(--hb-accent-ink)' : 'var(--hb-surface)',
          }}
        >
          <Square className="h-3.5 w-3.5" />
          <span>{isRecordingMotion ? `REC ${motionDuration}s · Stop` : 'Cancel'}</span>
        </button>
      ) : (
        <button
          type="button"
          disabled={!isCameraReady}
          onClick={onStartCapture}
          className="inline-flex h-11 min-w-[112px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3 text-xs font-semibold disabled:opacity-45"
          style={{
            backgroundColor: 'var(--hb-accent)',
            color: 'var(--hb-accent-ink)',
          }}
        >
          <Camera className="h-4 w-4 shrink-0" />
          <span className="truncate">{shutterLabel}</span>
        </button>
      )}

      <button
        type="button"
        disabled={isCapturing}
        onClick={cycleTimer}
        aria-label={
          timerSeconds === 0
            ? 'Instant shutter (0s), tap to change'
            : `Countdown timer ${timerSeconds} seconds, tap to change`
        }
        title="Tap to change countdown timer (0s / 3s / 5s / 10s)"
        className="font-mono-tabular inline-flex h-11 shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-3 text-xs font-semibold disabled:opacity-60"
        style={{
          backgroundColor: 'var(--hb-surface-alt)',
          borderColor: 'var(--hb-border)',
          color: 'var(--hb-ink)',
        }}
      >
        <Timer className="h-3.5 w-3.5" />
        <span>{timerSeconds}s</span>
      </button>
    </div>
  );
}

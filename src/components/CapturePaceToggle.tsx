import type { CaptureMode, TimerSeconds } from '../types/booth';

interface CapturePaceToggleProps {
  captureMode: CaptureMode;
  timerSeconds: TimerSeconds;
  isCapturing: boolean;
  onChangeCaptureMode: (mode: CaptureMode) => void;
}

const PACE_OPTIONS: ReadonlyArray<{ id: CaptureMode; label: string }> = [
  { id: 'auto', label: 'Auto' },
  { id: 'single', label: '1-by-1' },
];

export function CapturePaceToggle({
  captureMode,
  timerSeconds,
  isCapturing,
  onChangeCaptureMode,
}: CapturePaceToggleProps) {
  if (timerSeconds === 0) {
    return (
      <span
        role="status"
        aria-label="Instant 0s timer captures 1-by-1 per tap"
        title="Instant 0s timer captures one frame per tap. Switch timer to 3s/5s/10s for Auto burst."
        className="font-mono-tabular inline-flex h-8 shrink-0 items-center rounded-lg border px-2.5 text-xs font-semibold"
        style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
      >
        1-by-1 · Tap per shot
      </span>
    );
  }

  return (
    <div
      role="group"
      aria-label="Capture pace mode"
      className="inline-flex h-8 items-center rounded-lg border p-0.5"
      style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)' }}
    >
      {PACE_OPTIONS.map((pace) => {
        const active = captureMode === pace.id;
        return (
          <button
            key={pace.id}
            type="button"
            disabled={isCapturing}
            aria-pressed={active}
            onClick={() => onChangeCaptureMode(pace.id)}
            className="h-7 shrink-0 whitespace-nowrap rounded-md px-2.5 text-xs font-semibold transition-colors disabled:opacity-45"
            style={{
              backgroundColor: active ? 'var(--hb-ink)' : 'transparent',
              color: active ? 'var(--hb-surface)' : 'var(--hb-muted)',
            }}
          >
            {pace.label}
          </button>
        );
      })}
    </div>
  );
}

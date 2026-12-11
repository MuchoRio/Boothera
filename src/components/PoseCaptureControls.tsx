import { TIMER_OPTIONS } from '../config/presets';
import type { TimerSeconds } from '../types/booth';
import type { SampleCaptureMode, SamplePairCount } from '../types/sampleMatch';

interface PoseCaptureControlsProps {
  pairCount: SamplePairCount;
  captureMode: SampleCaptureMode;
  timerSeconds: TimerSeconds;
  onChangeCaptureMode: (mode: SampleCaptureMode) => void;
  onChangeTimer: (sec: TimerSeconds) => void;
}

const PACE_OPTIONS: ReadonlyArray<{ id: SampleCaptureMode; title: string; sub: string }> = [
  { id: 'auto', title: 'Auto Timer', sub: 'Continuous sequence' },
  { id: 'single', title: '1-by-1 Take', sub: 'One shot per press' },
];

export function PoseCaptureControls({
  pairCount,
  captureMode,
  timerSeconds,
  onChangeCaptureMode,
  onChangeTimer,
}: PoseCaptureControlsProps) {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--hb-muted)' }}>
          Timer
        </p>
        <div className="grid grid-cols-4 gap-1.5" role="group" aria-label="Countdown timer seconds">
          {TIMER_OPTIONS.map((sec) => {
            const active = timerSeconds === sec;
            return (
              <button
                key={sec}
                type="button"
                aria-pressed={active}
                aria-label={sec === 0 ? 'Instant shutter (0 seconds)' : `${sec} seconds timer`}
                onClick={() => onChangeTimer(sec)}
                className="font-mono-tabular h-9 shrink-0 whitespace-nowrap rounded-lg border text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
                  borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                  color: active ? 'var(--hb-surface)' : 'var(--hb-ink)',
                }}
              >
                {sec}s
              </button>
            );
          })}
        </div>
      </div>

      {pairCount > 1 && (
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--hb-muted)' }}>
            Take Pace
          </p>
          <div className="grid grid-cols-2 gap-2" role="group" aria-label="Multi-take capture pace">
            {PACE_OPTIONS.map((opt) => {
              const active = captureMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangeCaptureMode(opt.id)}
                  className="rounded-xl border px-3 py-2 text-left transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
                    borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                    color: active ? 'var(--hb-surface)' : 'var(--hb-ink)',
                  }}
                >
                  <div className="text-xs font-bold">{opt.title}</div>
                  <div className="text-[11px] opacity-80">{opt.sub}</div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

import type { ReactNode } from 'react';
import { BORDERLESS_FRAME_STYLE } from '../config/effectTargets';
import { LAYOUT_PRESETS, TIMER_OPTIONS } from '../config/presets';
import type { LayoutId, SplitMode, StripFrameStyle, StudioShootMode, TimerSeconds } from '../types/booth';
import { StudioModeSwitcher } from './StudioModeSwitcher';

interface ClassicLayoutTabPanelProps {
  splitMode: SplitMode;
  layoutId: LayoutId;
  timerSeconds: TimerSeconds;
  currentFrameStyle: StripFrameStyle;
  framedControls: ReactNode;
  onSelectStudioMode?: (mode: StudioShootMode) => void;
  onSelectLayout: (id: LayoutId) => void;
  onChangeTimer: (sec: TimerSeconds) => void;
  onChangeFrameStyle: (style: StripFrameStyle) => void;
}

export function ClassicLayoutTabPanel({
  splitMode,
  layoutId,
  timerSeconds,
  currentFrameStyle,
  framedControls,
  onSelectStudioMode,
  onSelectLayout,
  onChangeTimer,
  onChangeFrameStyle,
}: ClassicLayoutTabPanelProps) {
  return (
    <div className="space-y-4">
      <StudioModeSwitcher
        activeMode={splitMode === 'half' ? 'split-lr' : 'free-strip'}
        onSelectMode={onSelectStudioMode}
      />

      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--hb-muted)' }}>
          Strip Layout
        </p>
        <div className="grid grid-cols-3 gap-2">
          {LAYOUT_PRESETS.map((preset) => {
            const active = preset.id === layoutId;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectLayout(preset.id)}
                className="flex min-h-[72px] flex-col items-center justify-center gap-1.5 rounded-xl border px-2 py-2 text-center transition-colors"
                style={{
                  backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
                  borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                  color: active ? 'var(--hb-surface)' : 'var(--hb-ink)',
                }}
              >
                <div
                  aria-hidden="true"
                  className="grid gap-0.5"
                  style={{ gridTemplateColumns: `repeat(${preset.columns}, minmax(0, 1fr))` }}
                >
                  {Array.from({ length: preset.slotCount }, (_, idx) => (
                    <span
                      key={idx}
                      className="flex h-2.5 w-4 overflow-hidden rounded-[2px] border"
                      style={{ borderColor: active ? 'var(--hb-surface)' : 'var(--hb-muted)' }}
                    >
                      {splitMode === 'half' && (
                        <span
                          className="h-full w-1/2 border-r"
                          style={{ borderColor: active ? 'var(--hb-surface)' : 'var(--hb-muted)' }}
                        />
                      )}
                    </span>
                  ))}
                </div>
                <span className="shrink-0 whitespace-nowrap text-xs font-semibold">{preset.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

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

      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--hb-muted)' }}>
          Frame Output
        </p>
        <div className="grid grid-cols-2 gap-2">
          {([
            { id: BORDERLESS_FRAME_STYLE, label: 'Borderless' },
            { id: 'framed' as const, label: 'Framed Strip' },
          ]).map((opt) => {
            const active = currentFrameStyle === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => onChangeFrameStyle(opt.id)}
                className="h-10 shrink-0 whitespace-nowrap rounded-xl border px-2.5 text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
                  borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                  color: active ? 'var(--hb-surface)' : 'var(--hb-ink)',
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
        {framedControls}
      </div>
    </div>
  );
}

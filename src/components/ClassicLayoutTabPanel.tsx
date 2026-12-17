import type { ReactNode } from 'react';
import { BORDERLESS_FRAME_STYLE } from '../config/effectTargets';
import { LAYOUT_PRESETS } from '../config/presets';
import type {
  LayoutId,
  SplitMode,
  StripFrameStyle,
  StripPanelRatioPreset,
  StudioShootMode,
} from '../types/booth';
import { StudioModeSwitcher } from './StudioModeSwitcher';

const CLASSIC_PANEL_RATIO_OPTIONS: ReadonlyArray<{ id: StripPanelRatioPreset; label: string }> = [
  { id: 'auto', label: 'Auto' },
  { id: '4:3', label: '4:3' },
  { id: '1:1', label: '1:1' },
  { id: '3:4', label: '3:4' },
  { id: '16:9', label: '16:9' },
];

interface ClassicLayoutTabPanelProps {
  splitMode: SplitMode;
  layoutId: LayoutId;
  panelRatio: StripPanelRatioPreset;
  hasCollageSlots: boolean;
  currentFrameStyle: StripFrameStyle;
  framedControls: ReactNode;
  onSelectStudioMode?: (mode: StudioShootMode) => void;
  onSelectLayout: (id: LayoutId) => void;
  onChangePanelRatio: (ratio: StripPanelRatioPreset) => void;
  onChangeFrameStyle: (style: StripFrameStyle) => void;
}

export function ClassicLayoutTabPanel({
  splitMode,
  layoutId,
  panelRatio,
  hasCollageSlots,
  currentFrameStyle,
  framedControls,
  onSelectStudioMode,
  onSelectLayout,
  onChangePanelRatio,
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
          Panel Ratio
        </p>
        {hasCollageSlots ? (
          <p
            className="rounded-xl border px-3 py-2 text-xs"
            style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-muted)' }}
          >
            Collage template controls custom slot shapes.
          </p>
        ) : (
          <div
            className="grid grid-cols-5 gap-1 rounded-xl border p-1"
            style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
          >
            {CLASSIC_PANEL_RATIO_OPTIONS.map((opt) => {
              const active = panelRatio === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangePanelRatio(opt.id)}
                  className="font-mono-tabular h-9 shrink-0 whitespace-nowrap rounded-lg px-1 text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--hb-ink)' : 'transparent',
                    color: active ? 'var(--hb-surface)' : 'var(--hb-muted)',
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        )}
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

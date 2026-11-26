import { Maximize2, RotateCcw } from 'lucide-react';
import {
  MAX_PRINT_NOTE_LENGTH,
  PRINT_WINDOW_ALIGNS,
  PRINT_WINDOW_FONTS,
  PRINT_WINDOW_NOTE_PRESETS,
  PRINT_WINDOW_OUTPUT_MODES,
  PRINT_WINDOW_TONES,
} from '../config/printWindowConfig';
import type { LayoutId, PrintWindowConfig, SplitMode } from '../types/booth';
import { EffectTargetControls } from './EffectTargetControls';

interface PrintWindowControlsProps {
  config: PrintWindowConfig;
  onChange: (next: PrintWindowConfig) => void;
  layoutId: LayoutId;
  slotCount: number;
  splitMode: SplitMode;
  onUseWideSingle: () => void;
}

export function PrintWindowControls({
  config,
  onChange,
  layoutId,
  slotCount,
  splitMode,
  onUseWideSingle,
}: PrintWindowControlsProps) {
  const showWideHint = layoutId !== '1cut' || splitMode !== 'full';
  const hasCustomOffset =
    Math.abs(config.offsetX) > 0.005 ||
    Math.abs(config.offsetY) > 0.005 ||
    Math.abs(config.noteOffsetX) > 0.005 ||
    Math.abs(config.noteOffsetY) > 0.005;

  return (
    <div
      className="space-y-2.5 rounded-xl border p-3"
      style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-xs font-bold" style={{ color: 'var(--hb-ink)' }}>
            Print Window (Cutout)
          </p>
          <p className="text-[11px]" style={{ color: 'var(--hb-muted)' }}>
            Vintage print inset inside full frame with lyric notes
          </p>
        </div>

        <button
          type="button"
          aria-pressed={config.enabled}
          onClick={() => onChange({ ...config, enabled: !config.enabled })}
          className="font-mono-tabular h-9 shrink-0 whitespace-nowrap rounded-lg border px-3 text-xs font-semibold transition-colors"
          style={{
            backgroundColor: config.enabled ? 'var(--hb-ink)' : 'var(--hb-surface)',
            borderColor: config.enabled ? 'var(--hb-ink)' : 'var(--hb-border)',
            color: config.enabled ? 'var(--hb-surface)' : 'var(--hb-ink)',
          }}
        >
          {config.enabled ? 'ON' : 'OFF'}
        </button>
      </div>

      {config.enabled && (
        <div className="space-y-2.5 pt-1">
          <div className="grid grid-cols-2 gap-1.5 rounded-lg border p-1" style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)' }}>
            {PRINT_WINDOW_OUTPUT_MODES.map((mode) => {
              const active = config.outputMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange({ ...config, outputMode: mode.id })}
                  className="h-8 shrink-0 whitespace-nowrap rounded-md px-2 text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--hb-ink)' : 'transparent',
                    color: active ? 'var(--hb-surface)' : 'var(--hb-muted)',
                  }}
                >
                  {mode.label}
                </button>
              );
            })}
          </div>

          {showWideHint && (
            <button
              type="button"
              onClick={onUseWideSingle}
              className="inline-flex h-9 w-full shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--hb-surface)',
                borderColor: 'var(--hb-border)',
                color: 'var(--hb-accent)',
              }}
            >
              <Maximize2 className="h-3.5 w-3.5" />
              <span>Use 1-Cut Wide (16:9)</span>
            </button>
          )}

          <div className="grid grid-cols-3 gap-1.5">
            {PRINT_WINDOW_TONES.map((tone) => {
              const active = config.tone === tone.id;
              return (
                <button
                  key={tone.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange({ ...config, tone: tone.id })}
                  className="h-9 shrink-0 whitespace-nowrap rounded-lg border px-2 text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface)',
                    borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                    color: active ? 'var(--hb-surface)' : 'var(--hb-ink)',
                  }}
                >
                  {tone.label}
                </button>
              );
            })}
          </div>

          {splitMode === 'full' ? (
            <div className="grid grid-cols-3 gap-1.5">
              {PRINT_WINDOW_ALIGNS.map((pos) => {
                const active = config.align === pos.id;
                return (
                  <button
                    key={pos.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChange({ ...config, align: pos.id })}
                    className="h-9 shrink-0 whitespace-nowrap rounded-lg border px-2 text-xs font-semibold transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface)',
                      borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                      color: active ? 'var(--hb-surface)' : 'var(--hb-ink)',
                    }}
                  >
                    {pos.label}
                  </button>
                );
              })}
            </div>
          ) : (
            <div
              className="rounded-lg border px-2.5 py-2 text-[11px] font-medium"
              style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-muted)' }}
            >
              Dual-Half Native: centered cleanly per L and R half
            </div>
          )}

          <label className="flex items-center justify-between gap-3 text-xs font-medium">
            <span className="shrink-0 whitespace-nowrap" style={{ color: 'var(--hb-muted)' }}>
              Box Width ({Math.round(config.widthPct * 100)}%)
            </span>
            <input
              type="range"
              aria-label="Print window width percentage"
              min={28}
              max={56}
              value={Math.round(config.widthPct * 100)}
              onChange={(e) => onChange({ ...config, widthPct: Number(e.target.value) / 100 })}
              className="w-36 sm:w-44"
            />
          </label>

          <label className="flex items-center justify-between gap-3 text-xs font-medium">
            <span className="shrink-0 whitespace-nowrap" style={{ color: 'var(--hb-muted)' }}>
              Vertical Offset ({config.offsetY >= 0 ? `+${Math.round(config.offsetY * 100)}` : Math.round(config.offsetY * 100)}%)
            </span>
            <input
              type="range"
              aria-label="Print window vertical offset percentage"
              min={-18}
              max={18}
              value={Math.round(config.offsetY * 100)}
              onChange={(e) => onChange({ ...config, offsetY: Number(e.target.value) / 100 })}
              className="w-36 sm:w-44"
            />
          </label>

          {hasCustomOffset && (
            <button
              type="button"
              onClick={() => onChange({ ...config, offsetX: 0, offsetY: 0, noteOffsetX: 0, noteOffsetY: 0 })}
              className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border px-2.5 text-[11px] font-semibold"
              style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset Pos</span>
            </button>
          )}

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="hb-print-note-input" className="text-xs font-semibold">
                Handwritten Note
              </label>
              <button
                type="button"
                aria-pressed={config.staggeredNote}
                onClick={() => onChange({ ...config, staggeredNote: !config.staggeredNote })}
                className="font-mono-tabular h-7 shrink-0 whitespace-nowrap rounded-md border px-2 text-[11px] font-semibold"
                style={{
                  backgroundColor: config.staggeredNote ? 'var(--hb-ink)' : 'var(--hb-surface)',
                  borderColor: 'var(--hb-border)',
                  color: config.staggeredNote ? 'var(--hb-surface)' : 'var(--hb-muted)',
                }}
              >
                Staggered: {config.staggeredNote ? 'ON' : 'OFF'}
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1">
              {PRINT_WINDOW_FONTS.map((font) => {
                const active = config.noteFont === font.id;
                return (
                  <button
                    key={font.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChange({ ...config, noteFont: font.id })}
                    className="h-8 shrink-0 whitespace-nowrap rounded-md border px-2 text-xs font-semibold"
                    style={{
                      backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface)',
                      borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                      color: active ? 'var(--hb-surface)' : 'var(--hb-ink)',
                    }}
                  >
                    {font.label}
                  </button>
                );
              })}
            </div>

            <textarea
              id="hb-print-note-input"
              rows={3}
              maxLength={MAX_PRINT_NOTE_LENGTH}
              value={config.noteText}
              onChange={(e) => onChange({ ...config, noteText: e.target.value })}
              placeholder={'but you still\ncatch\nmy\neye'}
              className="w-full rounded-lg border px-2.5 py-2 text-xs font-medium leading-snug"
              style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
            />

            <div className="flex flex-wrap gap-1.5">
              {PRINT_WINDOW_NOTE_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => onChange({ ...config, noteText: preset })}
                  className="h-7 shrink-0 whitespace-nowrap rounded-md border px-2 text-[11px] font-medium"
                  style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-muted)' }}
                >
                  {preset.replace(/\n+/g, ' ')}
                </button>
              ))}
              {config.noteText && (
                <button
                  type="button"
                  onClick={() => onChange({ ...config, noteText: '' })}
                  className="h-7 shrink-0 whitespace-nowrap rounded-md border px-2 text-[11px] font-medium"
                  style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-accent)' }}
                >
                  Clear
                </button>
              )}
            </div>
            <p className="text-[11px]" style={{ color: 'var(--hb-muted)' }}>
              Drag the inset box or handwritten note directly on the strip preview to adjust placement.
            </p>
          </div>

          <EffectTargetControls
            splitMode={splitMode}
            slotCount={slotCount}
            targetSide={config.targetSide}
            targetCuts={config.targetCuts}
            onChangeSide={(targetSide) => onChange({ ...config, targetSide })}
            onChangeCuts={(targetCuts) => onChange({ ...config, targetCuts })}
          />
        </div>
      )}
    </div>
  );
}

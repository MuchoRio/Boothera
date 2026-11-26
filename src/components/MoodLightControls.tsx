import { MOOD_LIGHT_PRESETS, MOOD_LIGHT_SPOTS } from '../engine/moodLightRenderer';
import type { MoodLightConfig, SplitMode } from '../types/booth';
import { EffectTargetControls } from './EffectTargetControls';

interface MoodLightControlsProps {
  config: MoodLightConfig;
  onChange: (next: MoodLightConfig) => void;
  splitMode: SplitMode;
  slotCount: number;
}

export function MoodLightControls({ config, onChange, splitMode, slotCount }: MoodLightControlsProps) {
  return (
    <div
      className="space-y-2.5 rounded-xl border p-3"
      style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-xs font-bold" style={{ color: 'var(--hb-ink)' }}>
            Mood Light (Red Glow)
          </p>
          <p className="text-[11px]" style={{ color: 'var(--hb-muted)' }}>
            Darkroom brake-light spotlight &amp; crimson infrared glow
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
          <div className="grid grid-cols-2 gap-1.5">
            {MOOD_LIGHT_PRESETS.map((preset) => {
              const active = config.preset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange({ ...config, preset: preset.id })}
                  className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border px-2.5 text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface)',
                    borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                    color: active ? 'var(--hb-surface)' : 'var(--hb-ink)',
                  }}
                >
                  <span
                    aria-hidden="true"
                    className="h-3.5 w-3.5 shrink-0 rounded-full border border-white/40"
                    style={{ backgroundColor: preset.swatch }}
                  />
                  <span className="truncate">{preset.label}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-4 gap-1">
            {MOOD_LIGHT_SPOTS.map((spot) => {
              const active = config.spot === spot.id;
              return (
                <button
                  key={spot.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange({ ...config, spot: spot.id })}
                  className="h-9 shrink-0 whitespace-nowrap rounded-lg border px-1.5 text-[11px] font-semibold transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface)',
                    borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                    color: active ? 'var(--hb-surface)' : 'var(--hb-ink)',
                  }}
                >
                  {spot.label}
                </button>
              );
            })}
          </div>

          <label className="flex items-center justify-between gap-3 text-xs font-medium">
            <span className="shrink-0 whitespace-nowrap" style={{ color: 'var(--hb-muted)' }}>
              Glow Intensity ({Math.round(config.intensity * 100)}%)
            </span>
            <input
              type="range"
              aria-label="Mood light glow intensity"
              min={30}
              max={100}
              value={Math.round(config.intensity * 100)}
              onChange={(e) => onChange({ ...config, intensity: Number(e.target.value) / 100 })}
              className="w-36 sm:w-44"
            />
          </label>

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

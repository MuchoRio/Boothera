import { FILTER_PRESETS } from '../config/presets';
import type { EffectOptions, FilterId, GrainLevel, LayoutId, SplitMode } from '../types/booth';
import { MoodLightControls } from './MoodLightControls';
import { PrintWindowControls } from './PrintWindowControls';

interface EffectsControlsProps {
  filterId: FilterId;
  onSelectFilter: (id: FilterId) => void;
  effects: EffectOptions;
  onChangeEffects: (next: EffectOptions) => void;
  layoutId: LayoutId;
  slotCount: number;
  splitMode: SplitMode;
  onUseWideSingle: () => void;
}

const GRAIN_LEVELS: ReadonlyArray<{ id: GrainLevel; label: string }> = [
  { id: 'off', label: 'Off' },
  { id: 'subtle', label: 'Subtle' },
  { id: 'strong', label: 'Strong' },
];

export function EffectsControls({
  filterId,
  onSelectFilter,
  effects,
  onChangeEffects,
  layoutId,
  slotCount,
  splitMode,
  onUseWideSingle,
}: EffectsControlsProps) {
  return (
    <div className="space-y-3">
      <MoodLightControls
        config={effects.moodLight}
        onChange={(nextMoodLight) => onChangeEffects({ ...effects, moodLight: nextMoodLight })}
        splitMode={splitMode}
        slotCount={slotCount}
      />

      <PrintWindowControls
        config={effects.printWindow}
        onChange={(nextPrintWindow) => onChangeEffects({ ...effects, printWindow: nextPrintWindow })}
        layoutId={layoutId}
        slotCount={slotCount}
        splitMode={splitMode}
        onUseWideSingle={onUseWideSingle}
      />

      <div className="grid grid-cols-2 gap-2">
        {FILTER_PRESETS.map((preset) => {
          const active = preset.id === filterId;
          return (
            <button
              key={preset.id}
              type="button"
              aria-pressed={active}
              onClick={() => onSelectFilter(preset.id)}
              className="inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border px-2.5 text-xs font-semibold transition-colors"
              style={{
                backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
                borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                color: active ? 'var(--hb-surface)' : 'var(--hb-ink)',
              }}
            >
              <span
                aria-hidden="true"
                className="h-4 w-4 shrink-0 rounded-full border"
                style={{ backgroundColor: preset.swatchColor, borderColor: 'var(--hb-border)' }}
              />
              <span className="truncate">{preset.label}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <button
          type="button"
          aria-pressed={effects.vignette}
          onClick={() => onChangeEffects({ ...effects, vignette: !effects.vignette })}
          className="flex h-11 items-center justify-between whitespace-nowrap shrink-0 rounded-xl border px-3 text-xs font-semibold"
          style={{
            backgroundColor: effects.vignette ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
            borderColor: 'var(--hb-border)',
            color: effects.vignette ? 'var(--hb-surface)' : 'var(--hb-ink)',
          }}
        >
          <span>Soft Vignette</span>
          <span className="font-mono-tabular">{effects.vignette ? 'ON' : 'OFF'}</span>
        </button>

        <button
          type="button"
          aria-pressed={effects.ledDateStamp}
          onClick={() => onChangeEffects({ ...effects, ledDateStamp: !effects.ledDateStamp })}
          className="flex h-11 items-center justify-between whitespace-nowrap shrink-0 rounded-xl border px-3 text-xs font-semibold"
          style={{
            backgroundColor: effects.ledDateStamp ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
            borderColor: 'var(--hb-border)',
            color: effects.ledDateStamp ? 'var(--hb-surface)' : 'var(--hb-ink)',
          }}
        >
          <span>Retro LED Date</span>
          <span className="font-mono-tabular">{effects.ledDateStamp ? 'ON' : 'OFF'}</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2" style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}>
        <span className="text-xs font-semibold">Film Grain</span>
        <div className="grid grid-cols-3 gap-1">
          {GRAIN_LEVELS.map((lvl) => {
            const active = effects.grainLevel === lvl.id;
            return (
              <button
                key={lvl.id}
                type="button"
                aria-pressed={active}
                onClick={() => onChangeEffects({ ...effects, grainLevel: lvl.id })}
                className="h-9 whitespace-nowrap shrink-0 rounded-lg border px-2.5 text-xs font-semibold"
                style={{
                  backgroundColor: active ? 'var(--hb-surface)' : 'transparent',
                  borderColor: active ? 'var(--hb-border)' : 'transparent',
                  color: active ? 'var(--hb-ink)' : 'var(--hb-muted)',
                }}
              >
                {lvl.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

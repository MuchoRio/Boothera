import { FILTER_PRESETS } from '../config/presets';
import type { SampleEffectOptions } from '../hooks/useStudioSettings';
import type { FaceArFilterId, FilterId, GrainLevel } from '../types/booth';
import { BlurEffectControls } from './BlurEffectControls';
import { FaceArPicker } from './FaceArPicker';

interface PoseFilterControlsProps {
  filterId: FilterId;
  faceArFilter: FaceArFilterId;
  onChangeFaceArFilter: (next: FaceArFilterId) => void;
  filterOnlyUser: boolean;
  effects: SampleEffectOptions;
  onSelectFilter: (id: FilterId) => void;
  onChangeFilterOnlyUser: (onlyUser: boolean) => void;
  onChangeEffects: (next: SampleEffectOptions) => void;
}

const GRAIN_LEVELS: ReadonlyArray<{ id: GrainLevel; label: string }> = [
  { id: 'off', label: 'Off' },
  { id: 'subtle', label: 'Subtle' },
  { id: 'strong', label: 'Strong' },
];

export function PoseFilterControls({
  filterId,
  faceArFilter,
  onChangeFaceArFilter,
  filterOnlyUser,
  effects,
  onSelectFilter,
  onChangeFilterOnlyUser,
  onChangeEffects,
}: PoseFilterControlsProps) {
  return (
    <div className="space-y-3">
      <FaceArPicker value={faceArFilter} onChange={onChangeFaceArFilter} variant="grid" />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--hb-muted)' }}>
          Film Filter
        </span>
        <div
          className="inline-flex rounded-lg border p-0.5"
          style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
        >
          {[
            { id: true, label: 'My Photo Only' },
            { id: false, label: 'Both' },
          ].map((opt) => {
            const active = filterOnlyUser === opt.id;
            return (
              <button
                key={opt.label}
                type="button"
                aria-pressed={active}
                onClick={() => onChangeFilterOnlyUser(opt.id)}
                className="h-7 shrink-0 whitespace-nowrap rounded-md px-2 text-[11px] font-semibold transition-colors"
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
      </div>

      <div className="grid grid-cols-2 gap-1.5">
        {FILTER_PRESETS.map((preset) => {
          const active = preset.id === filterId;
          return (
            <button
              key={preset.id}
              type="button"
              aria-pressed={active}
              onClick={() => onSelectFilter(preset.id)}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2 text-xs font-semibold transition-colors"
              style={{
                backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
                borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                color: active ? 'var(--hb-surface)' : 'var(--hb-ink)',
              }}
            >
              <span
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0 rounded-full border"
                style={{ backgroundColor: preset.swatchColor, borderColor: 'var(--hb-border)' }}
              />
              <span className="truncate">{preset.label}</span>
            </button>
          );
        })}
      </div>

      <BlurEffectControls
        variant="pose"
        config={effects.blur}
        onChange={(blur) => onChangeEffects({ ...effects, blur })}
      />

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          aria-pressed={effects.vignette}
          onClick={() => onChangeEffects({ ...effects, vignette: !effects.vignette })}
          className="flex h-10 shrink-0 items-center justify-between whitespace-nowrap rounded-xl border px-2.5 text-xs font-semibold sm:h-9"
          style={{
            backgroundColor: effects.vignette ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
            borderColor: effects.vignette ? 'var(--hb-ink)' : 'var(--hb-border)',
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
          className="flex h-10 shrink-0 items-center justify-between whitespace-nowrap rounded-xl border px-2.5 text-xs font-semibold sm:h-9"
          style={{
            backgroundColor: effects.ledDateStamp ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
            borderColor: effects.ledDateStamp ? 'var(--hb-ink)' : 'var(--hb-border)',
            color: effects.ledDateStamp ? 'var(--hb-surface)' : 'var(--hb-ink)',
          }}
        >
          <span>Retro LED Date</span>
          <span className="font-mono-tabular">{effects.ledDateStamp ? 'ON' : 'OFF'}</span>
        </button>
      </div>

      <div
        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2"
        style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
      >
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
                className="h-9 shrink-0 whitespace-nowrap rounded-lg border px-2.5 text-xs font-semibold sm:h-8"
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

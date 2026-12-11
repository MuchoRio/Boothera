import { FILTER_PRESETS } from '../config/presets';
import type { FilterId } from '../types/booth';

interface PoseFilterControlsProps {
  filterId: FilterId;
  filterOnlyUser: boolean;
  onSelectFilter: (id: FilterId) => void;
  onChangeFilterOnlyUser: (onlyUser: boolean) => void;
}

export function PoseFilterControls({
  filterId,
  filterOnlyUser,
  onSelectFilter,
  onChangeFilterOnlyUser,
}: PoseFilterControlsProps) {
  return (
    <div className="space-y-2">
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
    </div>
  );
}

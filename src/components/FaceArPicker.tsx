import {
  FACE_AR_FILTERS,
  getActiveFaceArAnimal,
  parseFaceArFilter,
  type FaceArColorVariant,
} from '../config/faceArFilters';
import type { FaceArFilterId } from '../types/booth';

interface FaceArPickerProps {
  value: FaceArFilterId;
  onChange: (next: FaceArFilterId) => void;
  disabled?: boolean;
  variant?: 'bar' | 'grid';
}

function CoatSwatchDot({ v }: { v: FaceArColorVariant }) {
  return (
    <span
      aria-hidden="true"
      className="h-3.5 w-3.5 shrink-0 rounded-full border"
      style={{
        background: `linear-gradient(135deg, ${v.swatch} 55%, ${v.swatchAccent} 55%)`,
        borderColor: 'rgba(61, 39, 30, 0.28)',
      }}
    />
  );
}

export function FaceArPicker({
  value,
  onChange,
  disabled = false,
  variant = 'grid',
}: FaceArPickerProps) {
  const activeAnimal = getActiveFaceArAnimal(value);
  const parsed = parseFaceArFilter(value);
  const activePreset = FACE_AR_FILTERS.find((f) => f.id === activeAnimal);
  const variants = activePreset?.variants ?? [];

  const selectAnimal = (animalId: 'none' | NonNullable<typeof parsed.animal>) => {
    if (animalId === 'none') {
      onChange('none');
      return;
    }
    if (activeAnimal === animalId) return;
    const target = FACE_AR_FILTERS.find((f) => f.id === animalId);
    onChange(target?.variants[0]?.id ?? animalId);
  };

  if (variant === 'bar') {
    return (
      <div className="flex w-full flex-col items-center gap-1.5">
        <div
          role="group"
          aria-label="Live Face AR animal filters"
          className="flex max-w-full items-center gap-1.5 overflow-x-auto pb-0.5"
        >
          {FACE_AR_FILTERS.map((preset) => {
            const active = preset.id === activeAnimal;
            return (
              <button
                key={preset.id}
                type="button"
                disabled={disabled}
                aria-pressed={active}
                title={preset.description}
                onClick={() => selectAnimal(preset.id)}
                className="inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-2.5 text-xs font-semibold transition-colors disabled:opacity-45"
                style={{
                  backgroundColor: active ? 'var(--hb-accent)' : 'var(--hb-surface)',
                  borderColor: active ? 'var(--hb-accent)' : 'var(--hb-border)',
                  color: active ? 'var(--hb-accent-ink)' : 'var(--hb-ink)',
                }}
              >
                <span aria-hidden="true" className="text-sm leading-none">
                  {preset.emoji}
                </span>
                <span>{preset.label}</span>
              </button>
            );
          })}
        </div>

        {variants.length > 1 && (
          <div
            role="group"
            aria-label={`${activePreset?.label ?? 'Animal'} coat color variants`}
            className="flex max-w-full items-center gap-1.5 overflow-x-auto pb-0.5"
          >
            {variants.map((v) => {
              const active = parsed.variant?.id === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  disabled={disabled}
                  aria-pressed={active}
                  onClick={() => onChange(v.id)}
                  className="inline-flex h-7 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 text-[11px] font-semibold transition-colors disabled:opacity-45"
                  style={{
                    backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
                    borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                    color: active ? 'var(--hb-surface)' : 'var(--hb-ink)',
                  }}
                >
                  <CoatSwatchDot v={v} />
                  <span>{v.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--hb-muted)' }}>
          Face AR Filter
        </span>
        <span className="font-mono-tabular text-[11px]" style={{ color: 'var(--hb-muted)' }}>
          {parsed.variant ? parsed.variant.label : 'Live Camera'}
        </span>
      </div>
      <div className="grid grid-cols-4 gap-1.5">
        {FACE_AR_FILTERS.map((preset) => {
          const active = preset.id === activeAnimal;
          return (
            <button
              key={preset.id}
              type="button"
              disabled={disabled}
              aria-pressed={active}
              title={preset.description}
              onClick={() => selectAnimal(preset.id)}
              className="flex h-12 shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl border px-1.5 text-[11px] font-semibold transition-colors disabled:opacity-45"
              style={{
                backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
                borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                color: active ? 'var(--hb-surface)' : 'var(--hb-ink)',
              }}
            >
              <span aria-hidden="true" className="text-base leading-none">
                {preset.emoji}
              </span>
              <span className="truncate">{preset.label}</span>
            </button>
          );
        })}
      </div>

      {variants.length > 1 && (
        <div className="grid grid-cols-2 gap-1.5 pt-0.5">
          {variants.map((v) => {
            const active = parsed.variant?.id === v.id;
            return (
              <button
                key={v.id}
                type="button"
                disabled={disabled}
                aria-pressed={active}
                onClick={() => onChange(v.id)}
                className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2 text-xs font-semibold transition-colors disabled:opacity-45"
                style={{
                  backgroundColor: active ? 'var(--hb-accent)' : 'var(--hb-surface-alt)',
                  borderColor: active ? 'var(--hb-accent)' : 'var(--hb-border)',
                  color: active ? 'var(--hb-accent-ink)' : 'var(--hb-ink)',
                }}
              >
                <CoatSwatchDot v={v} />
                <span className="truncate">{v.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

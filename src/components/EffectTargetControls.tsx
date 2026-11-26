import { EFFECT_TARGET_SIDES, toggleCutInTarget } from '../config/effectTargets';
import type { EffectTargetSide, SplitMode } from '../types/booth';

interface EffectTargetControlsProps {
  splitMode: SplitMode;
  slotCount: number;
  targetSide?: EffectTargetSide;
  targetCuts?: number[] | null;
  onChangeSide: (side: EffectTargetSide) => void;
  onChangeCuts: (cuts: number[] | null) => void;
}

export function EffectTargetControls({
  splitMode,
  slotCount,
  targetSide = 'both',
  targetCuts = null,
  onChangeSide,
  onChangeCuts,
}: EffectTargetControlsProps) {
  if (splitMode === 'full' && slotCount <= 1) {
    return null;
  }

  const allSelected = !Array.isArray(targetCuts);

  return (
    <div
      className="space-y-1.5 rounded-lg border p-2"
      style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)' }}
    >
      {splitMode === 'half' && (
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold" style={{ color: 'var(--hb-muted)' }}>
            Apply Side
          </span>
          <div className="grid grid-cols-3 gap-1">
            {EFFECT_TARGET_SIDES.map((opt) => {
              const active = targetSide === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangeSide(opt.id)}
                  className="h-7 shrink-0 whitespace-nowrap rounded-md border px-2 text-[11px] font-semibold transition-colors"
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
        </div>
      )}

      {slotCount > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <span className="text-[11px] font-semibold" style={{ color: 'var(--hb-muted)' }}>
            Apply Cuts
          </span>
          <div className="flex flex-wrap gap-1">
            <button
              type="button"
              aria-pressed={allSelected}
              onClick={() => onChangeCuts(null)}
              className="h-7 shrink-0 rounded-md border px-2 text-[11px] font-semibold"
              style={{
                backgroundColor: allSelected ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
                borderColor: allSelected ? 'var(--hb-ink)' : 'var(--hb-border)',
                color: allSelected ? 'var(--hb-surface)' : 'var(--hb-ink)',
              }}
            >
              All
            </button>
            {Array.from({ length: slotCount }, (_, idx) => {
              const active = !allSelected && targetCuts.includes(idx);
              const label = String(idx + 1).padStart(2, '0');
              return (
                <button
                  key={idx}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangeCuts(toggleCutInTarget(targetCuts, idx, slotCount))}
                  className="font-mono-tabular h-7 shrink-0 rounded-md border px-2 text-[11px] font-semibold"
                  style={{
                    backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
                    borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                    color: active ? 'var(--hb-surface)' : 'var(--hb-ink)',
                  }}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

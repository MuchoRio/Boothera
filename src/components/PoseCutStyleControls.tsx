import { getPoseMatchCutStyles } from '../config/frameOverlays';
import type { FrameOverlayId } from '../types/booth';

interface PoseCutStyleControlsProps {
  cutStyle: FrameOverlayId;
  cutStyleOnlyUser: boolean;
  onChangeCutStyle: (style: FrameOverlayId) => void;
  onChangeCutStyleOnlyUser: (onlyUser: boolean) => void;
}

export function PoseCutStyleControls({
  cutStyle,
  cutStyleOnlyUser,
  onChangeCutStyle,
  onChangeCutStyleOnlyUser,
}: PoseCutStyleControlsProps) {
  const presets = getPoseMatchCutStyles();
  const activePreset = presets.find((p) => p.id === cutStyle) ?? presets[0]!;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--hb-muted)' }}>
          Cut Style
        </span>
        <div
          className="inline-flex rounded-lg border p-0.5"
          style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
        >
          {[
            { id: true, label: 'My Photo Only' },
            { id: false, label: 'Both' },
          ].map((opt) => {
            const active = cutStyleOnlyUser === opt.id;
            return (
              <button
                key={opt.label}
                type="button"
                aria-pressed={active}
                onClick={() => onChangeCutStyleOnlyUser(opt.id)}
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
        {presets.map((preset) => {
          const active = preset.id === cutStyle;
          return (
            <button
              key={preset.id}
              type="button"
              aria-pressed={active}
              onClick={() => onChangeCutStyle(preset.id)}
              className="inline-flex h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-lg border px-2 text-xs font-semibold transition-colors"
              style={{
                backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
                borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                color: active ? 'var(--hb-surface)' : 'var(--hb-ink)',
              }}
            >
              <span className="truncate">{preset.label}</span>
            </button>
          );
        })}
      </div>

      <p className="text-[11px] leading-snug" style={{ color: 'var(--hb-muted)' }}>
        {activePreset.description}
      </p>
    </div>
  );
}

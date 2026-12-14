import type { StudioShootMode } from '../types/booth';

interface StudioModeSwitcherProps {
  activeMode: StudioShootMode;
  onSelectMode?: (mode: StudioShootMode) => void;
}

const STUDIO_MODES: ReadonlyArray<{ id: StudioShootMode; label: string }> = [
  { id: 'pose-match', label: 'Pose Match' },
  { id: 'free-strip', label: 'Free Strip' },
  { id: 'split-lr', label: 'Split L | R' },
];

export function StudioModeSwitcher({ activeMode, onSelectMode }: StudioModeSwitcherProps) {
  if (!onSelectMode) return null;
  return (
    <div className="space-y-1.5">
      <span className="block text-[11px] font-bold uppercase tracking-wide" style={{ color: 'var(--hb-muted)' }}>
        Shoot Mode
      </span>
      <div
        role="group"
        aria-label="Shoot mode selector"
        className="grid grid-cols-3 gap-1 rounded-xl border p-1"
        style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
      >
        {STUDIO_MODES.map((m) => {
          const active = activeMode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              aria-pressed={active}
              onClick={() => onSelectMode(m.id)}
              className="h-8 shrink-0 whitespace-nowrap rounded-lg px-2 text-xs font-semibold transition-colors"
              style={{
                backgroundColor: active ? 'var(--hb-accent)' : 'transparent',
                color: active ? 'var(--hb-accent-ink)' : 'var(--hb-muted)',
              }}
            >
              {m.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

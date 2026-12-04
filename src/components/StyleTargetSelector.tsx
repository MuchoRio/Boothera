import { RotateCcw } from 'lucide-react';
import type { SplitMode } from '../types/booth';

interface StyleTargetSelectorProps {
  label: string;
  cutCount: number;
  splitMode: SplitMode;
  allowSides: boolean;
  selectedKey: string;
  onSelectKey: (key: string) => void;
  customKeys: ReadonlySet<string>;
  hasOverrides: boolean;
  onReset: () => void;
}

export function StyleTargetSelector({
  label,
  cutCount,
  splitMode,
  allowSides,
  selectedKey,
  onSelectKey,
  customKeys,
  hasOverrides,
  onReset,
}: StyleTargetSelectorProps) {
  const showSideButtons = allowSides && splitMode === 'half';
  const chips: Array<{ key: string; text: string; ariaLabel: string; mono?: boolean }> = [
    { key: 'all', text: 'All', ariaLabel: 'All frames' },
  ];

  if (showSideButtons) {
    chips.push({ key: 'left', text: 'Left (L)', ariaLabel: 'Left half slots' });
    chips.push({ key: 'right', text: 'Right (R)', ariaLabel: 'Right half slots' });
  }

  for (let i = 0; i < cutCount; i += 1) {
    const num = String(i + 1).padStart(2, '0');
    chips.push({ key: `cut-${i}`, text: num, ariaLabel: `Cut ${num}`, mono: true });
  }

  return (
    <div
      className="rounded-xl border p-2.5"
      style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold tracking-wide uppercase" style={{ color: 'var(--hb-muted)' }}>
          {label}
        </span>
        {hasOverrides && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex h-7 items-center gap-1 rounded-full border px-2 text-[11px] font-semibold transition-colors"
            style={{
              backgroundColor: 'var(--hb-surface)',
              borderColor: 'var(--hb-border)',
              color: 'var(--hb-ink)',
            }}
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset</span>
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {chips.map((chip) => {
          const active = selectedKey === chip.key;
          const hasDot = !active && customKeys.has(chip.key);
          return (
            <button
              key={chip.key}
              type="button"
              aria-pressed={active}
              aria-label={chip.ariaLabel}
              onClick={() => onSelectKey(chip.key)}
              className={`inline-flex h-8 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
                chip.mono ? 'font-mono-tabular min-w-[38px]' : ''
              }`}
              style={{
                backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface)',
                borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                color: active ? 'var(--hb-surface)' : 'var(--hb-ink)',
              }}
            >
              <span>{chip.text}</span>
              {hasDot && (
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: 'var(--hb-accent)' }}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

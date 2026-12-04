import { FlipHorizontal2 } from 'lucide-react';
import type { CaptureSide } from '../types/booth';

interface HalfModeBarProps {
  captureSide: CaptureSide;
  onChangeCaptureSide: (side: CaptureSide) => void;
  isCapturing: boolean;
  ghostOverlay: boolean;
  ghostOpacity: number;
  onChangeGhostOpacity: (val: number) => void;
  ghostFlip: boolean;
  onToggleGhostFlip: () => void;
}

const SIDE_OPTIONS: ReadonlyArray<{ id: CaptureSide; label: string }> = [
  { id: 'left', label: 'Left (L)' },
  { id: 'right', label: 'Right (R)' },
  { id: 'all', label: 'All' },
];

export function HalfModeBar({
  captureSide,
  onChangeCaptureSide,
  isCapturing,
  ghostOverlay,
  ghostOpacity,
  onChangeGhostOpacity,
  ghostFlip,
  onToggleGhostFlip,
}: HalfModeBarProps) {
  return (
    <div className="mb-2.5 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-medium" style={{ color: 'var(--hb-muted)' }}>
          Target Half
        </span>
        <div
          className="grid grid-cols-3 gap-1 rounded-xl border p-1"
          style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
        >
          {SIDE_OPTIONS.map((opt) => {
            const active = captureSide === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={isCapturing}
                aria-pressed={active}
                onClick={() => onChangeCaptureSide(opt.id)}
                className="h-9 whitespace-nowrap shrink-0 rounded-lg px-2.5 text-xs font-semibold transition-colors disabled:opacity-60"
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

      {ghostOverlay && (
        <div
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-1.5 text-xs font-medium"
          style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
        >
          <label className="flex flex-1 items-center justify-between gap-3">
            <span className="whitespace-nowrap shrink-0" style={{ color: 'var(--hb-muted)' }}>
              Ghost Opacity ({Math.round(ghostOpacity * 100)}%)
            </span>
            <input
              type="range"
              aria-label="Ghost overlay opacity"
              min={15}
              max={65}
              value={Math.round(ghostOpacity * 100)}
              onChange={(e) => onChangeGhostOpacity(Number(e.target.value) / 100)}
              className="w-28 sm:w-36"
            />
          </label>

          <button
            type="button"
            aria-pressed={ghostFlip}
            aria-label="Mirror ghost overlay horizontally"
            onClick={onToggleGhostFlip}
            className="inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border px-2.5 text-xs font-semibold transition-colors"
            style={{
              backgroundColor: ghostFlip ? 'var(--hb-ink)' : 'var(--hb-surface)',
              borderColor: ghostFlip ? 'var(--hb-ink)' : 'var(--hb-border)',
              color: ghostFlip ? 'var(--hb-surface)' : 'var(--hb-ink)',
            }}
          >
            <FlipHorizontal2 className="h-3.5 w-3.5" />
            <span>Flip</span>
          </button>
        </div>
      )}
    </div>
  );
}

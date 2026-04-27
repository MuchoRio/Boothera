import { Heart, Moon, Sun, Volume2, VolumeX } from 'lucide-react';
import type { SplitMode, ThemeMode } from '../types/booth';

interface BoothHeaderProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  splitMode: SplitMode;
  onChangeSplitMode: (mode: SplitMode) => void;
  filledCount: number;
  slotCount: number;
  isCapturing: boolean;
  activeSlotIndex: number | null;
  onReturnToCover?: () => void;
}

export function BoothHeader({
  theme,
  onToggleTheme,
  soundEnabled,
  onToggleSound,
  splitMode,
  onChangeSplitMode,
  filledCount,
  slotCount,
  isCapturing,
  activeSlotIndex,
  onReturnToCover,
}: BoothHeaderProps) {
  let statusLabel = 'READY';
  if (isCapturing && activeSlotIndex !== null) {
    statusLabel = `CAPTURING ${activeSlotIndex + 1}/${slotCount}`;
  } else if (filledCount === slotCount && slotCount > 0) {
    statusLabel = 'STRIP COMPLETE';
  } else if (filledCount > 0) {
    statusLabel = `${filledCount}/${slotCount} CAPTURED`;
  }

  return (
    <header className="px-4 pt-3 pb-2 sm:px-6 sm:pt-4">
      <div className="mx-auto max-w-5xl">
        <div className="flex items-center justify-end gap-2">
          <span
            className="font-mono-tabular whitespace-nowrap shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold"
            style={{
              backgroundColor: 'var(--hb-status-bg)',
              borderColor: 'var(--hb-border)',
              color: 'var(--hb-status-ink)',
            }}
          >
            {statusLabel}
          </span>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute shutter sound' : 'Enable shutter sound'}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors"
            style={{
              backgroundColor: 'var(--hb-surface)',
              borderColor: 'var(--hb-border)',
              color: 'var(--hb-ink)',
            }}
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'light' ? 'Switch to Darkroom theme' : 'Switch to Studio Cream theme'}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-xs font-semibold transition-colors"
            style={{
              backgroundColor: 'var(--hb-surface)',
              borderColor: 'var(--hb-border)',
              color: 'var(--hb-ink)',
            }}
          >
            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            <span className="hidden sm:inline">{theme === 'light' ? 'Darkroom' : 'Studio'}</span>
          </button>
        </div>

        <div className="relative mt-2 flex flex-col items-center text-center sm:mt-3">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="pointer-events-none absolute -top-2 right-[18%] h-4 w-4 opacity-30 sm:right-[28%]"
            fill="var(--hb-muted)"
          >
            <path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5Z" />
          </svg>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="pointer-events-none absolute bottom-1 left-[14%] h-3.5 w-3.5 opacity-25 sm:left-[24%]"
            fill="var(--hb-muted)"
          >
            <path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5Z" />
          </svg>

          <h1 className="text-3xl font-bold tracking-[-0.04em] lowercase sm:text-4xl">
            {onReturnToCover ? (
              <button
                type="button"
                onClick={onReturnToCover}
                aria-label="Return to welcome cover"
                className="rounded-lg px-2 py-0.5 transition-opacity hover:opacity-75"
              >
                half-booth
              </button>
            ) : (
              'half-booth'
            )}
          </h1>
          <p className="mt-1 text-xs font-medium sm:text-sm" style={{ color: 'var(--hb-muted)' }}>
            a little photo booth, just for you
          </p>

          <div
            role="group"
            aria-label="Booth mode selector"
            className="mt-3.5 inline-flex items-center gap-1 rounded-full border p-1 shadow-xs"
            style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)' }}
          >
            <button
              type="button"
              aria-pressed={splitMode === 'full'}
              onClick={() => onChangeSplitMode('full')}
              className="h-9 shrink-0 whitespace-nowrap rounded-full px-4 text-xs font-semibold transition-colors"
              style={{
                backgroundColor: splitMode === 'full' ? 'var(--hb-accent)' : 'transparent',
                color: splitMode === 'full' ? 'var(--hb-accent-ink)' : 'var(--hb-muted)',
              }}
            >
              just me
            </button>

            <button
              type="button"
              aria-pressed={splitMode === 'half'}
              onClick={() => onChangeSplitMode('half')}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-xs font-semibold transition-colors"
              style={{
                backgroundColor: splitMode === 'half' ? 'var(--hb-accent)' : 'transparent',
                color: splitMode === 'half' ? 'var(--hb-accent-ink)' : 'var(--hb-muted)',
              }}
            >
              <span>together</span>
              <Heart className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

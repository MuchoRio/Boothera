import { Moon, Sun, Volume2, VolumeX } from 'lucide-react';
import type { ThemeMode } from '../types/booth';

interface BoothHeaderProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  filledCount: number;
  slotCount: number;
  isCapturing: boolean;
  activeSlotIndex: number | null;
}

export function BoothHeader({
  theme,
  onToggleTheme,
  soundEnabled,
  onToggleSound,
  filledCount,
  slotCount,
  isCapturing,
  activeSlotIndex,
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
    <header
      className="border-b px-4 py-2.5 sm:px-6"
      style={{
        backgroundColor: 'var(--hb-surface)',
        borderColor: 'var(--hb-border)',
      }}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <svg
            aria-hidden="true"
            viewBox="0 0 32 32"
            className="h-8 w-8 shrink-0"
          >
            <rect width="32" height="32" rx="7" fill="var(--hb-ink)" />
            <rect x="5" y="6" width="10" height="20" rx="2" fill="var(--hb-surface)" />
            <rect x="17" y="6" width="10" height="20" rx="2" fill="var(--hb-accent)" />
          </svg>
          <div className="min-w-0">
            <h1 className="truncate text-base font-bold tracking-tight sm:text-lg">
              Half-Booth
            </h1>
            <p
              className="hidden truncate text-xs sm:block"
              style={{ color: 'var(--hb-muted)' }}
            >
              Korean self-photo studio in your browser
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span
            className="font-mono-tabular hidden whitespace-nowrap shrink-0 rounded-md border px-2.5 py-1 text-xs font-semibold sm:inline-flex"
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
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border transition-colors"
            style={{
              backgroundColor: 'var(--hb-surface-alt)',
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
            className="inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border px-3 text-xs font-semibold transition-colors"
            style={{
              backgroundColor: 'var(--hb-surface-alt)',
              borderColor: 'var(--hb-border)',
              color: 'var(--hb-ink)',
            }}
          >
            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            <span className="hidden sm:inline">{theme === 'light' ? 'Darkroom' : 'Studio'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}

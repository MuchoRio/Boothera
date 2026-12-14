import { Moon, Sun, Volume2, VolumeX } from 'lucide-react';
import { FEATURE_FLAGS } from '../config/featureFlags';
import type { SplitMode, StudioPaletteId, ThemeMode } from '../types/booth';
import { AccentSwitcher } from './AccentSwitcher';

interface BoothHeaderProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  palette: StudioPaletteId;
  onSelectPalette: (id: StudioPaletteId) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  splitMode: SplitMode;
  onChangeSplitMode: (mode: SplitMode) => void;
  isSampleMatch?: boolean;
  onSelectSampleMatch?: () => void;
  onReturnToCover?: () => void;
  showClassicModes?: boolean;
}

export function BoothHeader({
  theme,
  onToggleTheme,
  palette,
  onSelectPalette,
  soundEnabled,
  onToggleSound,
  splitMode,
  onChangeSplitMode,
  isSampleMatch = false,
  onSelectSampleMatch,
  onReturnToCover,
  showClassicModes = FEATURE_FLAGS.showClassicStripModes,
}: BoothHeaderProps) {
  return (
    <header
      className="border-b px-4 py-2.5 sm:px-6"
      style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)' }}
    >
      <div className="mx-auto flex max-w-[1120px] 2xl:max-w-[1200px] flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onReturnToCover}
            aria-label="Return to welcome cover"
            className="inline-flex items-center gap-2 rounded-lg px-1 py-0.5 text-left transition-opacity hover:opacity-75"
          >
            <span className="text-base font-black tracking-tight sm:text-lg">
              BOOTH<span style={{ color: 'var(--hb-accent)' }}>ERA</span>
            </span>
          </button>
          <span aria-hidden="true" className="hidden h-4 w-px sm:inline-block" style={{ backgroundColor: 'var(--hb-border)' }} />
          <span className="font-mono-tabular hidden text-[11px] font-semibold sm:inline" style={{ color: 'var(--hb-muted)' }}>
            35MM
          </span>
        </div>

        {showClassicModes ? (
          <div
            role="group"
            aria-label="Booth mode selector"
            className="order-3 inline-flex w-full justify-center rounded-xl border p-1 sm:order-2 sm:w-auto"
            style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
          >
            {onSelectSampleMatch && (
              <button
                type="button"
                aria-pressed={isSampleMatch}
                onClick={onSelectSampleMatch}
                className="h-10 flex-1 shrink-0 whitespace-nowrap rounded-lg px-2.5 text-xs font-semibold transition-colors sm:h-8 sm:flex-none sm:px-3"
                style={{
                  backgroundColor: isSampleMatch ? 'var(--hb-accent)' : 'transparent',
                  color: isSampleMatch ? 'var(--hb-accent-ink)' : 'var(--hb-muted)',
                }}
              >
                Pose Match
              </button>
            )}
            <button
              type="button"
              aria-pressed={!isSampleMatch && splitMode === 'full'}
              onClick={() => onChangeSplitMode('full')}
              className="h-10 flex-1 shrink-0 whitespace-nowrap rounded-lg px-2.5 text-xs font-semibold transition-colors sm:h-8 sm:flex-none sm:px-3"
              style={{
                backgroundColor: !isSampleMatch && splitMode === 'full' ? 'var(--hb-accent)' : 'transparent',
                color: !isSampleMatch && splitMode === 'full' ? 'var(--hb-accent-ink)' : 'var(--hb-muted)',
              }}
            >
              Free Strip
            </button>
            <button
              type="button"
              aria-pressed={!isSampleMatch && splitMode === 'half'}
              onClick={() => onChangeSplitMode('half')}
              className="h-10 flex-1 shrink-0 whitespace-nowrap rounded-lg px-2.5 text-xs font-semibold transition-colors sm:h-8 sm:flex-none sm:px-3"
              style={{
                backgroundColor: !isSampleMatch && splitMode === 'half' ? 'var(--hb-accent)' : 'transparent',
                color: !isSampleMatch && splitMode === 'half' ? 'var(--hb-accent-ink)' : 'var(--hb-muted)',
              }}
            >
              Split L | R
            </button>
          </div>
        ) : (
          <div className="order-3 flex w-full justify-center sm:order-2 sm:w-auto">
            <span
              className="inline-flex h-8 items-center rounded-full border px-3.5 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--hb-accent)',
                borderColor: 'var(--hb-accent)',
                color: 'var(--hb-accent-ink)',
              }}
            >
              Pose Match
            </span>
          </div>
        )}

        <div className="order-2 flex items-center gap-1.5 sm:order-3">
          <AccentSwitcher palette={palette} theme={theme} onSelectPalette={onSelectPalette} />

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
      </div>
    </header>
  );
}

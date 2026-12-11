import { ArrowRight, Moon, Sun, Volume2, VolumeX } from 'lucide-react';
import { FEATURE_FLAGS } from '../config/featureFlags';
import { BUILTIN_SAMPLE_ASSETS } from '../config/sampleLibrary';
import type { SplitMode, StudioPaletteId, ThemeMode } from '../types/booth';
import { AccentSwitcher } from './AccentSwitcher';
import { DispenserChute } from './DispenserChute';
import { SampleMatchCoverCard, SampleStripCard, pickCoverSamples } from './WelcomeCoverCards';

interface WelcomeCoverProps {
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
  filledCount: number;
  onEnterBooth: () => void;
  showClassicModes?: boolean;
}

const SAMPLE_HIGHLIGHT_CHIPS = ['Solo · Duo · Trio · Group', '0.5x Wide Cam', 'Stickers · 2x PNG'] as const;

export function WelcomeCover({
  theme,
  onToggleTheme,
  palette,
  onSelectPalette,
  soundEnabled,
  onToggleSound,
  splitMode,
  onChangeSplitMode,
  isSampleMatch = true,
  onSelectSampleMatch,
  filledCount,
  onEnterBooth,
  showClassicModes = FEATURE_FLAGS.showClassicStripModes,
}: WelcomeCoverProps) {
  const isSplit = splitMode === 'half';
  const [firstSample, secondSample] = pickCoverSamples();
  const modeSpecLabel = isSampleMatch ? 'POSE MATCH' : (isSplit ? 'SPLIT L | R' : 'FREE STRIP');
  const coverSummary = isSampleMatch
    ? `Match the Pose. Print the Era. Pick from ${BUILTIN_SAMPLE_ASSETS.length} Solo, Duo, Trio, and Group poses, shoot in 0.5x wide, or decorate with iOS stickers.`
    : isSplit
      ? 'Two halves, one frame. Connect poses side by side without reference cards, decorate with stickers, and export 2x PNG.'
      : 'Free-form 1-Cut to 6-Cut photobooth strip without pose prompts. Add film filters, custom paper, and drag-and-drop stickers.';

  return (
    <div className="hb-stage-in flex min-h-[100dvh] flex-col px-4 py-4 sm:px-6 sm:py-5">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-2">
        <span className="font-mono-tabular text-xs font-semibold tracking-wider" style={{ color: 'var(--hb-muted)' }}>
          BOOTHERA · 35MM
        </span>

        <div className="flex items-center gap-2">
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
            <span>{theme === 'light' ? 'Darkroom' : 'Studio'}</span>
          </button>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-5xl flex-1 grid-cols-1 items-center gap-8 py-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
        <div className="flex flex-col items-start space-y-5 text-left">
          <div
            className="font-mono-tabular inline-flex items-center gap-2 rounded-md border px-2.5 py-1 text-[11px] font-semibold"
            style={{
              backgroundColor: 'var(--hb-surface)',
              borderColor: 'var(--hb-border)',
              color: 'var(--hb-muted)',
            }}
          >
            <span>NO. 01</span>
            <span>·</span>
            <span>{showClassicModes ? 'BOOTHERA STUDIO' : 'POSE MATCH STUDIO'}</span>
          </div>

          <div className="inline-flex items-stretch gap-3.5">
            <h1 className="flex flex-col text-5xl leading-[0.88] font-black tracking-tighter sm:text-6xl">
              <span>BOOTH</span>
              <span style={{ color: 'var(--hb-accent)' }}>ERA</span>
            </h1>
            <div aria-hidden="true" className="my-1 w-px self-stretch" style={{ backgroundColor: 'var(--hb-ink)' }} />
            <div
              className="font-mono-tabular flex flex-col justify-between py-1 text-[11px] font-semibold"
              style={{ color: 'var(--hb-muted)' }}
            >
              <span>{showClassicModes ? modeSpecLabel : 'POSE MATCH'}</span>
              <span>1:1 BROWSER</span>
            </div>
          </div>

          <p className="max-w-md text-sm leading-relaxed sm:text-base" style={{ color: 'var(--hb-muted)' }}>
            {coverSummary}
          </p>

          {showClassicModes && (
            <div
              role="group"
              aria-label="Booth mode selector"
              className="inline-flex flex-wrap items-center gap-1 rounded-xl border p-1"
              style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
            >
              <button
                type="button"
                aria-pressed={isSampleMatch}
                onClick={() => onSelectSampleMatch?.()}
                className="h-10 shrink-0 whitespace-nowrap rounded-lg px-3.5 text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: isSampleMatch ? 'var(--hb-accent)' : 'transparent',
                  color: isSampleMatch ? 'var(--hb-accent-ink)' : 'var(--hb-muted)',
                }}
              >
                Pose Match
              </button>
              <button
                type="button"
                aria-pressed={!isSampleMatch && !isSplit}
                onClick={() => onChangeSplitMode('full')}
                className="h-10 shrink-0 whitespace-nowrap rounded-lg px-3.5 text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: !isSampleMatch && !isSplit ? 'var(--hb-accent)' : 'transparent',
                  color: !isSampleMatch && !isSplit ? 'var(--hb-accent-ink)' : 'var(--hb-muted)',
                }}
              >
                Free Strip
              </button>
              <button
                type="button"
                aria-pressed={!isSampleMatch && isSplit}
                onClick={() => onChangeSplitMode('half')}
                className="h-10 shrink-0 whitespace-nowrap rounded-lg px-3.5 text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: !isSampleMatch && isSplit ? 'var(--hb-accent)' : 'transparent',
                  color: !isSampleMatch && isSplit ? 'var(--hb-accent-ink)' : 'var(--hb-muted)',
                }}
              >
                Split L | R
              </button>
            </div>
          )}

          <div aria-label="Studio highlights" className="flex flex-wrap items-center gap-2">
            {SAMPLE_HIGHLIGHT_CHIPS.map((chip) => (
              <span
                key={chip}
                className="font-mono-tabular inline-flex h-8 items-center rounded-lg border px-3 text-[11px] font-semibold"
                style={{
                  backgroundColor: 'var(--hb-surface-alt)',
                  borderColor: 'var(--hb-border)',
                  color: 'var(--hb-ink)',
                }}
              >
                {chip}
              </span>
            ))}
          </div>

          <button
            type="button"
            onClick={onEnterBooth}
            className="group inline-flex min-h-[46px] items-center gap-2 whitespace-nowrap rounded-xl px-6 py-2.5 text-sm font-semibold shadow-sm transition-opacity hover:opacity-95"
            style={{ backgroundColor: 'var(--hb-accent)', color: 'var(--hb-accent-ink)' }}
          >
            <span>{filledCount > 0 ? 'Return to Studio' : 'Enter Studio'}</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>

        <div
          role="button"
          tabIndex={0}
          aria-label="Enter Boothera studio"
          onClick={onEnterBooth}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onEnterBooth();
            }
          }}
          className="w-full cursor-pointer rounded-2xl transition-transform hover:-translate-y-0.5"
        >
          <DispenserChute isDelivering={true}>
            {showClassicModes && !isSampleMatch ? (
              <div className="flex items-center justify-center gap-3.5 py-1">
                <SampleStripCard
                  isSplit={isSplit}
                  footerLabel="BOOTHERA"
                  rotateClass="-rotate-[2.5deg]"
                />
                <div className="hidden sm:block">
                  <SampleStripCard
                    isSplit={isSplit}
                    footerLabel={isSplit ? 'SPLIT L | R' : 'FREE CUT'}
                    rotateClass="rotate-[2deg]"
                  />
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-3.5 py-1">
                <SampleMatchCoverCard
                  sample={firstSample}
                  slotLabel="YOU 01"
                  footerLabel="POSE MATCH"
                  rotateClass="-rotate-[2.5deg]"
                />
                <div className="hidden sm:block">
                  <SampleMatchCoverCard
                    sample={secondSample}
                    slotLabel="YOU 02"
                    footerLabel="TOP · BOTTOM"
                    rotateClass="rotate-[2deg]"
                  />
                </div>
              </div>
            )}
          </DispenserChute>
        </div>
      </main>

      <footer className="pb-1 text-center">
        <p className="font-mono-tabular text-[11px]" style={{ color: 'var(--hb-muted)' }}>
          boothera · match the pose. print the era.
        </p>
      </footer>
    </div>
  );
}

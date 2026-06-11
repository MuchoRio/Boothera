import { ArrowRight, Moon, Sun, Volume2, VolumeX } from 'lucide-react';
import type { SplitMode, StudioPaletteId, ThemeMode } from '../types/booth';
import { AccentSwitcher } from './AccentSwitcher';
import { DispenserChute } from './DispenserChute';

interface WelcomeCoverProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  palette: StudioPaletteId;
  onSelectPalette: (id: StudioPaletteId) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  splitMode: SplitMode;
  onChangeSplitMode: (mode: SplitMode) => void;
  filledCount: number;
  onEnterBooth: () => void;
}

const SAMPLE_FRAMES = ['01', '02', '03', '04'] as const;

function SampleStripCard({
  isSplit,
  footerLabel,
  rotateClass,
}: {
  isSplit: boolean;
  footerLabel: string;
  rotateClass: string;
}) {
  return (
    <div className={`w-[116px] shrink-0 rounded-[2px] bg-[#F7F4EB] p-2 shadow-lg space-y-1.5 ${rotateClass}`}>
      {SAMPLE_FRAMES.map((num, idx) => {
        const tone = idx % 2 === 0 ? '#32302E' : '#43403C';
        return isSplit ? (
          <div
            key={num}
            className="grid h-10 grid-cols-2 overflow-hidden rounded-[2px]"
            style={{ backgroundColor: tone }}
          >
            <span className="font-mono-tabular flex items-center justify-center border-r border-white/25 text-[10px] font-semibold text-white/90">
              {num}L
            </span>
            <span className="font-mono-tabular flex items-center justify-center text-[10px] font-semibold text-white/90">
              {num}R
            </span>
          </div>
        ) : (
          <div
            key={num}
            className="font-mono-tabular flex h-10 items-center justify-center rounded-[2px] text-[10px] font-semibold text-white/90"
            style={{ backgroundColor: tone }}
          >
            {num}
          </div>
        );
      })}
      <p className="font-mono-tabular pt-0.5 text-center text-[8px] font-bold tracking-wider text-[#1C1A17]">
        {footerLabel}
      </p>
    </div>
  );
}

export function WelcomeCover({
  theme,
  onToggleTheme,
  palette,
  onSelectPalette,
  soundEnabled,
  onToggleSound,
  splitMode,
  onChangeSplitMode,
  filledCount,
  onEnterBooth,
}: WelcomeCoverProps) {
  const isSplit = splitMode === 'half';

  return (
    <div className="hb-stage-in flex min-h-[100dvh] flex-col px-4 py-4 sm:px-6 sm:py-5">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-2">
        <span className="font-mono-tabular text-xs font-semibold tracking-wider" style={{ color: 'var(--hb-muted)' }}>
          HALF-BOOTH · 35MM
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
            <span>HALF-FRAME STUDIO</span>
          </div>

          <div className="inline-flex items-stretch gap-3.5">
            <h1 className="flex flex-col text-5xl leading-[0.88] font-black tracking-tighter sm:text-6xl">
              <span>HALF</span>
              <span style={{ color: 'var(--hb-accent)' }}>BOOTH</span>
            </h1>
            <div aria-hidden="true" className="my-1 w-px self-stretch" style={{ backgroundColor: 'var(--hb-ink)' }} />
            <div
              className="font-mono-tabular flex flex-col justify-between py-1 text-[11px] font-semibold"
              style={{ color: 'var(--hb-muted)' }}
            >
              <span>24×36MM</span>
              <span>1:1 BROWSER</span>
            </div>
          </div>

          <p className="max-w-md text-sm leading-relaxed sm:text-base" style={{ color: 'var(--hb-muted)' }}>
            Two halves, one frame. Shoot solo or connect poses side by side privately in your browser.
          </p>

          <div
            role="group"
            aria-label="Booth mode selector"
            className="inline-flex items-center gap-1 rounded-xl border p-1"
            style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
          >
            <button
              type="button"
              aria-pressed={!isSplit}
              onClick={() => onChangeSplitMode('full')}
              className="h-10 shrink-0 whitespace-nowrap rounded-lg px-4 text-xs font-semibold transition-colors"
              style={{
                backgroundColor: !isSplit ? 'var(--hb-accent)' : 'transparent',
                color: !isSplit ? 'var(--hb-accent-ink)' : 'var(--hb-muted)',
              }}
            >
              Solo Frame
            </button>

            <button
              type="button"
              aria-pressed={isSplit}
              onClick={() => onChangeSplitMode('half')}
              className="h-10 shrink-0 whitespace-nowrap rounded-lg px-4 text-xs font-semibold transition-colors"
              style={{
                backgroundColor: isSplit ? 'var(--hb-accent)' : 'transparent',
                color: isSplit ? 'var(--hb-accent-ink)' : 'var(--hb-muted)',
              }}
            >
              Split L | R
            </button>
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
          onClick={onEnterBooth}
          className="w-full cursor-pointer transition-transform hover:-translate-y-0.5"
        >
          <DispenserChute isDelivering={true}>
            <div className="flex items-center justify-center gap-3.5 py-1">
              <SampleStripCard
                isSplit={isSplit}
                footerLabel="HALF-BOOTH"
                rotateClass="-rotate-[2.5deg]"
              />
              <div className="hidden sm:block">
                <SampleStripCard
                  isSplit={isSplit}
                  footerLabel={isSplit ? 'SPLIT L | R' : 'SOLO CUT'}
                  rotateClass="rotate-[2deg]"
                />
              </div>
            </div>
          </DispenserChute>
        </div>
      </main>

      <footer className="pb-1 text-center">
        <p className="font-mono-tabular text-[11px]" style={{ color: 'var(--hb-muted)' }}>
          half-booth · private browser studio
        </p>
      </footer>
    </div>
  );
}

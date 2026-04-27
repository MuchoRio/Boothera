import { ArrowRight, Heart, Moon, Sun, Volume2, VolumeX } from 'lucide-react';
import type { SplitMode, ThemeMode } from '../types/booth';
import { DispenserChute } from './DispenserChute';

interface WelcomeCoverProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  splitMode: SplitMode;
  onChangeSplitMode: (mode: SplitMode) => void;
  filledCount: number;
  onEnterBooth: () => void;
}

const SAMPLE_FRAMES = ['01', '02', '03', '04'] as const;

export function WelcomeCover({
  theme,
  onToggleTheme,
  soundEnabled,
  onToggleSound,
  splitMode,
  onChangeSplitMode,
  filledCount,
  onEnterBooth,
}: WelcomeCoverProps) {
  const isTogether = splitMode === 'half';

  return (
    <div className="hb-stage-in flex min-h-[100dvh] flex-col px-4 py-4 sm:px-6 sm:py-5">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-end gap-2">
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

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center py-4 text-center">
        <div className="relative flex w-full flex-col items-center">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="pointer-events-none absolute -top-4 right-10 h-5 w-5 opacity-30"
            fill="var(--hb-muted)"
          >
            <path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5Z" />
          </svg>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="pointer-events-none absolute bottom-10 left-6 h-4 w-4 opacity-25"
            fill="var(--hb-muted)"
          >
            <path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5Z" />
          </svg>

          <h1 className="text-4xl font-bold tracking-[-0.04em] lowercase sm:text-5xl">
            half-booth
          </h1>
          <p className="mt-1.5 text-sm font-medium" style={{ color: 'var(--hb-muted)' }}>
            a little photo booth, just for you
          </p>

          <div
            role="group"
            aria-label="Booth mode selector"
            className="mt-4 inline-flex items-center gap-1 rounded-full border p-1 shadow-xs"
            style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)' }}
          >
            <button
              type="button"
              aria-pressed={!isTogether}
              onClick={() => onChangeSplitMode('full')}
              className="h-9 shrink-0 whitespace-nowrap rounded-full px-4 text-xs font-semibold transition-colors"
              style={{
                backgroundColor: !isTogether ? 'var(--hb-accent)' : 'transparent',
                color: !isTogether ? 'var(--hb-accent-ink)' : 'var(--hb-muted)',
              }}
            >
              just me
            </button>

            <button
              type="button"
              aria-pressed={isTogether}
              onClick={() => onChangeSplitMode('half')}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-xs font-semibold transition-colors"
              style={{
                backgroundColor: isTogether ? 'var(--hb-accent)' : 'transparent',
                color: isTogether ? 'var(--hb-accent-ink)' : 'var(--hb-muted)',
              }}
            >
              <span>together</span>
              <Heart className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div
          onClick={onEnterBooth}
          className="mt-5 w-full cursor-pointer transition-transform hover:-translate-y-0.5"
        >
          <DispenserChute isDelivering={true}>
            <div className="flex w-[134px] flex-col gap-1.5 rounded-[2px] bg-[#F4F0E8] p-2 shadow-md">
              {SAMPLE_FRAMES.map((num, idx) => (
                <div
                  key={num}
                  className="grid h-14 w-full overflow-hidden rounded-[2px] bg-[#2D2A27]"
                  style={{
                    gridTemplateColumns: isTogether ? '1fr 1fr' : '1fr',
                    backgroundImage:
                      idx % 2 === 0
                        ? 'linear-gradient(135deg, #3B3733 0%, #57514B 100%)'
                        : 'linear-gradient(135deg, #4B453F 0%, #2C2926 100%)',
                  }}
                >
                  {isTogether ? (
                    <>
                      <span className="font-mono-tabular flex items-center justify-center border-r border-white/20 text-[10px] font-semibold text-[#F4F1EA]">
                        {num}L
                      </span>
                      <span className="font-mono-tabular flex items-center justify-center text-[10px] font-semibold text-[#F4F1EA]">
                        {num}R
                      </span>
                    </>
                  ) : (
                    <span className="font-mono-tabular flex items-center justify-center text-[10px] font-semibold text-[#F4F1EA]">
                      {num}
                    </span>
                  )}
                </div>
              ))}
              <p className="font-mono-tabular pt-0.5 text-center text-[9px] font-semibold tracking-wider text-[#1E1B18]">
                HALF-BOOTH
              </p>
            </div>
          </DispenserChute>
        </div>

        <button
          type="button"
          onClick={onEnterBooth}
          className="group mt-5 inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full border px-6 py-2.5 text-sm font-semibold shadow-xs transition-colors"
          style={{
            backgroundColor: 'var(--hb-surface)',
            borderColor: 'var(--hb-border)',
            color: 'var(--hb-ink)',
          }}
        >
          <span>{filledCount > 0 ? 'return to studio' : 'click to step in'}</span>
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </button>
      </main>

      <footer className="pb-1 text-center">
        <p className="font-mono-tabular text-[11px]" style={{ color: 'var(--hb-muted)' }}>
          half-booth · private browser studio
        </p>
      </footer>
    </div>
  );
}

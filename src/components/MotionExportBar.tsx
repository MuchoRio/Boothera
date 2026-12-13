import { Clapperboard, Film, Pause, Play, Repeat } from 'lucide-react';
import type { MotionPlaybackStyle } from '../types/booth';

interface MotionExportBarProps {
  isPlaying: boolean;
  onTogglePlay: () => void;
  motionStyle: MotionPlaybackStyle;
  onToggleStyle: () => void;
  exportingFormat: 'gif' | 'video' | null;
  isDisabled: boolean;
  onSaveGif: () => void;
  onSaveVideo: () => void;
}

export function MotionExportBar({
  isPlaying,
  onTogglePlay,
  motionStyle,
  onToggleStyle,
  exportingFormat,
  isDisabled,
  onSaveGif,
  onSaveVideo,
}: MotionExportBarProps) {
  const isExporting = exportingFormat !== null;

  return (
    <div
      className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-2.5 py-2"
      style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
    >
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onTogglePlay}
          aria-pressed={isPlaying}
          aria-label={isPlaying ? 'Pause live strip playback' : 'Play live strip playback'}
          className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 text-xs font-semibold"
          style={{
            backgroundColor: isPlaying ? 'var(--hb-ink)' : 'var(--hb-surface)',
            borderColor: isPlaying ? 'var(--hb-ink)' : 'var(--hb-border)',
            color: isPlaying ? 'var(--hb-surface)' : 'var(--hb-ink)',
          }}
        >
          {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          <span>{isPlaying ? 'Live On' : 'Play Live'}</span>
        </button>

        <button
          type="button"
          disabled={isExporting}
          onClick={onToggleStyle}
          aria-label={`Playback style ${motionStyle === 'boomerang' ? 'Boomerang' : 'Loop'}`}
          className="inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border px-2 text-xs font-semibold disabled:opacity-45"
          style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
        >
          <Repeat className="h-3.5 w-3.5" />
          <span>{motionStyle === 'boomerang' ? 'Boomerang' : 'Loop'}</span>
        </button>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={isDisabled || isExporting}
          onClick={onSaveGif}
          className="inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border px-2.5 text-xs font-semibold disabled:opacity-45"
          style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
        >
          <Clapperboard className="h-3.5 w-3.5" />
          <span>{exportingFormat === 'gif' ? 'Encoding GIF...' : 'Save GIF'}</span>
        </button>

        <button
          type="button"
          disabled={isDisabled || isExporting}
          onClick={onSaveVideo}
          className="inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-2.5 text-xs font-semibold disabled:opacity-45"
          style={{ backgroundColor: 'var(--hb-ink)', color: 'var(--hb-surface)' }}
        >
          <Film className="h-3.5 w-3.5" />
          <span>{exportingFormat === 'video' ? 'Encoding Video...' : 'Save Video'}</span>
        </button>
      </div>
    </div>
  );
}

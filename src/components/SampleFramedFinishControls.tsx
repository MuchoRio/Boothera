import { Calendar } from 'lucide-react';
import { FRAME_PRESETS, MAX_CAPTION_LENGTH, getFramePreset } from '../config/presets';
import type { FrameId } from '../types/booth';

interface SampleFramedFinishControlsProps {
  frameId: FrameId;
  onSelectFrame: (id: FrameId) => void;
  caption: string;
  onChangeCaption: (value: string) => void;
  showDateStamp: boolean;
  onToggleDateStamp: () => void;
}

export function SampleFramedFinishControls({
  frameId,
  onSelectFrame,
  caption,
  onChangeCaption,
  showDateStamp,
  onToggleDateStamp,
}: SampleFramedFinishControlsProps) {
  const activePreset = getFramePreset(frameId);

  return (
    <div
      className="space-y-2.5 rounded-xl border p-3"
      style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold" style={{ color: 'var(--hb-ink)' }}>
          Paper · <span className="font-bold">{activePreset.label}</span>
        </span>
        <button
          type="button"
          aria-pressed={showDateStamp}
          onClick={onToggleDateStamp}
          className="inline-flex h-7 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border px-2 text-xs font-semibold transition-colors"
          style={{
            backgroundColor: showDateStamp ? 'var(--hb-ink)' : 'var(--hb-surface)',
            borderColor: showDateStamp ? 'var(--hb-ink)' : 'var(--hb-border)',
            color: showDateStamp ? 'var(--hb-surface)' : 'var(--hb-ink)',
          }}
        >
          <Calendar className="h-3 w-3" />
          <span>Date</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2.5" role="group" aria-label="Framed paper preset">
        {FRAME_PRESETS.map((preset) => {
          const active = preset.id === frameId;
          return (
            <button
              key={preset.id}
              type="button"
              title={preset.label}
              aria-label={preset.label}
              aria-pressed={active}
              onClick={() => onSelectFrame(preset.id)}
              className="h-8 w-8 shrink-0 rounded-full border-2 transition-transform hover:scale-105"
              style={{
                backgroundColor: preset.bgColor,
                borderColor: preset.borderColor,
                boxShadow: active ? '0 0 0 2px var(--hb-surface-alt), 0 0 0 4px var(--hb-accent)' : undefined,
              }}
            />
          );
        })}
      </div>

      <div className="flex items-center gap-2">
        <label htmlFor="boothera-caption-input" className="shrink-0 text-xs font-semibold" style={{ color: 'var(--hb-muted)' }}>
          Caption
        </label>
        <input
          id="boothera-caption-input"
          type="text"
          value={caption}
          maxLength={MAX_CAPTION_LENGTH}
          placeholder="BOOTHERA"
          aria-label="Strip footer caption"
          onChange={(e) => onChangeCaption(e.target.value)}
          className="h-9 min-w-0 flex-1 rounded-lg border px-2.5 text-xs font-semibold"
          style={{
            backgroundColor: 'var(--hb-surface)',
            borderColor: 'var(--hb-border)',
            color: 'var(--hb-ink)',
          }}
        />
      </div>
    </div>
  );
}

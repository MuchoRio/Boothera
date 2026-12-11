import { Calendar } from 'lucide-react';
import { FRAME_PRESETS, MAX_CAPTION_LENGTH } from '../config/presets';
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
  return (
    <div
      className="space-y-2.5 rounded-xl border p-2.5"
      style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wide" style={{ color: 'var(--hb-muted)' }}>
          Framed Paper &amp; Stamp
        </span>
        <button
          type="button"
          aria-pressed={showDateStamp}
          onClick={onToggleDateStamp}
          className="inline-flex h-7 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border px-2 text-[11px] font-semibold transition-colors"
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

      <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Framed paper preset">
        {FRAME_PRESETS.map((preset) => {
          const active = preset.id === frameId;
          return (
            <button
              key={preset.id}
              type="button"
              aria-pressed={active}
              onClick={() => onSelectFrame(preset.id)}
              className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2 text-[11px] font-semibold transition-colors"
              style={{
                backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface)',
                borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                color: active ? 'var(--hb-surface)' : 'var(--hb-ink)',
              }}
            >
              <span
                aria-hidden="true"
                className="h-3 w-3 shrink-0 rounded-full border"
                style={{ backgroundColor: preset.bgColor, borderColor: preset.borderColor }}
              />
              <span className="truncate">{preset.label}</span>
            </button>
          );
        })}
      </div>

      <label className="block space-y-1">
        <span className="text-[11px] font-semibold" style={{ color: 'var(--hb-muted)' }}>
          Footer Caption
        </span>
        <input
          type="text"
          value={caption}
          maxLength={MAX_CAPTION_LENGTH}
          placeholder="BOOTHERA"
          aria-label="Strip footer caption"
          onChange={(e) => onChangeCaption(e.target.value)}
          className="h-9 w-full rounded-lg border px-2.5 text-xs font-semibold"
          style={{
            backgroundColor: 'var(--hb-surface)',
            borderColor: 'var(--hb-border)',
            color: 'var(--hb-ink)',
          }}
        />
      </label>
    </div>
  );
}

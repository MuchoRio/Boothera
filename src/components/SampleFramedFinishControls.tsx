import { Calendar, Sparkles } from 'lucide-react';
import { FRAME_GALLERY_TEMPLATES, getFrameGalleryTemplate } from '../config/frameGallery';
import { FRAME_PRESETS, MAX_CAPTION_LENGTH, getFramePreset } from '../config/presets';
import { resolveFinishLabel } from '../engine/captureLifecycle';
import type { FrameId, PaperBackgroundConfig } from '../types/booth';
import { PaperControls } from './PaperControls';

interface SampleFramedFinishControlsProps {
  frameId: FrameId;
  onSelectFrame: (id: FrameId) => void;
  onSelectPresetFrame?: (id: FrameId) => void;
  paperBackground?: PaperBackgroundConfig;
  onChangePaperBackground?: React.Dispatch<React.SetStateAction<PaperBackgroundConfig>>;
  onUploadPaperImage?: (file: File) => void;
  onClearPaperImage?: () => void;
  onOpenFrameGallery?: () => void;
  caption: string;
  onChangeCaption: (value: string) => void;
  showDateStamp: boolean;
  onToggleDateStamp: () => void;
}

export function SampleFramedFinishControls({
  frameId,
  onSelectFrame,
  onSelectPresetFrame,
  paperBackground,
  onChangePaperBackground,
  onUploadPaperImage,
  onClearPaperImage,
  onOpenFrameGallery,
  caption,
  onChangeCaption,
  showDateStamp,
  onToggleDateStamp,
}: SampleFramedFinishControlsProps) {
  const activePreset = getFramePreset(frameId);
  const activeGalleryTpl = getFrameGalleryTemplate(paperBackground?.frameTemplateId);
  const hasCustomOverlay = Boolean(paperBackground?.customFrameOverlayUrl);
  const handlePreset = onSelectPresetFrame ?? onSelectFrame;

  return (
    <div
      className="space-y-3 rounded-xl border p-3"
      style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
    >
      {(activeGalleryTpl || hasCustomOverlay) ? (
        <div
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border px-2.5 py-2"
          style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)' }}
        >
          <div className="min-w-0">
            <span className="block text-[10px] font-bold uppercase tracking-wide" style={{ color: 'var(--hb-muted)' }}>
              Illustrated Frame
            </span>
            <span className="block truncate text-xs font-semibold" style={{ color: 'var(--hb-ink)' }}>
              {activeGalleryTpl ? activeGalleryTpl.title : 'Custom PNG Frame'}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            {onOpenFrameGallery && (
              <button
                type="button"
                onClick={onOpenFrameGallery}
                className="h-7 shrink-0 whitespace-nowrap rounded-lg border px-2 text-[11px] font-semibold"
                style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
              >
                Gallery
              </button>
            )}
            {onChangePaperBackground && (
              <button
                type="button"
                onClick={() => onChangePaperBackground((prev) => ({ ...prev, frameTemplateId: null, customFrameOverlayUrl: null }))}
                className="h-7 shrink-0 whitespace-nowrap rounded-lg px-2 text-[11px] font-semibold"
                style={{ backgroundColor: 'var(--hb-ink)', color: 'var(--hb-surface)' }}
              >
                Clear
              </button>
            )}
          </div>
        </div>
      ) : onOpenFrameGallery ? (
        <button
          type="button"
          onClick={onOpenFrameGallery}
          className="flex h-9 w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border text-xs font-semibold transition-opacity hover:opacity-85"
          style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
        >
          <Sparkles className="h-3.5 w-3.5" style={{ color: 'var(--hb-accent)' }} />
          Browse {FRAME_GALLERY_TEMPLATES.length} Illustrated Frames
        </button>
      ) : null}
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold" style={{ color: 'var(--hb-ink)' }}>
          Finish · <span className="font-bold">{resolveFinishLabel(paperBackground?.mode ?? 'preset', activePreset.label)}</span>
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

      {paperBackground && onChangePaperBackground && onUploadPaperImage && onClearPaperImage ? (
        <PaperControls
          frameId={frameId}
          onSelectPresetFrame={handlePreset}
          paperBackground={paperBackground}
          onChangePaperBackground={onChangePaperBackground}
          onUploadPaperImage={onUploadPaperImage}
          onClearPaperImage={onClearPaperImage}
          allowSeamlessNotice={false}
        />
      ) : (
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
                onClick={() => handlePreset(preset.id)}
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
      )}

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

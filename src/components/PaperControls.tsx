import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';
import { isStripSeamless } from '../config/effectTargets';
import { FRAME_PRESETS } from '../config/presets';
import { resolvePaperTab } from '../engine/captureLifecycle';
import type { FrameId, LayoutId, PaperBackgroundConfig } from '../types/booth';
import { PaperPatternGrid } from './PaperPatternGrid';

interface PaperControlsProps {
  layoutId?: LayoutId;
  frameId: FrameId;
  onSelectPresetFrame: (id: FrameId) => void;
  paperBackground: PaperBackgroundConfig;
  onChangePaperBackground: React.Dispatch<React.SetStateAction<PaperBackgroundConfig>>;
  onUploadPaperImage: (file: File) => void;
  onClearPaperImage: () => void;
  allowSeamlessNotice?: boolean;
}

type PaperTab = 'presets' | 'pattern' | 'import';

export function PaperControls({
  layoutId = '4cut',
  frameId,
  onSelectPresetFrame,
  paperBackground,
  onChangePaperBackground,
  onUploadPaperImage,
  onClearPaperImage,
  allowSeamlessNotice = true,
}: PaperControlsProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [tab, setTab] = useState<PaperTab>(() => resolvePaperTab(paperBackground.mode));
  const prevModeRef = useRef<PaperBackgroundConfig['mode']>(paperBackground.mode);
  useEffect(() => {
    if (prevModeRef.current !== paperBackground.mode) {
      prevModeRef.current = paperBackground.mode;
      setTab(resolvePaperTab(paperBackground.mode));
    }
  }, [paperBackground.mode]);
  const isSeamless = allowSeamlessNotice && isStripSeamless(layoutId, paperBackground, frameId);

  if (isSeamless) {
    return (
      <div
        className="space-y-2 rounded-xl border p-3 text-center"
        style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
      >
        <p className="text-xs font-semibold" style={{ color: 'var(--hb-ink)' }}>
          Seamless Edge-to-Edge Active
        </p>
        <p className="text-[11px]" style={{ color: 'var(--hb-muted)' }}>
          Switch to Framed Strip above to customize paper colors, patterns, or borders.
        </p>
        <button
          type="button"
          onClick={() => onChangePaperBackground((prev) => ({ ...prev, stripFrameStyle: 'framed', framed1Cut: true }))}
          className="h-8 rounded-lg px-3 text-xs font-semibold"
          style={{ backgroundColor: 'var(--hb-accent)', color: 'var(--hb-accent-ink)' }}
        >
          Enable Framed Strip
        </button>
      </div>
    );
  }

  return (
    <div>
      <p className="mb-1.5 text-xs font-semibold" style={{ color: 'var(--hb-muted)' }}>
        Paper Background
      </p>

      <div
        className="mb-2 grid grid-cols-3 gap-1 rounded-lg border p-1"
        style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
      >
        {([
          { id: 'presets', label: 'Presets' },
          { id: 'pattern', label: 'Patterns' },
          { id: 'import', label: 'Import' },
        ] as const).map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => setTab(item.id)}
              className="h-8 shrink-0 whitespace-nowrap rounded-md px-1.5 text-[11px] font-semibold transition-colors"
              style={{
                backgroundColor: active ? 'var(--hb-ink)' : 'transparent',
                color: active ? 'var(--hb-surface)' : 'var(--hb-muted)',
              }}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {tab === 'presets' && (
        <div className="grid grid-cols-2 gap-2">
          {FRAME_PRESETS.map((preset) => {
            const active = paperBackground.mode === 'preset' && preset.id === frameId;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectPresetFrame(preset.id)}
                className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border px-3 text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
                  borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                  color: active ? 'var(--hb-surface)' : 'var(--hb-ink)',
                }}
              >
                <span
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 rounded-full border"
                  style={{ backgroundColor: preset.bgColor, borderColor: preset.borderColor }}
                />
                <span className="truncate">{preset.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {tab === 'pattern' && (
        <PaperPatternGrid paperBackground={paperBackground} onChangePaperBackground={onChangePaperBackground} />
      )}

      {tab === 'import' && (
        <div
          className="space-y-2.5 rounded-xl border p-2.5"
          style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            aria-label="Upload custom paper background"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onUploadPaperImage(file);
              e.target.value = '';
            }}
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border px-3 text-xs font-semibold"
            style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
          >
            <ImagePlus className="h-4 w-4" />
            <span>{paperBackground.imageDataUrl ? 'Replace Paper Image' : 'Upload Background Image'}</span>
          </button>

          {paperBackground.imageDataUrl && (
            <div className="flex items-center gap-2">
              <img
                src={paperBackground.imageDataUrl}
                alt="Custom paper preview"
                className="h-12 w-12 shrink-0 rounded-md border object-cover"
                style={{ borderColor: 'var(--hb-border)' }}
              />
              <div className="grid flex-1 grid-cols-2 gap-1.5">
                {(['cover', 'tile'] as const).map((fit) => {
                  const active = paperBackground.imageFit === fit;
                  return (
                    <button
                      key={fit}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onChangePaperBackground((prev) => ({ ...prev, mode: 'image', imageFit: fit }))}
                      className="h-9 rounded-lg border text-xs font-semibold capitalize"
                      style={{
                        backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface)',
                        borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                        color: active ? 'var(--hb-surface)' : 'var(--hb-ink)',
                      }}
                    >
                      {fit}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                aria-label="Remove uploaded paper image"
                onClick={onClearPaperImage}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border"
                style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-accent)' }}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

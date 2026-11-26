import { useRef, useState } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';
import { isOneCutFramed } from '../config/effectTargets';
import { PAPER_PATTERN_PRESETS, isValidHexColor } from '../config/paperPatterns';
import { FRAME_PRESETS } from '../config/presets';
import type { FrameId, LayoutId, PaperBackgroundConfig, PaperPatternId } from '../types/booth';

interface PaperControlsProps {
  layoutId: LayoutId;
  frameId: FrameId;
  onSelectPresetFrame: (id: FrameId) => void;
  paperBackground: PaperBackgroundConfig;
  onChangePaperBackground: React.Dispatch<React.SetStateAction<PaperBackgroundConfig>>;
  onUploadPaperImage: (file: File) => void;
  onClearPaperImage: () => void;
}

type PaperTab = 'presets' | 'pattern' | 'import';

export function PaperControls({
  layoutId,
  frameId,
  onSelectPresetFrame,
  paperBackground,
  onChangePaperBackground,
  onUploadPaperImage,
  onClearPaperImage,
}: PaperControlsProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const initialTab: PaperTab =
    paperBackground.mode === 'image'
      ? 'import'
      : paperBackground.mode === 'custom-color' || paperBackground.mode === 'pattern'
        ? 'pattern'
        : 'presets';
  const [tab, setTab] = useState<PaperTab>(initialTab);
  const oneCutFramed = isOneCutFramed(paperBackground, frameId);

  const selectPattern = (patternId: PaperPatternId) => {
    onChangePaperBackground((prev) => ({ ...prev, mode: 'pattern', patternId, framed1Cut: undefined }));
  };

  return (
    <div>
      <p className="mb-1.5 text-xs font-semibold" style={{ color: 'var(--hb-muted)' }}>
        Paper Background
      </p>

      <div
        className="mb-2 grid grid-cols-3 gap-1 rounded-lg border p-1"
        style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
      >
        {(
          [
            { id: 'presets', label: 'Presets' },
            { id: 'pattern', label: 'Color & Pattern' },
            { id: 'import', label: 'Import' },
          ] as const
        ).map((item) => {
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
                className="inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border px-3 text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
                  borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                  color: active ? 'var(--hb-surface)' : 'var(--hb-ink)',
                }}
              >
                <span
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 rounded-sm border"
                  style={{ backgroundColor: preset.bgColor, borderColor: preset.borderColor }}
                />
                <span className="truncate">{preset.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {tab === 'pattern' && (
        <div
          className="space-y-2.5 rounded-xl border p-2.5"
          style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
        >
          <div className="flex items-center justify-between gap-2">
            <label className="flex items-center gap-2 text-xs font-medium">
              <input
                type="color"
                aria-label="Custom paper base color"
                value={isValidHexColor(paperBackground.customColor) ? paperBackground.customColor : '#F3ECE0'}
                onChange={(e) =>
                  onChangePaperBackground((prev) => ({
                    ...prev,
                    mode: prev.mode === 'pattern' ? 'pattern' : 'custom-color',
                    customColor: e.target.value.toUpperCase(),
                    framed1Cut: undefined,
                  }))
                }
                className="h-8 w-10 cursor-pointer rounded border bg-transparent p-0.5"
              />
              <span>Base Color</span>
            </label>
            <span className="font-mono-tabular text-[11px]" style={{ color: 'var(--hb-muted)' }}>
              {paperBackground.customColor.toUpperCase()}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              aria-pressed={paperBackground.mode === 'custom-color'}
              onClick={() => onChangePaperBackground((prev) => ({ ...prev, mode: 'custom-color', framed1Cut: undefined }))}
              className="h-9 shrink-0 whitespace-nowrap rounded-lg border px-2 text-xs font-semibold"
              style={{
                backgroundColor: paperBackground.mode === 'custom-color' ? 'var(--hb-ink)' : 'var(--hb-surface)',
                borderColor: paperBackground.mode === 'custom-color' ? 'var(--hb-ink)' : 'var(--hb-border)',
                color: paperBackground.mode === 'custom-color' ? 'var(--hb-surface)' : 'var(--hb-ink)',
              }}
            >
              Solid Color
            </button>

            {PAPER_PATTERN_PRESETS.map((pat) => {
              const active = paperBackground.mode === 'pattern' && paperBackground.patternId === pat.id;
              return (
                <button
                  key={pat.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => selectPattern(pat.id)}
                  className="h-9 shrink-0 whitespace-nowrap rounded-lg border px-2 text-xs font-semibold"
                  style={{
                    backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface)',
                    borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                    color: active ? 'var(--hb-surface)' : 'var(--hb-ink)',
                  }}
                >
                  {pat.label}
                </button>
              );
            })}
          </div>

          {paperBackground.mode === 'pattern' && (
            <div className="flex items-center justify-between gap-2 pt-0.5">
              <label className="flex items-center gap-2 text-xs font-medium">
                <input
                  type="color"
                  aria-label="Pattern accent color"
                  value={isValidHexColor(paperBackground.patternColor) ? paperBackground.patternColor : '#D97B8A'}
                  onChange={(e) =>
                    onChangePaperBackground((prev) => ({ ...prev, patternColor: e.target.value.toUpperCase() }))
                  }
                  className="h-8 w-10 cursor-pointer rounded border bg-transparent p-0.5"
                />
                <span>Pattern Ink</span>
              </label>
              <span className="font-mono-tabular text-[11px]" style={{ color: 'var(--hb-muted)' }}>
                {paperBackground.patternColor.toUpperCase()}
              </span>
            </div>
          )}
        </div>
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
            <>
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
            </>
          )}
        </div>
      )}

      {layoutId === '1cut' && (
        <button
          type="button"
          aria-pressed={oneCutFramed}
          onClick={() => onChangePaperBackground((prev) => ({ ...prev, framed1Cut: !oneCutFramed }))}
          className="mt-2 flex h-9 w-full items-center justify-between rounded-lg border px-3 text-[11px] font-semibold"
          style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
        >
          <span>1-Cut Frame Border</span>
          <span className="font-mono-tabular">{oneCutFramed ? 'Paper Frame' : 'Full Bleed'}</span>
        </button>
      )}
    </div>
  );
}

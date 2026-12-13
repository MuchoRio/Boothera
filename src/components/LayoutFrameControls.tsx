import { useState } from 'react';
import { BORDERLESS_FRAME_STYLE, isStripSeamless } from '../config/effectTargets';
import { LAYOUT_PRESETS } from '../config/presets';
import type { FrameCustomizationState } from '../hooks/useFrameCustomization';
import type { LayoutId, SplitMode, StripFrameStyle } from '../types/booth';
import { PaperControls } from './PaperControls';

interface LayoutFrameControlsProps {
  layoutId: LayoutId;
  onSelectLayout: (id: LayoutId) => void;
  splitMode: SplitMode;
  frameConfig: FrameCustomizationState;
}

export function LayoutFrameControls({
  layoutId,
  onSelectLayout,
  splitMode,
  frameConfig,
}: LayoutFrameControlsProps) {
  const [subTab, setSubTab] = useState<'grid' | 'frame'>('grid');
  const hasCustomPaper = frameConfig.paperBackground.mode !== 'preset';
  const isBorderless = isStripSeamless(layoutId, frameConfig.paperBackground, frameConfig.frameId);
  const currentStyle: StripFrameStyle = isBorderless ? BORDERLESS_FRAME_STYLE : 'framed';

  const setFrameStyle = (style: StripFrameStyle) => {
    frameConfig.setPaperBackground((prev) => ({
      ...prev,
      stripFrameStyle: style,
      framed1Cut: style === 'framed',
    }));
  };

  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <span className="block text-[11px] font-bold uppercase tracking-wide" style={{ color: 'var(--hb-muted)' }}>
          Frame Style
        </span>
        <div
          role="group"
          aria-label="Frame output style"
          className="grid grid-cols-2 gap-1.5 rounded-xl border p-1"
          style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
        >
          {([
            { id: 'framed' as const, label: 'Framed Strip' },
            { id: BORDERLESS_FRAME_STYLE, label: 'Borderless' },
          ]).map((opt) => {
            const active = currentStyle === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFrameStyle(opt.id)}
                className="h-8 shrink-0 whitespace-nowrap rounded-lg px-2 text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: active ? 'var(--hb-ink)' : 'transparent',
                  color: active ? 'var(--hb-surface)' : 'var(--hb-muted)',
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <div
        role="tablist"
        aria-label="Layout and frame sections"
        className="grid grid-cols-2 gap-1.5 rounded-xl border p-1"
        style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
      >
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'grid'}
          onClick={() => setSubTab('grid')}
          className="h-9 shrink-0 whitespace-nowrap rounded-lg px-2 text-xs font-semibold transition-colors"
          style={{
            backgroundColor: subTab === 'grid' ? 'var(--hb-ink)' : 'transparent',
            color: subTab === 'grid' ? 'var(--hb-surface)' : 'var(--hb-muted)',
          }}
        >
          Grid
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'frame'}
          onClick={() => setSubTab('frame')}
          className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2 text-xs font-semibold transition-colors"
          style={{
            backgroundColor: subTab === 'frame' ? 'var(--hb-ink)' : 'transparent',
            color: subTab === 'frame' ? 'var(--hb-surface)' : 'var(--hb-muted)',
          }}
        >
          <span>Paper &amp; Pattern</span>
          {hasCustomPaper && (
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: subTab === 'frame' ? 'var(--hb-surface)' : 'var(--hb-accent)' }}
            />
          )}
        </button>
      </div>

      {subTab === 'grid' ? (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {LAYOUT_PRESETS.map((preset) => {
            const active = preset.id === layoutId;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectLayout(preset.id)}
                className="flex min-h-[72px] flex-col items-center justify-center gap-1.5 rounded-xl border px-2 py-2 text-center transition-colors"
                style={{
                  backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
                  borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                  color: active ? 'var(--hb-surface)' : 'var(--hb-ink)',
                }}
              >
                <div
                  aria-hidden="true"
                  className="grid gap-0.5"
                  style={{ gridTemplateColumns: `repeat(${preset.columns}, minmax(0, 1fr))` }}
                >
                  {Array.from({ length: preset.slotCount }, (_, idx) => (
                    <span
                      key={idx}
                      className="flex h-2.5 w-4 overflow-hidden rounded-[2px] border"
                      style={{ borderColor: active ? 'var(--hb-surface)' : 'var(--hb-muted)' }}
                    >
                      {splitMode === 'half' && (
                        <span
                          className="h-full w-1/2 border-r"
                          style={{ borderColor: active ? 'var(--hb-surface)' : 'var(--hb-muted)' }}
                        />
                      )}
                    </span>
                  ))}
                </div>
                <span className="shrink-0 whitespace-nowrap text-xs font-semibold">{preset.shortLabel}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <PaperControls
          layoutId={layoutId}
          frameId={frameConfig.frameId}
          onSelectPresetFrame={frameConfig.selectPresetFrame}
          paperBackground={frameConfig.paperBackground}
          onChangePaperBackground={frameConfig.setPaperBackground}
          onUploadPaperImage={frameConfig.uploadPaperImage}
          onClearPaperImage={frameConfig.clearPaperImage}
        />
      )}
    </div>
  );
}

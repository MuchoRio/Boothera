import { useState } from 'react';
import { LAYOUT_PRESETS } from '../config/presets';
import type { FrameCustomizationState } from '../hooks/useFrameCustomization';
import type { LayoutId, SplitMode } from '../types/booth';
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

  return (
    <div className="space-y-3">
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
          <span>Frame</span>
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

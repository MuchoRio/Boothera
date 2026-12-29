import { useMemo, useState, type ReactNode } from 'react';
import { getFrameOverlaysForMode } from '../config/frameOverlays';
import {
  getActiveOverlayForScope,
  hasCustomFilterOverrides,
  hasCustomOverlayOverrides,
  type CutStyleTargetScope,
  type FilterTargetScope,
} from '../config/slotStyleOverrides';
import type { FrameCustomizationState } from '../hooks/useFrameCustomization';
import type { EffectOptions, FaceArFilterId, FilterId, LayoutId, SplitMode, StripFrameStyle } from '../types/booth';
import { EffectsControls } from './EffectsControls';
import { StyleTargetSelector } from './StyleTargetSelector';

type StyleSubTabId = 'paper' | 'filter' | 'cut';

interface ClassicStyleTabPanelProps {
  frameStyle: StripFrameStyle;
  framedControls: ReactNode;
  paperActive: boolean;
  layoutId: LayoutId;
  slotCount: number;
  splitMode: SplitMode;
  filterId: FilterId;
  onSelectFilter: (id: FilterId) => void;
  faceArFilter: FaceArFilterId;
  onChangeFaceArFilter: (next: FaceArFilterId) => void;
  effects: EffectOptions;
  onChangeEffects: (next: EffectOptions) => void;
  frameConfig: FrameCustomizationState;
  onEnableFramedStrip: () => void;
  onUseWideSingle: () => void;
}

export function ClassicStyleTabPanel({
  frameStyle,
  framedControls,
  paperActive,
  layoutId,
  slotCount,
  splitMode,
  filterId,
  onSelectFilter,
  faceArFilter,
  onChangeFaceArFilter,
  effects,
  onChangeEffects,
  frameConfig,
  onEnableFramedStrip,
  onUseWideSingle,
}: ClassicStyleTabPanelProps) {
  const [subTab, setSubTab] = useState<StyleSubTabId>(() => (frameStyle === 'framed' ? 'paper' : 'filter'));
  const [cutScope, setCutScope] = useState<CutStyleTargetScope>({ kind: 'all' });

  const {
    frameOverlay,
    cutOverlayOverrides,
    applyOverlayForScope,
    clearCutOverlayOverrides,
    slotFilterOverrides,
    applyFilterOverride,
    clearSlotFilterOverrides,
  } = frameConfig;

  const effectiveCutScope: CutStyleTargetScope =
    cutScope.kind === 'cut' && cutScope.cutIndex < slotCount ? cutScope : { kind: 'all' };
  const selectedCutKey = effectiveCutScope.kind === 'all' ? 'all' : `cut-${effectiveCutScope.cutIndex}`;

  const visibleOverlays = getFrameOverlaysForMode(splitMode);
  const activeOverlayId = getActiveOverlayForScope(
    effectiveCutScope,
    frameOverlay,
    cutOverlayOverrides,
    slotCount,
    splitMode,
  );
  const activeOverlay = visibleOverlays.find((o) => o.id === activeOverlayId) ?? null;

  const cutCustomKeys = useMemo(() => {
    const keys = new Set<string>();
    for (let i = 0; i < slotCount; i += 1) {
      const override = cutOverlayOverrides[i];
      if (override && override !== frameOverlay) keys.add(`cut-${i}`);
    }
    return keys;
  }, [cutOverlayOverrides, frameOverlay, slotCount]);

  const filterActive =
    faceArFilter !== 'none' ||
    filterId !== 'original' ||
    hasCustomFilterOverrides(slotFilterOverrides) ||
    effects.moodLight.enabled ||
    effects.printWindow.enabled ||
    effects.grainLevel !== 'off' ||
    effects.vignette ||
    effects.ledDateStamp;

  const cutActive =
    (frameOverlay !== 'none' && frameOverlay !== 'poses' && frameOverlay !== 'solo-guides') ||
    hasCustomOverlayOverrides(cutOverlayOverrides);

  const tabs: ReadonlyArray<{ id: StyleSubTabId; label: string; hasDot: boolean }> = [
    { id: 'paper', label: 'Paper', hasDot: frameStyle === 'framed' && paperActive },
    { id: 'filter', label: 'Filter', hasDot: filterActive },
    { id: 'cut', label: 'Cut Style', hasDot: cutActive },
  ];

  const handleApplyFilterScope = (scope: FilterTargetScope, nextId: FilterId) => {
    applyFilterOverride(
      scope,
      nextId,
      filterId,
      splitMode === 'half' ? slotCount * 2 : slotCount,
      splitMode,
      onSelectFilter,
    );
  };

  return (
    <div className="space-y-3">
      <div
        role="tablist"
        aria-label="Style section"
        className="grid grid-cols-3 gap-1 rounded-xl border p-1"
        style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
      >
        {tabs.map((tab) => {
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSubTab(tab.id)}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2 text-xs font-semibold transition-colors sm:h-9"
              style={{
                backgroundColor: active ? 'var(--hb-accent)' : 'transparent',
                color: active ? 'var(--hb-accent-ink)' : 'var(--hb-muted)',
              }}
            >
              <span>{tab.label}</span>
              {tab.hasDot && (
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{ backgroundColor: active ? 'var(--hb-accent-ink)' : 'var(--hb-accent)' }}
                />
              )}
            </button>
          );
        })}
      </div>

      {subTab === 'paper' && (
        framedControls ?? (
          <div
            className="flex items-center justify-between gap-2 rounded-xl border p-3"
            style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
          >
            <span className="text-xs" style={{ color: 'var(--hb-muted)' }}>
              Switch to Framed Strip for Paper &amp; Caption.
            </span>
            <button
              type="button"
              onClick={onEnableFramedStrip}
              className="h-9 shrink-0 whitespace-nowrap rounded-lg px-2.5 text-xs font-semibold"
              style={{ backgroundColor: 'var(--hb-accent)', color: 'var(--hb-accent-ink)' }}
            >
              Enable Framed Strip
            </button>
          </div>
        )
      )}

      {subTab === 'filter' && (
        <EffectsControls
          filterId={filterId}
          faceArFilter={faceArFilter}
          onChangeFaceArFilter={onChangeFaceArFilter}
          slotFilterOverrides={slotFilterOverrides}
          onApplyFilterScope={handleApplyFilterScope}
          onClearFilterOverrides={clearSlotFilterOverrides}
          effects={effects}
          onChangeEffects={onChangeEffects}
          layoutId={layoutId}
          slotCount={slotCount}
          splitMode={splitMode}
          onUseWideSingle={onUseWideSingle}
        />
      )}

      {subTab === 'cut' && (
        <div className="space-y-3">
          {slotCount > 1 && (
            <StyleTargetSelector
              label="Apply Cut Style To"
              cutCount={slotCount}
              splitMode={splitMode}
              allowSides={false}
              selectedKey={selectedCutKey}
              onSelectKey={(key) => {
                if (key === 'all') setCutScope({ kind: 'all' });
                else if (key.startsWith('cut-')) setCutScope({ kind: 'cut', cutIndex: Number(key.slice(4)) || 0 });
              }}
              customKeys={cutCustomKeys}
              hasOverrides={hasCustomOverlayOverrides(cutOverlayOverrides)}
              onReset={clearCutOverlayOverrides}
            />
          )}

          <div className="grid grid-cols-2 gap-2">
            {visibleOverlays.map((preset) => {
              const active = preset.id === activeOverlayId;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => applyOverlayForScope(effectiveCutScope, preset.id, splitMode)}
                  className="inline-flex h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-xl border px-3 text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
                    borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                    color: active ? 'var(--hb-surface)' : 'var(--hb-ink)',
                  }}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <p className="text-xs" style={{ color: 'var(--hb-muted)' }}>
            {activeOverlay?.description ?? 'Mixed cut styles active across frames. Pick a style to unify all cuts.'}
          </p>
        </div>
      )}
    </div>
  );
}

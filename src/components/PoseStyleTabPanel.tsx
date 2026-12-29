import { useState, type ReactNode } from 'react';
import type { SampleEffectOptions } from '../hooks/useStudioSettings';
import type { FaceArFilterId, FilterId, FrameOverlayId } from '../types/booth';
import type { SampleFrameStyle } from '../types/sampleMatch';
import { PoseCutStyleControls } from './PoseCutStyleControls';
import { PoseFilterControls } from './PoseFilterControls';

type StyleSubTabId = 'paper' | 'filter' | 'cut';

interface PoseStyleTabPanelProps {
  frameStyle: SampleFrameStyle;
  framedControls: ReactNode;
  paperActive: boolean;
  filterId: FilterId;
  faceArFilter: FaceArFilterId;
  onChangeFaceArFilter: (next: FaceArFilterId) => void;
  filterOnlyUser: boolean;
  effects: SampleEffectOptions;
  cutStyle: FrameOverlayId;
  cutStyleOnlyUser: boolean;
  onEnableFramedStrip: () => void;
  onSelectFilter: (id: FilterId) => void;
  onChangeFilterOnlyUser: (onlyUser: boolean) => void;
  onChangeEffects: (next: SampleEffectOptions) => void;
  onChangeCutStyle: (style: FrameOverlayId) => void;
  onChangeCutStyleOnlyUser: (onlyUser: boolean) => void;
}

export function PoseStyleTabPanel({
  frameStyle,
  framedControls,
  paperActive,
  filterId,
  faceArFilter,
  onChangeFaceArFilter,
  filterOnlyUser,
  effects,
  cutStyle,
  cutStyleOnlyUser,
  onEnableFramedStrip,
  onSelectFilter,
  onChangeFilterOnlyUser,
  onChangeEffects,
  onChangeCutStyle,
  onChangeCutStyleOnlyUser,
}: PoseStyleTabPanelProps) {
  const [subTab, setSubTab] = useState<StyleSubTabId>(() => (frameStyle === 'framed' ? 'paper' : 'filter'));

  const hasEffectActive =
    faceArFilter !== 'none' ||
    filterId !== 'original' ||
    effects.grainLevel !== 'off' ||
    effects.vignette ||
    effects.ledDateStamp;

  const tabs: ReadonlyArray<{ id: StyleSubTabId; label: string; hasDot: boolean }> = [
    { id: 'paper', label: 'Paper', hasDot: frameStyle === 'framed' && paperActive },
    { id: 'filter', label: 'Filter', hasDot: hasEffectActive },
    { id: 'cut', label: 'Cut Style', hasDot: cutStyle !== 'none' },
  ];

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
              className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2 text-xs font-semibold transition-colors"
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
              className="h-8 shrink-0 whitespace-nowrap rounded-lg px-2.5 text-xs font-semibold"
              style={{ backgroundColor: 'var(--hb-accent)', color: 'var(--hb-accent-ink)' }}
            >
              Enable Framed Strip
            </button>
          </div>
        )
      )}

      {subTab === 'filter' && (
        <PoseFilterControls
          filterId={filterId}
          faceArFilter={faceArFilter}
          onChangeFaceArFilter={onChangeFaceArFilter}
          filterOnlyUser={filterOnlyUser}
          effects={effects}
          onSelectFilter={onSelectFilter}
          onChangeFilterOnlyUser={onChangeFilterOnlyUser}
          onChangeEffects={onChangeEffects}
        />
      )}

      {subTab === 'cut' && (
        <PoseCutStyleControls
          cutStyle={cutStyle}
          cutStyleOnlyUser={cutStyleOnlyUser}
          onChangeCutStyle={onChangeCutStyle}
          onChangeCutStyleOnlyUser={onChangeCutStyleOnlyUser}
        />
      )}
    </div>
  );
}

import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { FILTER_PRESETS } from '../config/presets';
import {
  getActiveFilterForScope,
  hasCustomFilterOverrides,
  hasScopeFilterOverride,
  type FilterTargetScope,
} from '../config/slotStyleOverrides';
import type { EffectOptions, FaceArFilterId, FilterId, GrainLevel, LayoutId, SplitMode } from '../types/booth';
import { BlurEffectControls } from './BlurEffectControls';
import { FaceArPicker } from './FaceArPicker';
import { MoodLightControls } from './MoodLightControls';
import { PrintWindowControls } from './PrintWindowControls';
import { StyleTargetSelector } from './StyleTargetSelector';

interface EffectsControlsProps {
  filterId: FilterId;
  faceArFilter: FaceArFilterId;
  onChangeFaceArFilter: (next: FaceArFilterId) => void;
  slotFilterOverrides: Readonly<Record<number, FilterId>>;
  onApplyFilterScope: (scope: FilterTargetScope, nextId: FilterId) => void;
  onClearFilterOverrides: () => void;
  effects: EffectOptions;
  onChangeEffects: (next: EffectOptions) => void;
  layoutId: LayoutId;
  slotCount: number;
  splitMode: SplitMode;
  onUseWideSingle: () => void;
}

const GRAIN_LEVELS: ReadonlyArray<{ id: GrainLevel; label: string }> = [
  { id: 'off', label: 'Off' },
  { id: 'subtle', label: 'Subtle' },
  { id: 'strong', label: 'Strong' },
];

export function EffectsControls({
  filterId,
  faceArFilter,
  onChangeFaceArFilter,
  slotFilterOverrides,
  onApplyFilterScope,
  onClearFilterOverrides,
  effects,
  onChangeEffects,
  layoutId,
  slotCount,
  splitMode,
  onUseWideSingle,
}: EffectsControlsProps) {
  const [targetScope, setTargetScope] = useState<FilterTargetScope>({ kind: 'all' });
  const proActiveCount =
    (effects.moodLight.enabled ? 1 : 0) + (effects.printWindow.enabled ? 1 : 0);
  const [proOpen, setProOpen] = useState(proActiveCount > 0);

  const totalSlots = splitMode === 'half' ? slotCount * 2 : slotCount;
  const effectiveScope: FilterTargetScope = useMemo(() => {
    if (targetScope.kind === 'side' && splitMode !== 'half') return { kind: 'all' };
    if (targetScope.kind === 'cut' && targetScope.cutIndex >= slotCount) return { kind: 'all' };
    return targetScope;
  }, [slotCount, splitMode, targetScope]);

  const selectedKey =
    effectiveScope.kind === 'all'
      ? 'all'
      : effectiveScope.kind === 'side'
        ? effectiveScope.side
        : `cut-${effectiveScope.cutIndex}`;

  const activeFilterId = getActiveFilterForScope(
    effectiveScope,
    filterId,
    slotFilterOverrides,
    totalSlots,
    splitMode,
  );
  const customKeys = useMemo(() => {
    const keys = new Set<string>();
    if (splitMode === 'half') {
      if (hasScopeFilterOverride({ kind: 'side', side: 'left' }, filterId, slotFilterOverrides, totalSlots, splitMode)) {
        keys.add('left');
      }
      if (hasScopeFilterOverride({ kind: 'side', side: 'right' }, filterId, slotFilterOverrides, totalSlots, splitMode)) {
        keys.add('right');
      }
    }
    for (let i = 0; i < slotCount; i += 1) {
      if (hasScopeFilterOverride({ kind: 'cut', cutIndex: i }, filterId, slotFilterOverrides, totalSlots, splitMode)) {
        keys.add(`cut-${i}`);
      }
    }
    return keys;
  }, [filterId, slotCount, slotFilterOverrides, splitMode, totalSlots]);

  const handleSelectTargetKey = (key: string) => {
    if (key === 'all') setTargetScope({ kind: 'all' });
    else if (key === 'left' || key === 'right') setTargetScope({ kind: 'side', side: key });
    else if (key.startsWith('cut-')) setTargetScope({ kind: 'cut', cutIndex: Number(key.slice(4)) || 0 });
  };

  return (
    <div className="space-y-3">
      <FaceArPicker value={faceArFilter} onChange={onChangeFaceArFilter} variant="grid" />

      {(splitMode === 'half' || slotCount > 1) && (
        <StyleTargetSelector
          label="Apply Filter To"
          cutCount={slotCount}
          splitMode={splitMode}
          allowSides
          selectedKey={selectedKey}
          onSelectKey={handleSelectTargetKey}
          customKeys={customKeys}
          hasOverrides={hasCustomFilterOverrides(slotFilterOverrides)}
          onReset={onClearFilterOverrides}
        />
      )}

      <div className="grid grid-cols-2 gap-2">
        {FILTER_PRESETS.map((preset) => {
          const active = preset.id === activeFilterId;
          return (
            <button
              key={preset.id}
              type="button"
              aria-pressed={active}
              onClick={() => onApplyFilterScope(effectiveScope, preset.id)}
              className="inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border px-2.5 text-xs font-semibold transition-colors"
              style={{
                backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
                borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                color: active ? 'var(--hb-surface)' : 'var(--hb-ink)',
              }}
            >
              <span
                aria-hidden="true"
                className="h-4 w-4 shrink-0 rounded-full border"
                style={{ backgroundColor: preset.swatchColor, borderColor: 'var(--hb-border)' }}
              />
              <span className="truncate">{preset.label}</span>
            </button>
          );
        })}
      </div>
      {activeFilterId === null && (
        <p className="text-xs" style={{ color: 'var(--hb-muted)' }}>
          Mixed filters active across slots. Pick a preset to unify this target.
        </p>
      )}

      <BlurEffectControls
        variant="classic"
        splitMode={splitMode}
        config={effects.blur}
        onChange={(blur) => onChangeEffects({ ...effects, blur })}
      />

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <button
          type="button"
          aria-pressed={effects.vignette}
          onClick={() => onChangeEffects({ ...effects, vignette: !effects.vignette })}
          className="flex h-11 items-center justify-between whitespace-nowrap shrink-0 rounded-xl border px-3 text-xs font-semibold"
          style={{
            backgroundColor: effects.vignette ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
            borderColor: 'var(--hb-border)',
            color: effects.vignette ? 'var(--hb-surface)' : 'var(--hb-ink)',
          }}
        >
          <span>Soft Vignette</span>
          <span className="font-mono-tabular">{effects.vignette ? 'ON' : 'OFF'}</span>
        </button>

        <button
          type="button"
          aria-pressed={effects.ledDateStamp}
          onClick={() => onChangeEffects({ ...effects, ledDateStamp: !effects.ledDateStamp })}
          className="flex h-11 items-center justify-between whitespace-nowrap shrink-0 rounded-xl border px-3 text-xs font-semibold"
          style={{
            backgroundColor: effects.ledDateStamp ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
            borderColor: 'var(--hb-border)',
            color: effects.ledDateStamp ? 'var(--hb-surface)' : 'var(--hb-ink)',
          }}
        >
          <span>Retro LED Date</span>
          <span className="font-mono-tabular">{effects.ledDateStamp ? 'ON' : 'OFF'}</span>
        </button>
      </div>

      <div
        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2"
        style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
      >
        <span className="text-xs font-semibold">Film Grain</span>
        <div className="grid grid-cols-3 gap-1">
          {GRAIN_LEVELS.map((lvl) => {
            const active = effects.grainLevel === lvl.id;
            return (
              <button
                key={lvl.id}
                type="button"
                aria-pressed={active}
                onClick={() => onChangeEffects({ ...effects, grainLevel: lvl.id })}
                className="h-9 whitespace-nowrap shrink-0 rounded-lg border px-2.5 text-xs font-semibold"
                style={{
                  backgroundColor: active ? 'var(--hb-surface)' : 'transparent',
                  borderColor: active ? 'var(--hb-border)' : 'transparent',
                  color: active ? 'var(--hb-ink)' : 'var(--hb-muted)',
                }}
              >
                {lvl.label}
              </button>
            );
          })}
        </div>
      </div>

      <div
        className="overflow-hidden rounded-xl border"
        style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
      >
        <button
          type="button"
          aria-expanded={proOpen}
          onClick={() => setProOpen((prev) => !prev)}
          className="flex h-11 w-full items-center justify-between px-3 text-xs font-bold"
          style={{ color: 'var(--hb-ink)' }}
        >
          <span>Pro Studio Effects (Mood Light &amp; Cutout)</span>
          <span className="inline-flex items-center gap-1.5" style={{ color: 'var(--hb-muted)' }}>
            {proActiveCount > 0 && (
              <span className="font-mono-tabular rounded-full px-2 py-0.5 text-[10px]" style={{ backgroundColor: 'var(--hb-surface)' }}>
                {proActiveCount} ON
              </span>
            )}
            {proOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </span>
        </button>

        {proOpen && (
          <div className="space-y-3 border-t p-2.5" style={{ borderColor: 'var(--hb-border)' }}>
            <MoodLightControls
              config={effects.moodLight}
              onChange={(nextMoodLight) => onChangeEffects({ ...effects, moodLight: nextMoodLight })}
              splitMode={splitMode}
              slotCount={slotCount}
            />

            <PrintWindowControls
              config={effects.printWindow}
              onChange={(nextPrintWindow) => onChangeEffects({ ...effects, printWindow: nextPrintWindow })}
              layoutId={layoutId}
              slotCount={slotCount}
              splitMode={splitMode}
              onUseWideSingle={onUseWideSingle}
            />
          </div>
        )}
      </div>
    </div>
  );
}

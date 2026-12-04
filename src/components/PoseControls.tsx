import { useMemo, useState } from 'react';
import { getFrameOverlaysForMode } from '../config/frameOverlays';
import {
  getActiveOverlayForScope,
  hasAnyGuideOverlay,
  hasCustomOverlayOverrides,
  type CutStyleTargetScope,
} from '../config/slotStyleOverrides';
import type { FrameCustomizationState } from '../hooks/useFrameCustomization';
import type { SplitMode } from '../types/booth';
import { PosePackControls } from './PosePackControls';
import { StyleTargetSelector } from './StyleTargetSelector';

interface PoseControlsProps {
  frameConfig: FrameCustomizationState;
  slotCount: number;
  splitMode: SplitMode;
}

export function PoseControls({ frameConfig, slotCount, splitMode }: PoseControlsProps) {
  const {
    frameOverlay,
    cutOverlayOverrides,
    applyOverlayForScope,
    clearCutOverlayOverrides,
    bakePoseOverlay,
    toggleBakePoseOverlay,
    poseCustomization,
    setCutPose,
    applyPosePack,
    shufflePoses,
    toggleIdeaCard,
    uploadPoseRefImage,
    clearPoseRefImage,
  } = frameConfig;

  const [targetScope, setTargetScope] = useState<CutStyleTargetScope>({ kind: 'all' });
  const effectiveScope: CutStyleTargetScope =
    targetScope.kind === 'cut' && targetScope.cutIndex < slotCount ? targetScope : { kind: 'all' };
  const selectedKey = effectiveScope.kind === 'all' ? 'all' : `cut-${effectiveScope.cutIndex}`;

  const visibleOverlays = getFrameOverlaysForMode(splitMode);
  const activeOverlayId = getActiveOverlayForScope(
    effectiveScope,
    frameOverlay,
    cutOverlayOverrides,
    slotCount,
    splitMode,
  );
  const activeOverlay = visibleOverlays.find((o) => o.id === activeOverlayId) ?? null;
  const showGuideControls = hasAnyGuideOverlay(frameOverlay, cutOverlayOverrides, slotCount, splitMode);

  const customKeys = useMemo(() => {
    const keys = new Set<string>();
    for (let i = 0; i < slotCount; i += 1) {
      const override = cutOverlayOverrides[i];
      if (override && override !== frameOverlay) {
        keys.add(`cut-${i}`);
      }
    }
    return keys;
  }, [cutOverlayOverrides, frameOverlay, slotCount]);

  return (
    <div className="space-y-3">
      {slotCount > 1 && (
        <StyleTargetSelector
          label="Apply Cut Style To"
          cutCount={slotCount}
          splitMode={splitMode}
          allowSides={false}
          selectedKey={selectedKey}
          onSelectKey={(key) => {
            if (key === 'all') setTargetScope({ kind: 'all' });
            else if (key.startsWith('cut-')) setTargetScope({ kind: 'cut', cutIndex: Number(key.slice(4)) || 0 });
          }}
          customKeys={customKeys}
          hasOverrides={hasCustomOverlayOverrides(cutOverlayOverrides)}
          onReset={clearCutOverlayOverrides}
        />
      )}

      <div>
        <p className="mb-1.5 text-xs font-semibold" style={{ color: 'var(--hb-muted)' }}>
          Cut Style &amp; Pose Pack
        </p>
        <div className="grid grid-cols-2 gap-2">
          {visibleOverlays.map((preset) => {
            const active = preset.id === activeOverlayId;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={active}
                onClick={() => applyOverlayForScope(effectiveScope, preset.id, splitMode)}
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
        <p className="mt-1.5 text-xs" style={{ color: 'var(--hb-muted)' }}>
          {activeOverlay?.description ?? 'Mixed cut styles active across frames. Pick a style to unify all cuts.'}
        </p>
      </div>

      {showGuideControls && (
        <PosePackControls
          splitMode={splitMode}
          slotCount={slotCount}
          bakePoseOverlay={bakePoseOverlay}
          onToggleBakePoseOverlay={toggleBakePoseOverlay}
          poseCustomization={poseCustomization}
          onSetCutPose={(cutIdx, poseId) => setCutPose(splitMode, cutIdx, poseId)}
          onApplyPosePack={(ids) => applyPosePack(splitMode, ids)}
          onShufflePoses={() => shufflePoses(splitMode)}
          onToggleIdeaCard={toggleIdeaCard}
          onUploadPoseRefImage={uploadPoseRefImage}
          onClearPoseRefImage={clearPoseRefImage}
        />
      )}
    </div>
  );
}

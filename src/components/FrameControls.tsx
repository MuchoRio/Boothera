import { getFrameOverlaysForMode } from '../config/frameOverlays';
import type { FrameCustomizationState } from '../hooks/useFrameCustomization';
import type { LayoutId, SplitMode } from '../types/booth';
import { PaperControls } from './PaperControls';
import { PosePackControls } from './PosePackControls';

interface FrameControlsProps {
  frameConfig: FrameCustomizationState;
  layoutId: LayoutId;
  slotCount: number;
  splitMode: SplitMode;
}

export function FrameControls({ frameConfig, layoutId, slotCount, splitMode }: FrameControlsProps) {
  const {
    frameId, selectPresetFrame, paperBackground, setPaperBackground,
    frameOverlay, setFrameOverlay, bakePoseOverlay, toggleBakePoseOverlay,
    poseCustomization, setCutPose, applyPosePack, shufflePoses, toggleIdeaCard,
    uploadPaperImage, clearPaperImage, uploadPoseRefImage, clearPoseRefImage,
  } = frameConfig;

  const visibleOverlays = getFrameOverlaysForMode(splitMode);
  const activeOverlay = visibleOverlays.find((o) => o.id === frameOverlay) ?? visibleOverlays[0]!;
  const isGuideOverlay =
    (splitMode === 'half' && frameOverlay === 'poses') ||
    (splitMode === 'full' && frameOverlay === 'solo-guides');

  return (
    <div className="space-y-3">
      <PaperControls
        layoutId={layoutId}
        frameId={frameId}
        onSelectPresetFrame={selectPresetFrame}
        paperBackground={paperBackground}
        onChangePaperBackground={setPaperBackground}
        onUploadPaperImage={uploadPaperImage}
        onClearPaperImage={clearPaperImage}
      />

      <div>
        <p className="mb-1.5 text-xs font-semibold" style={{ color: 'var(--hb-muted)' }}>
          Cut Style &amp; Pose Pack
        </p>
        <div className="grid grid-cols-2 gap-2">
          {visibleOverlays.map((preset) => {
            const active = preset.id === frameOverlay;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFrameOverlay(preset.id)}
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
          {activeOverlay.description}
        </p>
      </div>

      {isGuideOverlay && (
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

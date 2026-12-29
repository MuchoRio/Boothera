import {
  appendCssFilter, composeLiveTransformWithBlur, computeLiveBlurSpec, shouldApplyBlurToClassicSlot,
} from '../config/blurEffect';
import { composeVideoFilter, composeVideoTransform, isWideZoom } from '../config/cameraOptics';
import { shouldApplyEffectToSlot } from '../config/effectTargets';
import { getFrameGalleryTemplate, getTemplateCutShape } from '../config/frameGallery';
import { getFilterPreset } from '../config/presets';
import { resolveFilterIdForSlot, resolveOverlayForCut } from '../config/slotStyleOverrides';
import type {
  CameraStatus,
  CapturedShot,
  EffectOptions,
  FaceArFilterId,
  FilterPreset,
  FrameOverlayId,
  FramePreset,
  PaperBackgroundConfig,
  SplitMode,
  StripCutGroup,
  StripSlotRect,
  StyleOverridesMap,
} from '../types/booth';
export type { InlineCameraProps } from '../types/inlineCamera';
import { CameraEmptyState } from './CameraEmptyState';
import { CompositionGridLines } from './CompositionGridLines';
import { CutStyleLiveCanvas } from './CutStyleLiveCanvas';
import { FaceArLiveCanvas } from './FaceArLiveCanvas';
import { InlineMiniStrip } from './InlineMiniStrip';
import { LiveBlurRadialOverlay } from './LiveBlurRadialOverlay';
import { ViewfinderGuides } from './ViewfinderGuides';
import { ViewfinderMoodLight } from './ViewfinderMoodLight';
import { ViewfinderPoseCard } from './ViewfinderPoseCard';
import { ViewfinderPrintWindow } from './ViewfinderPrintWindow';

interface HybridCameraStageProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  cameraStatus: CameraStatus;
  cameraError: string | null;
  onStartCamera: (deviceId?: string) => void;
  mirror: boolean;
  cameraZoom: number;
  hasHardwareWide: boolean;
  cameraBrightness: number;
  showCompositionGrid: boolean;
  splitMode: SplitMode;
  showSplitLine: boolean;
  ghostOverlay: boolean;
  ghostOpacity: number;
  ghostFlip: boolean;
  frameOverlay: FrameOverlayId;
  customPoseIds: ReadonlyArray<string>;
  showIdeaCard: boolean;
  customRefImageUrl: string | null;
  onCycleCutPose: (cutIndex: number, delta: 1 | -1) => void;
  onToggleIdeaCard: () => void;
  onClearPoseRefImage: () => void;
  filter: FilterPreset;
  faceArFilter: FaceArFilterId;
  styleOverrides?: StyleOverridesMap;
  effects: EffectOptions;
  frame: FramePreset;
  paperBackground: PaperBackgroundConfig;
  activeCountdown: number | null;
  focusSlot: number;
  shots: ReadonlyArray<CapturedShot | null>;
  cuts: ReadonlyArray<StripCutGroup>;
  slots: ReadonlyArray<StripSlotRect>;
  isCapturing: boolean;
  flashActive: boolean;
  layoutAspect: number;
  onSelectSlot: (slotIndex: number) => void;
  onTriggerUpload: () => void;
}

export function HybridCameraStage(props: HybridCameraStageProps) {
  const {
    videoRef, cameraStatus, cameraError, onStartCamera,
    mirror, cameraZoom, hasHardwareWide, cameraBrightness, showCompositionGrid,
    splitMode, showSplitLine, ghostOverlay, ghostOpacity, ghostFlip,
    frameOverlay, customPoseIds, showIdeaCard, customRefImageUrl,
    onCycleCutPose, onToggleIdeaCard, onClearPoseRefImage,
    filter, faceArFilter, styleOverrides, effects, frame, paperBackground,
    activeCountdown, focusSlot, shots, cuts, slots,
    isCapturing, flashActive, layoutAspect, onSelectSlot, onTriggerUpload,
  } = props;

  const isCameraReady = cameraStatus === 'ready';
  const activeHalfSide: 'left' | 'right' = focusSlot % 2 === 1 ? 'right' : 'left';
  const cutIndex = splitMode === 'half' ? Math.floor(focusSlot / 2) : focusSlot;
  const cutNum = cutIndex + 1;
  const partnerSide: 'left' | 'right' = activeHalfSide === 'left' ? 'right' : 'left';
  const partnerIndex = activeHalfSide === 'left' ? focusSlot + 1 : focusSlot - 1;
  const partnerShot = splitMode === 'half' && partnerIndex >= 0 ? (shots[partnerIndex] ?? null) : null;
  const partnerLabel = `${String(cutNum).padStart(2, '0')}${activeHalfSide === 'left' ? 'R' : 'L'}`;

  const activeFilter = getFilterPreset(resolveFilterIdForSlot(focusSlot, filter.id, styleOverrides?.slotFilters));
  const partnerFilter = partnerIndex >= 0
    ? getFilterPreset(resolveFilterIdForSlot(partnerIndex, filter.id, styleOverrides?.slotFilters))
    : activeFilter;
  const activeCutOverlay = resolveOverlayForCut(cutIndex, frameOverlay, styleOverrides?.cutOverlays, splitMode);
  const activeTemplate = getFrameGalleryTemplate(paperBackground.frameTemplateId);
  const templateCutShape = getTemplateCutShape(activeTemplate, cutIndex);

  const targetSide = splitMode === 'half' ? activeHalfSide : 'full';
  const showActiveMood = shouldApplyEffectToSlot(effects.moodLight.targetSide, effects.moodLight.targetCuts, targetSide, cutIndex);
  const showActivePrint = shouldApplyEffectToSlot(effects.printWindow.targetSide, effects.printWindow.targetCuts, targetSide, cutIndex);
  const showPartnerMood = shouldApplyEffectToSlot(effects.moodLight.targetSide, effects.moodLight.targetCuts, partnerSide, cutIndex);
  const showPartnerPrint = shouldApplyEffectToSlot(effects.printWindow.targetSide, effects.printWindow.targetCuts, partnerSide, cutIndex);
  const activeBlurSpec = computeLiveBlurSpec(shouldApplyBlurToClassicSlot(effects.blur, targetSide) ? effects.blur : undefined);
  const partnerBlurSpec = computeLiveBlurSpec(shouldApplyBlurToClassicSlot(effects.blur, partnerSide) ? effects.blur : undefined);

  const safeAspect = Math.max(0.5, layoutAspect);
  const stageMaxWidth = `min(100%, var(--hb-hybrid-max, 540px), calc(clamp(260px, 100dvh - 410px, 460px) * ${safeAspect.toFixed(4)}))`;

  return (
    <div className="w-full space-y-2">
      <div
        className="relative mx-auto w-full overflow-hidden rounded-lg border [--hb-hybrid-max:540px] 2xl:[--hb-hybrid-max:600px]"
        style={{ maxWidth: stageMaxWidth, aspectRatio: String(layoutAspect), backgroundColor: '#161514', borderColor: 'var(--hb-border)' }}
      >
        <div
          className={`absolute inset-y-0 overflow-hidden ${
            splitMode === 'half'
              ? activeHalfSide === 'left'
                ? 'left-0 w-1/2'
                : 'right-0 w-1/2'
              : 'inset-x-0 w-full'
          }`}
        >
          <video
            ref={videoRef}
            playsInline
            muted
            autoPlay
            className={`h-full w-full object-cover transition-transform duration-200 ${isCameraReady ? 'opacity-100' : 'opacity-0'}`}
            style={{
              transform: composeLiveTransformWithBlur(composeVideoTransform(mirror, cameraZoom, hasHardwareWide), activeBlurSpec.scaleBoost),
              transformOrigin: '50% 50%',
              filter: appendCssFilter(composeVideoFilter(activeFilter.cssFilter, cameraBrightness), activeBlurSpec.cssFilterSuffix),
            }}
          />
          {isCameraReady && <LiveBlurRadialOverlay spec={activeBlurSpec} />}
          <FaceArLiveCanvas
            videoRef={videoRef}
            isCameraReady={isCameraReady}
            filterId={faceArFilter}
            mirror={mirror}
            cameraZoom={cameraZoom}
            hasHardwareWide={hasHardwareWide}
          />
          {isCameraReady && isWideZoom(cameraZoom) && (
            <span className="font-mono-tabular pointer-events-none absolute top-2 left-2 z-10 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-bold text-white">
              0.5x WIDE
            </span>
          )}
          {isCameraReady && showCompositionGrid && <CompositionGridLines />}
          {splitMode === 'half' && isCameraReady && ghostOverlay && partnerShot && (
            <img
              src={partnerShot.dataUrl}
              alt={`Ghost overlay ${partnerLabel}`}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover"
              style={{ opacity: ghostOpacity, filter: partnerFilter.cssFilter, transform: ghostFlip ? 'scaleX(-1)' : 'none' }}
            />
          )}
          {isCameraReady && activeFilter.overlayRgba && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ backgroundColor: activeFilter.overlayRgba }} />
          )}
          {splitMode === 'half' && isCameraReady && (
            <>
              {showActiveMood && <ViewfinderMoodLight moodLight={effects.moodLight} />}
              {showActivePrint && (
                <ViewfinderPrintWindow printWindow={effects.printWindow} isHalfSlot showNote={activeHalfSide === 'left' || !partnerShot} />
              )}
            </>
          )}
        </div>

        {splitMode === 'half' && isCameraReady && (
          <div
            className={`absolute inset-y-0 ${activeHalfSide === 'left' ? 'right-0 w-1/2' : 'left-0 w-1/2'} flex items-center justify-center overflow-hidden`}
            style={{ backgroundColor: '#201E1C' }}
          >
            {partnerShot ? (
              <>
                <img
                  src={partnerShot.dataUrl}
                  alt={`Partner pose ${partnerLabel}`}
                  className="h-full w-full object-cover"
                  style={{
                    filter: appendCssFilter(partnerFilter.cssFilter, partnerBlurSpec.cssFilterSuffix),
                    transform: composeLiveTransformWithBlur('none', partnerBlurSpec.scaleBoost),
                  }}
                />
                <LiveBlurRadialOverlay spec={partnerBlurSpec} />
                {partnerFilter.overlayRgba && (
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ backgroundColor: partnerFilter.overlayRgba }} />
                )}
                {showPartnerMood && <ViewfinderMoodLight moodLight={effects.moodLight} />}
                {showPartnerPrint && <ViewfinderPrintWindow printWindow={effects.printWindow} isHalfSlot showNote={activeHalfSide === 'right'} />}
              </>
            ) : (
              <div className="px-3 text-center">
                <p className="font-mono-tabular text-xs font-semibold text-white/75">{partnerLabel}</p>
                <p className="mt-1 text-xs text-white/55">Partner half waiting</p>
              </div>
            )}
          </div>
        )}

        {isCameraReady && effects.vignette && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ background: 'radial-gradient(circle, rgba(0,0,0,0) 45%, rgba(12,10,9,0.45) 100%)' }}
          />
        )}

        {isCameraReady && (
          <>
            {splitMode === 'full' && (
              <>
                {showActiveMood && <ViewfinderMoodLight moodLight={effects.moodLight} />}
                {showActivePrint && <ViewfinderPrintWindow printWindow={effects.printWindow} />}
              </>
            )}
            {((activeCutOverlay !== 'none' && activeCutOverlay !== 'poses' && activeCutOverlay !== 'solo-guides') || (templateCutShape && templateCutShape !== 'rect')) && (
              <CutStyleLiveCanvas
                width={480} height={Math.round(480 / Math.max(0.5, layoutAspect))}
                cut={{ cutIndex, x: 0, y: 0, width: 480, height: Math.round(480 / Math.max(0.5, layoutAspect)), radius: 0, slotIndices: [] }}
                frameOverlay={activeCutOverlay} splitMode={splitMode} frame={frame}
                paperBackground={paperBackground} cutPoseIds={customPoseIds} drawPoses={false} maskColor="#161514"
                forcedCutShape={templateCutShape} forcedBorderColor={activeTemplate?.slotBorderColor}
              />
            )}
            <ViewfinderGuides
              splitMode={splitMode}
              showSplitLine={showSplitLine}
              frameOverlay={activeCutOverlay}
              cutIndex={cutIndex}
              activeSide={activeHalfSide}
              customPoseIds={customPoseIds}
            />
            <ViewfinderPoseCard
              splitMode={splitMode}
              cutIndex={cutIndex}
              customPoseIds={customPoseIds}
              showIdeaCard={showIdeaCard}
              isGuideActive={activeCutOverlay === 'poses' || activeCutOverlay === 'solo-guides'}
              customRefImageUrl={customRefImageUrl}
              onCyclePose={(delta) => onCycleCutPose(cutIndex, delta)}
              onToggleCard={onToggleIdeaCard}
              onClearCustomRef={onClearPoseRefImage}
            />
          </>
        )}

        {activeCountdown !== null && (
          <div aria-live="assertive" className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/25">
            <span className="font-mono-tabular text-6xl font-bold text-white drop-shadow sm:text-7xl">{activeCountdown}</span>
          </div>
        )}

        {flashActive && <div aria-hidden="true" className="hb-flash-overlay pointer-events-none absolute inset-0 bg-white" />}

        {!isCameraReady && (
          <CameraEmptyState
            cameraStatus={cameraStatus}
            cameraError={cameraError}
            onStartCamera={() => onStartCamera()}
            onTriggerUpload={onTriggerUpload}
          />
        )}
      </div>

      <InlineMiniStrip
        cuts={cuts}
        slots={slots}
        shots={shots}
        splitMode={splitMode}
        filter={filter}
        slotFilterOverrides={styleOverrides?.slotFilters}
        frame={frame}
        paperBackground={paperBackground}
        focusCutIndex={cutIndex}
        focusSlotIndex={focusSlot}
        isCapturing={isCapturing}
        onSelectSlot={onSelectSlot}
      />
    </div>
  );
}

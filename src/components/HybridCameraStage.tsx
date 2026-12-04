import { composeVideoFilter, composeVideoTransform } from '../config/cameraOptics';
import { shouldApplyEffectToSlot } from '../config/effectTargets';
import type { CameraDeviceOption } from '../hooks/useCameraStream';
import type {
  CameraStatus,
  CaptureSide,
  CapturedShot,
  EffectOptions,
  FilterPreset,
  FrameOverlayId,
  FramePreset,
  PaperBackgroundConfig,
  SplitMode,
  StripCutGroup,
  StripSlotRect,
  TimerSeconds,
} from '../types/booth';

export interface InlineCameraProps {
  isOpen: boolean;
  viewMode: 'hybrid' | 'slot';
  onToggleViewMode: () => void;
  onClose: () => void;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  cameraStatus: CameraStatus;
  cameraError: string | null;
  devices: CameraDeviceOption[];
  selectedDeviceId: string;
  onStartCamera: (deviceId?: string) => void;
  onReattachStream: () => void;
  mirror: boolean;
  onToggleMirror: () => void;
  cameraZoom: number;
  onChangeCameraZoom: (val: number) => void;
  cameraBrightness: number;
  onChangeCameraBrightness: (val: number) => void;
  showCompositionGrid: boolean;
  onToggleCompositionGrid: () => void;
  captureSide: CaptureSide;
  onChangeCaptureSide: (side: CaptureSide) => void;
  showSplitLine: boolean;
  onToggleSplitLine: () => void;
  ghostOverlay: boolean;
  onToggleGhostOverlay: () => void;
  ghostOpacity: number;
  onChangeGhostOpacity: (val: number) => void;
  ghostFlip: boolean;
  onToggleGhostFlip: () => void;
  showIdeaCard: boolean;
  customRefImageUrl: string | null;
  onCycleCutPose: (cutIndex: number, delta: 1 | -1) => void;
  onToggleIdeaCard: () => void;
  onClearPoseRefImage: () => void;
  timerSeconds: TimerSeconds;
  onChangeTimer: (seconds: TimerSeconds) => void;
  activeCountdown: number | null;
  focusSlot: number;
  isSlotTargeted: boolean;
  onSelectSlot: (slotIndex: number) => void;
  flashActive: boolean;
  onStartCapture: () => void;
  onCancelCapture: () => void;
}
import { CameraEmptyState } from './CameraEmptyState';
import { CameraZoomPill, CompositionGridLines } from './CameraZoomPill';
import { CutStyleLiveCanvas } from './CutStyleLiveCanvas';
import { InlineMiniStrip } from './InlineMiniStrip';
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
  onChangeCameraZoom: (val: number) => void;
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
    mirror, cameraZoom, onChangeCameraZoom, cameraBrightness, showCompositionGrid,
    splitMode, showSplitLine, ghostOverlay, ghostOpacity, ghostFlip,
    frameOverlay, customPoseIds, showIdeaCard, customRefImageUrl,
    onCycleCutPose, onToggleIdeaCard, onClearPoseRefImage,
    filter, effects, frame, paperBackground,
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

  const targetSide = splitMode === 'half' ? activeHalfSide : 'full';
  const showActiveMood = shouldApplyEffectToSlot(effects.moodLight.targetSide, effects.moodLight.targetCuts, targetSide, cutIndex);
  const showActivePrint = shouldApplyEffectToSlot(effects.printWindow.targetSide, effects.printWindow.targetCuts, targetSide, cutIndex);
  const showPartnerMood = shouldApplyEffectToSlot(effects.moodLight.targetSide, effects.moodLight.targetCuts, partnerSide, cutIndex);
  const showPartnerPrint = shouldApplyEffectToSlot(effects.printWindow.targetSide, effects.printWindow.targetCuts, partnerSide, cutIndex);

  return (
    <div className="w-full space-y-2">
      <div
        className="relative mx-auto w-full max-w-[402px] overflow-hidden rounded-lg border"
        style={{ aspectRatio: String(layoutAspect), backgroundColor: '#161514', borderColor: 'var(--hb-border)' }}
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
            className={`h-full w-full object-cover ${isCameraReady ? 'opacity-100' : 'opacity-0'}`}
            style={{
              transform: composeVideoTransform(mirror, cameraZoom),
              transformOrigin: '50% 50%',
              filter: composeVideoFilter(filter.cssFilter, cameraBrightness),
            }}
          />
          {isCameraReady && showCompositionGrid && <CompositionGridLines />}
          {splitMode === 'half' && isCameraReady && ghostOverlay && partnerShot && (
            <img
              src={partnerShot.dataUrl}
              alt={`Ghost overlay ${partnerLabel}`}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover"
              style={{ opacity: ghostOpacity, filter: filter.cssFilter, transform: ghostFlip ? 'scaleX(-1)' : 'none' }}
            />
          )}
          {isCameraReady && filter.overlayRgba && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ backgroundColor: filter.overlayRgba }} />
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
                <img src={partnerShot.dataUrl} alt={`Partner pose ${partnerLabel}`} className="h-full w-full object-cover" style={{ filter: filter.cssFilter }} />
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
            {frameOverlay !== 'none' && frameOverlay !== 'poses' && frameOverlay !== 'solo-guides' && (
              <CutStyleLiveCanvas
                width={480} height={Math.round(480 / Math.max(0.5, layoutAspect))}
                cut={{ cutIndex, x: 0, y: 0, width: 480, height: Math.round(480 / Math.max(0.5, layoutAspect)), radius: 0, slotIndices: [] }}
                frameOverlay={frameOverlay} splitMode={splitMode} frame={frame}
                paperBackground={paperBackground} cutPoseIds={customPoseIds} drawPoses={false} maskColor="#161514"
              />
            )}
            <ViewfinderGuides
              splitMode={splitMode}
              showSplitLine={showSplitLine}
              frameOverlay={frameOverlay}
              cutIndex={cutIndex}
              activeSide={activeHalfSide}
              customPoseIds={customPoseIds}
            />
            <ViewfinderPoseCard
              splitMode={splitMode}
              cutIndex={cutIndex}
              customPoseIds={customPoseIds}
              showIdeaCard={showIdeaCard}
              isGuideActive={frameOverlay === 'poses' || frameOverlay === 'solo-guides'}
              customRefImageUrl={customRefImageUrl}
              onCyclePose={(delta) => onCycleCutPose(cutIndex, delta)}
              onToggleCard={onToggleIdeaCard}
              onClearCustomRef={onClearPoseRefImage}
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-2 z-10 flex justify-center">
              <div className="pointer-events-auto">
                <CameraZoomPill zoom={cameraZoom} onChangeZoom={onChangeCameraZoom} disabled={isCapturing} />
              </div>
            </div>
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

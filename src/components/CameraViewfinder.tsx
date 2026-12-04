import { useRef } from 'react';
import { shouldApplyEffectToSlot } from '../config/effectTargets';
import type { CameraDeviceOption } from '../hooks/useCameraStream';
import type {
  CameraStatus,
  CaptureSide,
  CapturedShot,
  EffectOptions,
  FilterPreset,
  FrameOverlayId,
  SplitMode,
  TimerSeconds,
} from '../types/booth';
import { CameraEmptyState } from './CameraEmptyState';
import { ViewfinderFooter } from './ViewfinderFooter';
import { ViewfinderGuides } from './ViewfinderGuides';
import { ViewfinderMoodLight } from './ViewfinderMoodLight';
import { ViewfinderPoseCard } from './ViewfinderPoseCard';
import { ViewfinderPrintWindow } from './ViewfinderPrintWindow';
import { ViewfinderToolbar } from './ViewfinderToolbar';

interface CameraViewfinderProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  cameraStatus: CameraStatus;
  cameraError: string | null;
  devices: CameraDeviceOption[];
  selectedDeviceId: string;
  onStartCamera: (deviceId?: string) => void;
  mirror: boolean;
  onToggleMirror: () => void;
  splitMode: SplitMode;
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
  frameOverlay: FrameOverlayId;
  customPoseIds: ReadonlyArray<string>;
  showIdeaCard: boolean;
  customRefImageUrl: string | null;
  onCycleCutPose: (cutIndex: number, delta: 1 | -1) => void;
  onToggleIdeaCard: () => void;
  onClearPoseRefImage: () => void;
  filter: FilterPreset;
  effects: EffectOptions;
  timerSeconds: TimerSeconds;
  onChangeTimer: (seconds: TimerSeconds) => void;
  activeCountdown: number | null;
  activeSlotIndex: number | null;
  nextTargetIndex: number;
  shots: ReadonlyArray<CapturedShot | null>;
  totalSlots: number;
  isCapturing: boolean;
  flashActive: boolean;
  layoutAspect: number;
  layoutShortLabel: string;
  onShowStrip: () => void;
  onStartCapture: () => void;
  onCancelCapture: () => void;
  onUploadFiles: (files: FileList) => void;
}

export function CameraViewfinder(props: CameraViewfinderProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const {
    videoRef, cameraStatus, cameraError, devices, selectedDeviceId, onStartCamera,
    mirror, onToggleMirror, splitMode, captureSide, onChangeCaptureSide,
    showSplitLine, onToggleSplitLine, ghostOverlay, onToggleGhostOverlay,
    ghostOpacity, onChangeGhostOpacity, ghostFlip, onToggleGhostFlip, frameOverlay,
    customPoseIds, showIdeaCard, customRefImageUrl, onCycleCutPose, onToggleIdeaCard, onClearPoseRefImage,
    filter, effects,
    timerSeconds, onChangeTimer, activeCountdown, activeSlotIndex, nextTargetIndex,
    shots, totalSlots, isCapturing, flashActive, layoutAspect, layoutShortLabel,
    onShowStrip, onStartCapture, onCancelCapture, onUploadFiles,
  } = props;

  const isCameraReady = cameraStatus === 'ready';
  const filledCount = shots.filter(Boolean).length;
  const focusSlot = activeSlotIndex ?? nextTargetIndex;
  const activeHalfSide: 'left' | 'right' = focusSlot % 2 === 1 ? 'right' : 'left';
  const cutIndex = splitMode === 'half' ? Math.floor(focusSlot / 2) : focusSlot;
  const cutNum = cutIndex + 1;
  const frameTag =
    splitMode === 'half'
      ? `CUT ${String(cutNum).padStart(2, '0')}${activeHalfSide === 'left' ? 'L' : 'R'}`
      : `FRAME ${String(cutNum).padStart(2, '0')} / ${String(totalSlots).padStart(2, '0')}`;

  const partnerSide: 'left' | 'right' = activeHalfSide === 'left' ? 'right' : 'left';
  const partnerIndex = activeHalfSide === 'left' ? focusSlot + 1 : focusSlot - 1;
  const partnerShot = splitMode === 'half' && partnerIndex >= 0 ? (shots[partnerIndex] ?? null) : null;
  const partnerLabel = `${String(cutNum).padStart(2, '0')}${activeHalfSide === 'left' ? 'R' : 'L'}`;
  const showActiveMood = shouldApplyEffectToSlot(effects.moodLight.targetSide, effects.moodLight.targetCuts, splitMode === 'half' ? activeHalfSide : 'full', cutIndex);
  const showActivePrint = shouldApplyEffectToSlot(effects.printWindow.targetSide, effects.printWindow.targetCuts, splitMode === 'half' ? activeHalfSide : 'full', cutIndex);
  const showPartnerMood = shouldApplyEffectToSlot(effects.moodLight.targetSide, effects.moodLight.targetCuts, partnerSide, cutIndex);
  const showPartnerPrint = shouldApplyEffectToSlot(effects.printWindow.targetSide, effects.printWindow.targetCuts, partnerSide, cutIndex);

  const shutterLabel =
    splitMode === 'half' && captureSide !== 'all'
      ? `Shoot ${captureSide === 'left' ? 'Left (L)' : 'Right (R)'}`
      : `Start ${layoutShortLabel}`;

  return (
    <section
      aria-label="Camera Viewfinder"
      className="flex flex-col rounded-2xl border p-3 sm:p-4"
      style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)' }}
    >
      <ViewfinderToolbar
        onShowStrip={onShowStrip}
        filledCount={filledCount}
        slotCount={totalSlots}
        frameTag={frameTag}
        filterLabel={filter.label}
        devices={devices}
        selectedDeviceId={selectedDeviceId}
        onStartCamera={(id) => onStartCamera(id)}
        splitMode={splitMode}
        captureSide={captureSide}
        onChangeCaptureSide={onChangeCaptureSide}
        isCapturing={isCapturing}
        showSplitLine={showSplitLine}
        onToggleSplitLine={onToggleSplitLine}
        ghostOverlay={ghostOverlay}
        onToggleGhostOverlay={onToggleGhostOverlay}
        ghostOpacity={ghostOpacity}
        onChangeGhostOpacity={onChangeGhostOpacity}
        ghostFlip={ghostFlip}
        onToggleGhostFlip={onToggleGhostFlip}
        mirror={mirror}
        onToggleMirror={onToggleMirror}
      />

      <div
        className="relative w-full overflow-hidden rounded-xl border"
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
            style={{ transform: mirror ? 'scaleX(-1)' : 'none', filter: filter.cssFilter }}
          />
          {splitMode === 'half' && isCameraReady && ghostOverlay && partnerShot && (
            <img
              src={partnerShot.dataUrl}
              alt={`Ghost overlay ${partnerLabel}`}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover"
              style={{
                opacity: ghostOpacity,
                filter: filter.cssFilter,
                transform: ghostFlip ? 'scaleX(-1)' : 'none',
              }}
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
                <img
                  src={partnerShot.dataUrl}
                  alt={`Partner pose ${partnerLabel}`}
                  className="h-full w-full object-cover"
                  style={{ filter: filter.cssFilter }}
                />
                {showPartnerMood && <ViewfinderMoodLight moodLight={effects.moodLight} />}
                {showPartnerPrint && (
                  <ViewfinderPrintWindow printWindow={effects.printWindow} isHalfSlot showNote={activeHalfSide === 'right'} />
                )}
              </>
            ) : (
              <div className="px-3 text-center">
                <p className="font-mono-tabular text-xs font-semibold text-white/75">{partnerLabel}</p>
                <p className="mt-1 text-[11px] text-white/55">Partner half waiting</p>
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
          </>
        )}

        {activeCountdown !== null && (
          <div aria-live="assertive" className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/25">
            <span className="font-mono-tabular text-7xl font-bold text-white drop-shadow sm:text-8xl">{activeCountdown}</span>
          </div>
        )}

        {flashActive && <div aria-hidden="true" className="hb-flash-overlay pointer-events-none absolute inset-0 bg-white" />}

        {!isCameraReady && (
          <CameraEmptyState
            cameraStatus={cameraStatus}
            cameraError={cameraError}
            onStartCamera={() => onStartCamera()}
            onTriggerUpload={() => fileInputRef.current?.click()}
          />
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        aria-label="Upload photos to strip slots"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            onUploadFiles(e.target.files);
            e.target.value = '';
          }
        }}
      />

      <ViewfinderFooter
        timerSeconds={timerSeconds}
        onChangeTimer={onChangeTimer}
        isCapturing={isCapturing}
        isCameraReady={isCameraReady}
        shutterLabel={shutterLabel}
        onTriggerUpload={() => fileInputRef.current?.click()}
        onStartCapture={onStartCapture}
        onCancelCapture={onCancelCapture}
      />
    </section>
  );
}

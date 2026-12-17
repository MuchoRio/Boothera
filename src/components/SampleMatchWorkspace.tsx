import { useRef, useState } from 'react';
import { isWideZoom } from '../config/cameraOptics';
import { resolveFixedSamplePanelAspect } from '../config/sampleLibrary';
import { loadImageFileAsDataUrl } from '../engine/captureFrame';
import type { DeleteConfirmRequest } from '../engine/deleteConfirmPolicy';
import type { useCameraStream } from '../hooks/useCameraStream';
import type { SampleEffectOptions } from '../hooks/useStudioSettings';
import type { useSampleMatch } from '../hooks/useSampleMatch';
import type {
  FilterId, FilterPreset, FrameId, FramePreset,
  MotionClipDuration, MotionPlaybackStyle, PaperBackgroundConfig, StudioShootMode, TimerSeconds,
} from '../types/booth';
import type { SampleCategory } from '../types/sampleMatch';
import { PhotoCropModal } from './PhotoCropModal';
import { SampleMatchControls, type PoseSetupTabId } from './SampleMatchControls';
import { SampleMatchStage } from './SampleMatchStage';

type CropModalState =
  | { kind: 'shot'; slotIdx: number; url: string; aspect: number }
  | { kind: 'upload-pose'; label: string; url: string; category: SampleCategory; lockedAspect?: number }
  | { kind: 'edit-pose'; sampleId: string; label: string; url: string; isEdited: boolean; lockedAspect?: number }
  | null;

interface SampleMatchWorkspaceProps {
  sampleMatch: ReturnType<typeof useSampleMatch>;
  camera: ReturnType<typeof useCameraStream>;
  filterId: FilterId;
  filter: FilterPreset;
  effects: SampleEffectOptions;
  frameId: FrameId;
  frame: FramePreset;
  paperBackground: PaperBackgroundConfig;
  caption: string;
  showDateStamp: boolean;
  soundEnabled: boolean;
  mirror: boolean;
  cameraZoom: number;
  cameraBrightness: number;
  showCompositionGrid: boolean;
  timerSeconds: TimerSeconds;
  motionDuration: MotionClipDuration;
  motionStyle: MotionPlaybackStyle;
  onSelectFilter: (id: FilterId) => void;
  onChangeEffects: (next: SampleEffectOptions) => void;
  onSelectFrame: (id: FrameId) => void;
  onChangePaperBackground: React.Dispatch<React.SetStateAction<PaperBackgroundConfig>>;
  onUploadPaperImage: (file: File) => void;
  onClearPaperImage: () => void;
  onChangeCaption: (value: string) => void;
  onToggleDateStamp: () => void;
  onToggleMirror: () => void;
  onChangeZoom: (val: number) => void;
  onToggleGrid: () => void;
  onChangeTimer: (sec: TimerSeconds) => void;
  onChangeMotionDuration: (sec: MotionClipDuration) => void;
  onToggleMotionStyle: () => void;
  onOpenCamera: () => void;
  onOpenFrameGallery?: () => void;
  onSelectStudioMode?: (mode: StudioShootMode) => void;
  storageNotice?: string | null;
  onRequestDelete?: (req: DeleteConfirmRequest) => void;
}

export function SampleMatchWorkspace(props: SampleMatchWorkspaceProps) {
  const { sampleMatch, camera } = props;
  const [setupTab, setSetupTab] = useState<PoseSetupTabId>('layout');
  const [cropModal, setCropModal] = useState<CropModalState>(null);
  const controlsRef = useRef<HTMLDivElement | null>(null);

  const openStickersTab = () => {
    setSetupTab('stickers');
    window.requestAnimationFrame(() => {
      controlsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  };

  const confirmDeleteAction = (req: DeleteConfirmRequest) => (props.onRequestDelete ? props.onRequestDelete(req) : req.onConfirm());
  const requestClearUserShots = () => confirmDeleteAction({
    title: `Clear ${sampleMatch.filledCount} pose photo${sampleMatch.filledCount > 1 ? 's' : ''}?`,
    message: 'This removes all captured Pose Match photos from your current strip.',
    confirmLabel: 'Clear Photos',
    onConfirm: sampleMatch.clearUserShots,
  });
  const requestRetakeAll = () => confirmDeleteAction({
    title: `Retake all ${sampleMatch.filledCount} pose photos?`,
    message: 'Current Pose Match shots will be cleared before reopening the camera.',
    confirmLabel: 'Clear & Retake',
    onConfirm: () => { sampleMatch.retakeAll(); props.onOpenCamera(); },
  });

  const handleOpenPoseUpload = async (file: File, category: SampleCategory) => {
    try {
      const dataUrl = await loadImageFileAsDataUrl(file, 1400);
      setCropModal({
        kind: 'upload-pose',
        label: file.name.replace(/\.[^.]+$/, '') || 'Custom Pose',
        url: dataUrl,
        category,
        lockedAspect: resolveFixedSamplePanelAspect(sampleMatch.config.panelRatio) ?? undefined,
      });
    } catch {
      sampleMatch.uploadCustomSample(file, category);
    }
  };

  const handleEditActivePose = (pairIdx?: number) => {
    const targetIdx = typeof pairIdx === 'number' ? pairIdx : sampleMatch.activePairIndex;
    if (typeof pairIdx === 'number') sampleMatch.setActivePairIndex(pairIdx);
    const active = sampleMatch.pairSamples[targetIdx];
    if (!active) return;
    setCropModal({
      kind: 'edit-pose', sampleId: active.id, label: `${active.label} Edit`,
      url: active.originalUrl ?? active.url, isEdited: sampleMatch.isSampleEdited(active.id),
      lockedAspect: resolveFixedSamplePanelAspect(sampleMatch.config.panelRatio) ?? undefined,
    });
  };

  const activePoseSample = sampleMatch.pairSamples[sampleMatch.activePairIndex];
  const isActivePoseEdited = sampleMatch.isSampleEdited(activePoseSample?.id);

  return (
    <main className="mx-auto w-full max-w-[1120px] 2xl:max-w-[1200px] flex-1 px-4 pt-3 pb-12 sm:px-6 sm:pt-4">
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-6 space-y-4 lg:space-y-0">
        <div className="lg:sticky lg:top-4">
          <SampleMatchStage
          config={sampleMatch.config}
          pairSamples={sampleMatch.pairSamples}
          pairAspects={sampleMatch.pairAspects}
          userShots={sampleMatch.userShots}
          userSlotCount={sampleMatch.userSlotCount}
          filledCount={sampleMatch.filledCount}
          focusUserSlot={sampleMatch.focusUserSlot}
          selectedUserSlot={sampleMatch.selectedUserSlot}
          filter={props.filter}
          effects={props.effects}
          frame={props.frame}
          paperBackground={props.paperBackground}
          caption={props.caption}
          showDateStamp={props.showDateStamp}
          soundEnabled={props.soundEnabled}
          videoRef={camera.videoRef}
          stickers={sampleMatch.stickers}
          selectedStickerId={sampleMatch.selectedStickerId}
          cameraStatus={camera.status}
          cameraError={camera.errorMessage}
          devices={camera.devices}
          selectedDeviceId={camera.selectedDeviceId}
          isCameraOpen={sampleMatch.isCameraOpen}
          isCapturing={sampleMatch.isCapturing}
          isRecordingMotion={sampleMatch.isRecordingMotion}
          isExporting={sampleMatch.isExporting}
          exportingMotionFormat={sampleMatch.exportingMotionFormat}
          activeCountdown={sampleMatch.activeCountdown}
          flashActive={sampleMatch.flashActive}
          statusNotice={sampleMatch.statusNotice ?? props.storageNotice ?? null}
          mirror={props.mirror}
          cameraZoom={props.cameraZoom}
          cameraBrightness={props.cameraBrightness}
          hasHardwareWide={camera.hasHardwareWide}
          showCompositionGrid={props.showCompositionGrid}
          timerSeconds={props.timerSeconds}
          motionDuration={props.motionDuration}
          motionStyle={props.motionStyle}
          onStartCamera={() => camera.startCamera().catch(() => undefined)}
          onSwitchCamera={(deviceId) => camera.startCamera(deviceId).catch(() => undefined)}
          onReattachStream={camera.reattachStream}
          onOpenCamera={props.onOpenCamera}
          onCloseCamera={() => {
            sampleMatch.cancelCapture();
            sampleMatch.setSelectedUserSlot(null);
            sampleMatch.setIsCameraOpen(false);
          }}
          onStartCapture={sampleMatch.startCapture}
          onCancelCapture={sampleMatch.cancelCapture}
          onSelectUserSlot={(idx) => sampleMatch.setSelectedUserSlot(idx)}
          onToggleMirror={props.onToggleMirror}
          onChangeZoom={props.onChangeZoom}
          onToggleWideCam={() => props.onChangeZoom(isWideZoom(props.cameraZoom) ? 1 : 0.5)}
          onToggleGrid={props.onToggleGrid}
          onChangeTimer={props.onChangeTimer}
          onChangeMotionDuration={props.onChangeMotionDuration}
          onToggleMotionStyle={props.onToggleMotionStyle}
          onChangeCaptureMode={sampleMatch.setCaptureMode}
          onToggleOutputLayout={sampleMatch.toggleOutputLayout}
          onSwapPosition={sampleMatch.swapPosition}
          onSelectSticker={sampleMatch.setSelectedStickerId}
          onMoveSticker={sampleMatch.moveSticker}
          onOpenStickers={openStickersTab}
          onClearUserShots={requestClearUserShots}
          onRetakeSlot={(idx) => { sampleMatch.retakeSlot(idx); props.onOpenCamera(); }}
          onCropSlot={(idx) => {
            const shot = sampleMatch.userShots[idx];
            if (shot) {
              setCropModal({
                kind: 'shot',
                slotIdx: idx,
                url: shot.originalUrl ?? shot.dataUrl,
                aspect: sampleMatch.pairAspects[idx] ?? 4 / 3,
              });
            }
          }}
          onRetakeAll={requestRetakeAll}
          onUploadUserPhotos={(files) => sampleMatch.uploadUserPhotos(files)}
          onDownloadPng={sampleMatch.downloadPng}
          onDownloadMotion={sampleMatch.downloadMotion}
          onEditPosePair={handleEditActivePose}
        />
        </div>

        <div ref={controlsRef} className="lg:sticky lg:top-4">
          <SampleMatchControls
            config={sampleMatch.config}
            samples={sampleMatch.allSamples}
            activeTab={setupTab}
            onChangeTab={setSetupTab}
            filledCount={sampleMatch.filledCount}
            stickerEditor={{
              stickers: sampleMatch.stickers,
              selectedStickerId: sampleMatch.selectedStickerId,
              onAddSticker: sampleMatch.addSticker,
              onUpdateSticker: sampleMatch.updateSticker,
              onRemoveSticker: sampleMatch.removeSticker,
              onClearStickers: sampleMatch.clearStickers,
            }}
            activePairIndex={sampleMatch.activePairIndex}
            activePairSampleId={sampleMatch.pairSamples[sampleMatch.activePairIndex]?.id ?? sampleMatch.config.sampleId}
            filterId={props.filterId}
            effects={props.effects}
            frameId={props.frameId}
            frame={props.frame}
            paperBackground={props.paperBackground}
            caption={props.caption}
            showDateStamp={props.showDateStamp}
            timerSeconds={props.timerSeconds}
            onSelectPairIndex={sampleMatch.setActivePairIndex}
            onSelectSample={sampleMatch.setSampleId}
            onApplyPosePack={sampleMatch.applySamplePosePack}
            onShuffleAllPairs={sampleMatch.shuffleAllPairs}
            onUploadCustomSample={sampleMatch.uploadCustomSample} onUploadPoseFile={handleOpenPoseUpload}
            onEditActivePose={() => handleEditActivePose()} isActivePoseEdited={isActivePoseEdited}
            onResetActivePose={() => activePoseSample && sampleMatch.resetPoseCropOverride(activePoseSample.id)}
            onRemoveCustomSample={sampleMatch.removeCustomSample}
            onChangePosition={sampleMatch.setSamplePosition} onChangeOutputLayout={sampleMatch.setOutputLayout}
            onChangeFrameStyle={sampleMatch.setFrameStyle} onChangePairCount={sampleMatch.setPairCount}
            onChangePanelRatio={sampleMatch.setPanelRatio} onChangePoseFit={sampleMatch.setPoseFit}
            onChangeCaptureMode={sampleMatch.setCaptureMode}
            onChangeTimer={props.onChangeTimer}
            onChangeFilterOnlyUser={sampleMatch.setFilterOnlyUser}
            onSelectFilter={props.onSelectFilter}
            onChangeEffects={props.onChangeEffects}
            onChangeCutStyle={sampleMatch.setCutStyle}
            onChangeCutStyleOnlyUser={sampleMatch.setCutStyleOnlyUser}
            onSelectFrame={props.onSelectFrame}
            onChangePaperBackground={props.onChangePaperBackground}
            onUploadPaperImage={props.onUploadPaperImage}
            onClearPaperImage={props.onClearPaperImage}
            onOpenFrameGallery={props.onOpenFrameGallery}
            onSelectStudioMode={props.onSelectStudioMode}
            onChangeCaption={props.onChangeCaption}
            onToggleDateStamp={props.onToggleDateStamp}
          />
        </div>
      </div>

      <p className="font-mono-tabular mt-5 text-center text-[11px]" style={{ color: 'var(--hb-muted)' }}>
        boothera · match the pose. print the era.
      </p>

      {cropModal && (
        <PhotoCropModal
          open
          title={cropModal.kind === 'shot' ? `Crop Pair 0${cropModal.slotIdx + 1}` : `Edit Pose Shape · ${cropModal.label}`}
          imageUrl={cropModal.url}
          lockedAspect={cropModal.kind === 'shot' ? cropModal.aspect : cropModal.lockedAspect}
          hasMotionClip={cropModal.kind === 'shot' && Boolean(sampleMatch.userShots[cropModal.slotIdx]?.motionFrames && sampleMatch.userShots[cropModal.slotIdx]!.motionFrames!.length > 1)}
          confirmLabel={cropModal.kind === 'shot' ? 'Apply Crop' : 'Use Pose'}
          onResetOriginal={cropModal.kind === 'edit-pose' && cropModal.isEdited ? () => { sampleMatch.resetPoseCropOverride(cropModal.sampleId); setCropModal(null); } : undefined}
          onCancel={() => setCropModal(null)}
          onConfirm={(res) => {
            if (cropModal.kind === 'shot') sampleMatch.replaceUserShot(cropModal.slotIdx, res.dataUrl);
            else if (cropModal.kind === 'edit-pose') sampleMatch.savePoseCropOverride(cropModal.sampleId, res.dataUrl);
            else sampleMatch.addEditedCustomSample(cropModal.label, res.dataUrl, cropModal.category, undefined, cropModal.url);
            setCropModal(null);
          }}
        />
      )}
    </main>
  );
}

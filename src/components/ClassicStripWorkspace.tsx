import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { stepCameraZoom } from '../config/cameraOptics';
import { resolveEffectiveLayout } from '../config/printWindowConfig';
import { hasCustomFilterOverrides, hasCustomOverlayOverrides } from '../config/slotStyleOverrides';
import { computeStripGeometry, getSlotAspect } from '../engine/layoutMath';
import { useBoothSession } from '../hooks/useBoothSession';
import type { useCameraStream } from '../hooks/useCameraStream';
import type { GalleryFrameSelection, SplitMode, StudioShootMode } from '../types/booth';
import { FloatingStudioDock, StudioOptionPanel, type DockSheetId } from './FloatingStudioDock';
import { PhotoCropModal } from './PhotoCropModal';
import { StripEditSheet } from './StripEditSheet';
import { StripPreviewPanel } from './StripPreviewPanel';

interface ClassicStripWorkspaceProps {
  camera: ReturnType<typeof useCameraStream>;
  splitMode: SplitMode;
  soundEnabled: boolean;
  onSplitModeChange?: (mode: SplitMode) => void;
  onEnsureCameraStream: () => void;
  onFilledCountChange: (count: number) => void;
  onCameraOpenChange?: (open: boolean) => void;
  registerControls?: (controls: { cancelCapture: () => void; closeCamera: () => void }) => void;
  pendingGallerySelection?: GalleryFrameSelection | null;
  onOpenFrameGallery?: () => void;
  onSelectStudioMode?: (mode: StudioShootMode) => void;
  openLayoutNonce?: number;
}

export default function ClassicStripWorkspace({
  camera,
  splitMode,
  soundEnabled,
  onSplitModeChange,
  onEnsureCameraStream,
  onFilledCountChange,
  onCameraOpenChange,
  registerControls,
  pendingGallerySelection,
  onOpenFrameGallery,
  onSelectStudioMode,
  openLayoutNonce = 0,
}: ClassicStripWorkspaceProps) {
  const session = useBoothSession(camera.videoRef, splitMode, camera.hasHardwareWide);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [cameraViewMode, setCameraViewMode] = useState<'hybrid' | 'slot'>('hybrid');
  const [selectedSlotIndex, setSelectedSlotIndex] = useState<number | null>(null);
  const [activeSheet, setActiveSheet] = useState<DockSheetId | 'strip-edit' | null>(openLayoutNonce > 0 ? 'layout' : null);
  const [cropSlotIndex, setCropSlotIndex] = useState<number | null>(null);
  const [replaySignal, setReplaySignal] = useState(0);
  const prevCapturingRef = useRef<boolean>(session.isCapturing);
  const lastGalleryNonceRef = useRef<number>(0);
  const lastLayoutNonceRef = useRef<number>(openLayoutNonce);

  useEffect(() => {
    if (openLayoutNonce > 0 && openLayoutNonce !== lastLayoutNonceRef.current) {
      lastLayoutNonceRef.current = openLayoutNonce;
      setActiveSheet('layout');
    }
  }, [openLayoutNonce]);

  useEffect(() => {
    if (!session.hydrated || !pendingGallerySelection) return;
    if (pendingGallerySelection.nonce === lastGalleryNonceRef.current) return;
    lastGalleryNonceRef.current = pendingGallerySelection.nonce;
    session.applyGallerySelection(pendingGallerySelection);
  }, [pendingGallerySelection, session]);

  useEffect(() => {
    if (session.hydrated && session.splitMode !== splitMode) session.setSplitMode(splitMode);
  }, [session.hydrated, session.setSplitMode, session.splitMode, splitMode]);

  useEffect(() => {
    if (session.soundEnabled !== soundEnabled) session.setSoundEnabled(soundEnabled);
  }, [session.setSoundEnabled, session.soundEnabled, soundEnabled]);

  useEffect(() => {
    if (session.hydrated) onFilledCountChange(session.filledCount);
  }, [onFilledCountChange, session.filledCount, session.hydrated]);

  useEffect(() => {
    onCameraOpenChange?.(isCameraOpen);
  }, [isCameraOpen, onCameraOpenChange]);

  useEffect(() => {
    if (isCameraOpen && camera.status === 'ready') camera.applyZoomMode(session.cameraZoom).catch(() => undefined);
  }, [camera.applyZoomMode, camera.status, isCameraOpen, session.cameraZoom]);

  useEffect(() => {
    registerControls?.({
      cancelCapture: session.cancelCapture,
      closeCamera: () => { setIsCameraOpen(false); setActiveSheet(null); },
    });
  }, [registerControls, session.cancelCapture]);

  const effectiveLayout = useMemo(
    () => resolveEffectiveLayout(session.layout, session.effects.printWindow, session.splitMode, session.frameConfig.paperBackground, session.frameConfig.frameId),
    [session.effects.printWindow, session.frameConfig.frameId, session.frameConfig.paperBackground, session.layout, session.splitMode],
  );
  const cutGeometry = useMemo(() => computeStripGeometry(effectiveLayout, 1, session.splitMode), [effectiveLayout, session.splitMode]);

  useEffect(() => {
    if (prevCapturingRef.current && !session.isCapturing && session.filledCount > 0) {
      setIsCameraOpen(false);
      setSelectedSlotIndex(null);
    }
    prevCapturingRef.current = session.isCapturing;
  }, [session.filledCount, session.isCapturing]);

  useEffect(() => {
    setSelectedSlotIndex(null);
  }, [session.layoutId, session.splitMode]);

  const rawFocus = session.activeSlotIndex ?? selectedSlotIndex ?? session.nextTargetIndex;
  const focusSlot = Math.min(Math.max(0, session.totalSlots - 1), rawFocus);

  const openCameraView = (targetIdx?: number) => {
    setActiveSheet((prev) => (prev === 'strip-edit' ? null : prev));
    if (typeof targetIdx === 'number') setSelectedSlotIndex(targetIdx);
    setIsCameraOpen(true);
    onEnsureCameraStream();
  };

  const handleStartCapture = useCallback(() => {
    if (selectedSlotIndex !== null && selectedSlotIndex < session.totalSlots) {
      const target = selectedSlotIndex;
      setSelectedSlotIndex(null);
      session.retakeSlot(target);
      return;
    }
    session.startAutoSession();
  }, [selectedSlotIndex, session]);

  const classicKeyStateRef = useRef({
    cameraStatus: camera.status,
    isCapturing: session.isCapturing,
    cancelCapture: session.cancelCapture,
    handleStartCapture,
    cameraZoom: session.cameraZoom,
    setCameraZoom: session.setCameraZoom,
  });
  classicKeyStateRef.current = {
    cameraStatus: camera.status, isCapturing: session.isCapturing, cancelCapture: session.cancelCapture,
    handleStartCapture, cameraZoom: session.cameraZoom, setCameraZoom: session.setCameraZoom,
  };

  useEffect(() => {
    if (!isCameraOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement as HTMLElement | null;
      const tag = activeEl?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON' || tag === 'A' ||
        activeEl?.isContentEditable || activeEl?.getAttribute('role') === 'button' || activeEl?.closest('button, a, [role="button"]')) return;
      const cur = classicKeyStateRef.current;
      if (e.code === 'Space') {
        e.preventDefault();
        if (cur.isCapturing) cur.cancelCapture();
        else if (cur.cameraStatus === 'ready') cur.handleStartCapture();
      } else if (e.key === '+' || e.key === '=') cur.setCameraZoom(stepCameraZoom(cur.cameraZoom, 1));
      else if (e.key === '-' || e.key === '_') cur.setCameraZoom(stepCameraZoom(cur.cameraZoom, -1));
      else if (e.key === '0') cur.setCameraZoom(1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCameraOpen]);

  return (
    <>
      <main className={`mx-auto w-full max-w-[680px] 2xl:max-w-[740px] flex-1 px-4 pt-3 sm:px-6 sm:pt-4 ${
        activeSheet !== null ? 'pb-[42dvh] lg:max-w-[1120px] 2xl:max-w-[1200px] lg:pb-24' : 'pb-24'
      }`}>
        <div className={activeSheet !== null ? 'lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-6' : ''}>
          <div className={activeSheet !== null ? 'lg:sticky lg:top-4' : ''}>
            <StripPreviewPanel
              shots={session.shots} layout={session.layout} splitMode={session.splitMode} filter={session.filter}
              styleOverrides={session.frameConfig.styleOverrides} frame={session.frameConfig.resolvedFrame}
              paperBackground={session.frameConfig.paperBackground} frameOverlay={session.frameConfig.frameOverlay}
              cutPoseIds={session.cutPoseIds} bakePoseOverlay={session.frameConfig.bakePoseOverlay} effects={session.effects}
              stickers={session.stickers} selectedStickerId={session.selectedStickerId} caption={session.caption}
              showDateStamp={session.showDateStamp} soundEnabled={session.soundEnabled} filledCount={session.filledCount}
              canUndo={session.canUndo} isCapturing={session.isCapturing} isExporting={session.isExporting}
              exportingMotionFormat={session.exportingMotionFormat} motionStyle={session.motionStyle}
              onToggleMotionStyle={() => session.setMotionStyle((p) => (p === 'boomerang' ? 'loop' : 'boomerang'))}
              onDownloadMotion={session.downloadMotion}
              statusNotice={session.statusNotice} replaySignal={replaySignal} isEditStripOpen={activeSheet === 'strip-edit'}
              hasStripDecor={session.stickers.length > 0}
              onToggleEditStrip={() => setActiveSheet((prev) => (prev === 'strip-edit' ? null : 'strip-edit'))}
              onSelectSticker={session.setSelectedStickerId} onMoveSticker={session.moveSticker} onChangeEffects={session.setEffects}
              onUndo={session.undoLastChange} onResetSession={session.resetSession} onDownloadStrip={session.downloadStrip}
              onOpenCamera={() => openCameraView()} onUploadFiles={(files) => session.uploadFiles(files)}
              inlineCamera={{
                isOpen: isCameraOpen, viewMode: cameraViewMode,
                onToggleViewMode: () => setCameraViewMode((prev) => (prev === 'hybrid' ? 'slot' : 'hybrid')),
                onClose: () => { session.cancelCapture(); setSelectedSlotIndex(null); setIsCameraOpen(false); },
                videoRef: camera.videoRef, cameraStatus: camera.status, cameraError: camera.errorMessage,
                devices: camera.devices, selectedDeviceId: camera.selectedDeviceId, onStartCamera: camera.startCamera,
                onReattachStream: camera.reattachStream, mirror: session.mirror, onToggleMirror: () => session.setMirror((p) => !p),
                cameraZoom: session.cameraZoom, hasHardwareWide: camera.hasHardwareWide, onChangeCameraZoom: session.setCameraZoom,
                cameraBrightness: session.cameraBrightness, onChangeCameraBrightness: session.setCameraBrightness,
                showCompositionGrid: session.showCompositionGrid, onToggleCompositionGrid: () => session.setShowCompositionGrid((p) => !p),
                captureSide: session.captureSide,
                onChangeCaptureSide: (side) => { setSelectedSlotIndex(null); session.setCaptureSide(side); },
                showSplitLine: session.showSplitLine, onToggleSplitLine: () => session.setShowSplitLine((p) => !p),
                ghostOverlay: session.ghostOverlay, onToggleGhostOverlay: () => session.setGhostOverlay((p) => !p),
                ghostOpacity: session.ghostOpacity, onChangeGhostOpacity: session.setGhostOpacity,
                ghostFlip: session.ghostFlip, onToggleGhostFlip: () => session.setGhostFlip((p) => !p),
                showIdeaCard: session.frameConfig.poseCustomization.showIdeaCard,
                customRefImageUrl: session.frameConfig.poseCustomization.customRefImageUrl,
                onCycleCutPose: (cutIdx, delta) => session.frameConfig.cycleCutPose(session.splitMode, cutIdx, delta),
                onToggleIdeaCard: session.frameConfig.toggleIdeaCard, onClearPoseRefImage: session.frameConfig.clearPoseRefImage,
                timerSeconds: session.timerSeconds, onChangeTimer: session.setTimerSeconds,
                motionDuration: session.motionDuration, onChangeMotionDuration: session.setMotionDuration,
                isRecordingMotion: session.isRecordingMotion, activeCountdown: session.activeCountdown,
                focusSlot, isSlotTargeted: selectedSlotIndex !== null && selectedSlotIndex < session.totalSlots,
                onSelectSlot: (idx) => setSelectedSlotIndex(idx), flashActive: session.flashActive,
                onStartCapture: handleStartCapture, onCancelCapture: session.cancelCapture,
              }}
            />
          </div>

          {activeSheet !== null && (
            <div className="lg:sticky lg:top-4">
              <StudioOptionPanel
                activeSheet={activeSheet === 'strip-edit' ? null : activeSheet}
                onCloseSheet={() => setActiveSheet(null)}
                layoutId={session.layoutId} onSelectLayout={session.setLayoutId}
                slotCount={session.layout.slotCount} splitMode={session.splitMode}
                onChangeSplitMode={(mode) => { session.setSplitMode(mode); onSplitModeChange?.(mode); }}
                filterId={session.filterId} onSelectFilter={session.setFilterId}
                effects={session.effects} onChangeEffects={session.setEffects} frameConfig={session.frameConfig}
                onOpenFrameGallery={onOpenFrameGallery} onSelectStudioMode={onSelectStudioMode}
              />
              <StripEditSheet
                open={activeSheet === 'strip-edit'}
                onClose={() => setActiveSheet(null)}
                splitMode={session.splitMode}
                stickers={session.stickers} selectedStickerId={session.selectedStickerId}
                onAddSticker={session.addSticker} onUpdateSticker={session.updateSticker}
                onRemoveSticker={session.removeSticker} onClearStickers={session.clearStickers}
                caption={session.caption} onChangeCaption={session.setCaption}
                showDateStamp={session.showDateStamp} onToggleDateStamp={() => session.setShowDateStamp((prev) => !prev)}
                cuts={cutGeometry.cuts} slots={cutGeometry.slots} shots={session.shots}
                isCameraReady={camera.status === 'ready'} isCapturing={session.isCapturing}
                activeSlotIndex={session.activeSlotIndex}
                onRetakeSlot={(idx) => { setActiveSheet(null); openCameraView(idx); session.retakeSlot(idx); }}
                onReplaceSlotFile={(slotIndex, files) => session.uploadFiles(files, slotIndex)}
                onCropSlot={(idx) => setCropSlotIndex(idx)}
                onClearSlot={session.clearSlot} onSwapCut={session.swapCut}
                filledCount={session.filledCount}
                onReplayDelivery={() => { setActiveSheet(null); setIsCameraOpen(false); setReplaySignal((n) => n + 1); }}
              />
            </div>
          )}
        </div>

        <p className="font-mono-tabular mt-5 text-center text-[11px]" style={{ color: 'var(--hb-muted)' }}>
          boothera · match the pose. print the era.
        </p>
      </main>

      <FloatingStudioDock
        activeSheet={activeSheet === 'strip-edit' ? null : activeSheet}
        onToggleSheet={(sheet) => setActiveSheet((prev) => (prev === sheet ? null : sheet))}
        layoutCustomActive={session.frameConfig.paperBackground.mode !== 'preset'}
        filterCustomActive={
          session.filterId !== 'original' || hasCustomFilterOverrides(session.frameConfig.slotFilterOverrides) ||
          session.effects.moodLight.enabled || session.effects.printWindow.enabled
        }
        poseCustomActive={session.frameConfig.frameOverlay !== 'none' || hasCustomOverlayOverrides(session.frameConfig.cutOverlayOverrides)}
        isStickersOpen={activeSheet === 'strip-edit'}
        onToggleStickers={() => setActiveSheet((prev) => (prev === 'strip-edit' ? null : 'strip-edit'))}
        stickerCount={session.stickers.length}
        canEditStickers={session.filledCount > 0}
      />

      {cropSlotIndex !== null && session.shots[cropSlotIndex] && (
        <PhotoCropModal
          open
          title={`Crop Cut ${cutGeometry.slots[cropSlotIndex]?.label ?? cropSlotIndex + 1}`}
          imageUrl={session.shots[cropSlotIndex]!.originalUrl ?? session.shots[cropSlotIndex]!.dataUrl}
          lockedAspect={getSlotAspect(effectiveLayout, session.splitMode)}
          hasMotionClip={Boolean(session.shots[cropSlotIndex]!.motionFrames && session.shots[cropSlotIndex]!.motionFrames!.length > 1)}
          onCancel={() => setCropSlotIndex(null)}
          onConfirm={(res) => {
            session.replaceSlotShot(cropSlotIndex, res.dataUrl);
            setCropSlotIndex(null);
          }}
        />
      )}
    </>
  );
}

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { stepCameraZoom } from '../config/cameraOptics';
import { isStripSeamless } from '../config/effectTargets';
import { getFrameGalleryTemplate } from '../config/frameGallery';
import { resolveEffectiveLayout } from '../config/printWindowConfig';
import { computeStripGeometry, getSlotAspect } from '../engine/layoutMath';
import type { DeleteConfirmRequest } from '../engine/deleteConfirmPolicy';
import { useBoothSession } from '../hooks/useBoothSession';
import type { useCameraStream } from '../hooks/useCameraStream';
import type { FaceArFilterId, GalleryFrameSelection, SplitMode, StudioShootMode } from '../types/booth';
import { ClassicStripControls, type ClassicSetupTabId } from './ClassicStripControls';
import { PhotoCropModal } from './PhotoCropModal';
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
  faceArFilter?: FaceArFilterId;
  onChangeFaceArFilter?: (next: FaceArFilterId) => void;
  onRequestDelete?: (req: DeleteConfirmRequest) => void;
}

export default function ClassicStripWorkspace({
  camera, splitMode, soundEnabled, onSplitModeChange, onEnsureCameraStream,
  onFilledCountChange, onCameraOpenChange, registerControls, pendingGallerySelection,
  onOpenFrameGallery, onSelectStudioMode, openLayoutNonce = 0,
  faceArFilter = 'none', onChangeFaceArFilter, onRequestDelete,
}: ClassicStripWorkspaceProps) {
  const session = useBoothSession(camera.videoRef, splitMode, camera.hasHardwareWide, faceArFilter);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [cameraViewMode, setCameraViewMode] = useState<'hybrid' | 'slot'>('hybrid');
  const [selectedSlotIndex, setSelectedSlotIndex] = useState<number | null>(null);
  const [setupTab, setSetupTab] = useState<ClassicSetupTabId>('layout');
  const [cropSlotIndex, setCropSlotIndex] = useState<number | null>(null);
  const [replaySignal, setReplaySignal] = useState(0);
  const controlsRef = useRef<HTMLDivElement | null>(null);
  const lastGalleryNonceRef = useRef<number>(0);
  const lastLayoutNonceRef = useRef<number>(openLayoutNonce);

  useEffect(() => {
    if (openLayoutNonce > 0 && openLayoutNonce !== lastLayoutNonceRef.current) {
      lastLayoutNonceRef.current = openLayoutNonce;
      setSetupTab('layout');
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
    if (isCameraOpen && camera.status === 'ready') {
      const id = window.requestAnimationFrame(() => camera.reattachStream());
      return () => window.cancelAnimationFrame(id);
    }
    return undefined;
  }, [camera.reattachStream, camera.status, cameraViewMode, isCameraOpen]);

  useEffect(() => {
    registerControls?.({
      cancelCapture: session.cancelCapture,
      closeCamera: () => setIsCameraOpen(false),
    });
  }, [registerControls, session.cancelCapture]);

  const effectiveLayout = useMemo(
    () => resolveEffectiveLayout(session.layout, session.effects.printWindow, session.splitMode, session.frameConfig.paperBackground, session.frameConfig.frameId),
    [session.effects.printWindow, session.frameConfig.frameId, session.frameConfig.paperBackground, session.layout, session.splitMode],
  );
  const isSeamless = isStripSeamless(session.layout.id, session.frameConfig.paperBackground, session.frameConfig.frameId);
  const activeTemplate = isSeamless ? null : getFrameGalleryTemplate(session.frameConfig.paperBackground.frameTemplateId);
  const cutGeometry = useMemo(
    () => computeStripGeometry(effectiveLayout, 1, session.splitMode, activeTemplate?.collageSlots),
    [activeTemplate?.collageSlots, effectiveLayout, session.splitMode],
  );

  useEffect(() => {
    setSelectedSlotIndex(null);
  }, [session.layoutId, session.splitMode]);

  const rawFocus = session.activeSlotIndex ?? selectedSlotIndex ?? session.nextTargetIndex;
  const focusSlot = Math.min(Math.max(0, session.totalSlots - 1), rawFocus);

  const hasIllustratedFrame = !isSeamless && Boolean(
    session.frameConfig.paperBackground.frameTemplateId || session.frameConfig.paperBackground.customFrameOverlayUrl,
  );
  const openCameraView = (targetIdx?: number) => {
    if (hasIllustratedFrame) setCameraViewMode('slot');
    if (typeof targetIdx === 'number') setSelectedSlotIndex(targetIdx);
    setIsCameraOpen(true);
    onEnsureCameraStream();
  };

  const openStickersTab = () => {
    setSetupTab('stickers');
    window.requestAnimationFrame(() => {
      controlsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  };

  const confirmDeleteAction = (req: DeleteConfirmRequest) => (onRequestDelete ? onRequestDelete(req) : req.onConfirm());
  const requestResetSession = () => confirmDeleteAction({
    title: `Clear ${session.filledCount} captured photo${session.filledCount > 1 ? 's' : ''}?`,
    message: 'This clears your current strip shots. You can still press Undo right after.',
    confirmLabel: 'Clear Photos',
    onConfirm: session.resetSession,
  });
  const requestClearSlot = (idx: number) => confirmDeleteAction({
    title: `Remove photo in Cut ${cutGeometry.slots[idx]?.label ?? String(idx + 1)}?`,
    message: 'Only this frame slot will be cleared. Other captured photos stay untouched.',
    confirmLabel: 'Remove Photo',
    onConfirm: () => session.clearSlot(idx),
  });

  const handleStartCapture = useCallback(async () => {
    if (selectedSlotIndex !== null && selectedSlotIndex < session.totalSlots) {
      const target = selectedSlotIndex;
      setSelectedSlotIndex(null);
      if (await session.retakeSlot(target)) setIsCameraOpen(false);
      return;
    }
    if (await session.startAutoSession()) {
      setIsCameraOpen(false);
      setSelectedSlotIndex(null);
    }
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
      <main className="mx-auto w-full max-w-[1120px] 2xl:max-w-[1200px] flex-1 px-4 pt-3 pb-12 sm:px-6 sm:pt-4">
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-6 space-y-4 lg:space-y-0">
          <div className="lg:sticky lg:top-4">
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
              statusNotice={session.statusNotice} replaySignal={replaySignal} onToggleEditStrip={openStickersTab}
              onSelectSticker={session.setSelectedStickerId} onMoveSticker={session.moveSticker} onChangeEffects={session.setEffects}
              onUndo={session.undoLastChange} onResetSession={requestResetSession} onDownloadStrip={session.downloadStrip}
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
                captureMode: session.captureMode, onChangeCaptureMode: session.setCaptureMode,
                faceArFilter, onChangeFaceArFilter: (next) => onChangeFaceArFilter?.(next),
                motionDuration: session.motionDuration, onChangeMotionDuration: session.setMotionDuration,
                isRecordingMotion: session.isRecordingMotion, activeCountdown: session.activeCountdown,
                focusSlot, isSlotTargeted: selectedSlotIndex !== null && selectedSlotIndex < session.totalSlots,
                onSelectSlot: (idx) => setSelectedSlotIndex(idx), flashActive: session.flashActive,
                onStartCapture: handleStartCapture, onCancelCapture: session.cancelCapture,
              }}
            />
          </div>

          <div ref={controlsRef} className="lg:sticky lg:top-4">
            <ClassicStripControls
              activeTab={setupTab} onChangeTab={setSetupTab}
              layoutId={session.layoutId} onSelectLayout={session.setLayoutId}
              slotCount={session.layout.slotCount} splitMode={session.splitMode}
              onUseWideSingle={() => { session.setLayoutId('1cut'); session.setSplitMode('full'); onSplitModeChange?.('full'); }}
              filterId={session.filterId} onSelectFilter={session.setFilterId}
              faceArFilter={faceArFilter} onChangeFaceArFilter={(next) => onChangeFaceArFilter?.(next)}
              effects={session.effects} onChangeEffects={session.setEffects} frameConfig={session.frameConfig}
              caption={session.caption} onChangeCaption={session.setCaption}
              showDateStamp={session.showDateStamp} onToggleDateStamp={() => session.setShowDateStamp((prev) => !prev)}
              stickers={session.stickers} selectedStickerId={session.selectedStickerId}
              onAddSticker={session.addSticker} onUpdateSticker={session.updateSticker}
              onRemoveSticker={session.removeSticker} onClearStickers={session.clearStickers}
              cuts={cutGeometry.cuts} slots={cutGeometry.slots} shots={session.shots}
              isCameraReady={camera.status === 'ready'} isCapturing={session.isCapturing}
              activeSlotIndex={session.activeSlotIndex} filledCount={session.filledCount}
              onRetakeSlot={(idx) => (isCameraOpen && camera.status === 'ready'
                ? session.retakeSlot(idx).then((ok) => { if (ok) { setIsCameraOpen(false); setSelectedSlotIndex(null); } })
                : openCameraView(idx))}
              onReplaceSlotFile={(slotIndex, files) => session.uploadFiles(files, slotIndex)}
              onCropSlot={(idx) => setCropSlotIndex(idx)} onClearSlot={requestClearSlot} onSwapCut={session.swapCut}
              onReplayDelivery={() => { setIsCameraOpen(false); setReplaySignal((n) => n + 1); }}
              onOpenFrameGallery={onOpenFrameGallery} onSelectStudioMode={onSelectStudioMode}
            />
          </div>
        </div>
        <p className="font-mono-tabular mt-5 text-center text-[11px]" style={{ color: 'var(--hb-muted)' }}>boothera · match the pose. print the era.</p>
      </main>

      {cropSlotIndex !== null && session.shots[cropSlotIndex] && (
        <PhotoCropModal
          open title={`Crop Cut ${cutGeometry.slots[cropSlotIndex]?.label ?? cropSlotIndex + 1}`}
          imageUrl={session.shots[cropSlotIndex]!.originalUrl ?? session.shots[cropSlotIndex]!.dataUrl}
          lockedAspect={(() => { const cs = cutGeometry.slots[cropSlotIndex]; return cs && cs.height > 0 ? cs.width / cs.height : getSlotAspect(effectiveLayout, session.splitMode); })()}
          hasMotionClip={Boolean(session.shots[cropSlotIndex]!.motionFrames && session.shots[cropSlotIndex]!.motionFrames!.length > 1)}
          onCancel={() => setCropSlotIndex(null)}
          onConfirm={(res) => { session.replaceSlotShot(cropSlotIndex, res.dataUrl); setCropSlotIndex(null); }}
        />
      )}
    </>
  );
}

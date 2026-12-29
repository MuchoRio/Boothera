import { Suspense, startTransition, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { stepCameraZoom } from './config/cameraOptics';
import { FEATURE_FLAGS } from './config/featureFlags';
import { BoothHeader } from './components/BoothHeader';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { ExportSaveModal } from './components/ExportSaveModal';
import { WelcomeCover } from './components/WelcomeCover';
import { STUDIO_STORAGE_KEYS, storageGet } from './engine/studioStorage';
import { useCameraStream } from './hooks/useCameraStream';
import { useDebouncedStorage } from './hooks/useDebouncedStorage';
import { useDeleteConfirm } from './hooks/useDeleteConfirm';
import { useSampleMatch } from './hooks/useSampleMatch';
import {
  ClassicStripWorkspace,
  FrameGalleryView,
  SampleMatchWorkspace,
  usePreloadStudioChunks,
} from './hooks/useStudioRouteChunks';
import { useStudioSettings } from './hooks/useStudioSettings';
import { useTheme } from './hooks/useTheme';
import type { CapturedShot, GalleryFrameSelection, SplitMode, StudioShootMode } from './types/booth';

interface PersistedAppMode {
  hasEnteredBooth?: boolean;
  activeMode?: 'pose' | SplitMode;
  hasPoseShots?: boolean;
  hasClassicShots?: boolean;
}

export function App() {
  const { theme, toggleTheme, palette, setPalette } = useTheme();
  const camera = useCameraStream();
  const studio = useStudioSettings();
  const deleteConfirm = useDeleteConfirm();
  const sampleMatch = useSampleMatch(camera.videoRef, {
    filter: studio.filter, effects: studio.sampleEffects, frame: studio.frame,
    paperBackground: studio.paperBackground, caption: studio.caption, showDateStamp: studio.showDateStamp,
    mirror: studio.mirror, cameraZoom: studio.cameraZoom, cameraBrightness: studio.cameraBrightness,
    hasHardwareWide: camera.hasHardwareWide, faceArFilter: studio.faceArFilter, timerSeconds: studio.timerSeconds, soundEnabled: studio.soundEnabled,
    motionDuration: studio.motionDuration, motionStyle: studio.motionStyle,
  });
  const [appModeHydrated, setAppModeHydrated] = useState(false);
  const [hasEnteredBooth, setHasEnteredBooth] = useState(false);
  const [isFrameGallery, setIsFrameGallery] = useState(false);
  const [classicLayoutNonce, setClassicLayoutNonce] = useState(0);
  const [pendingGallerySelection, setPendingGallerySelection] = useState<GalleryFrameSelection | null>(null);
  const [classicFilledCount, setClassicFilledCount] = useState(0);
  const [classicHasShotsPersisted, setClassicHasShotsPersisted] = useState(false);
  const [classicCameraOpen, setClassicCameraOpen] = useState(false);
  const classicControlsRef = useRef<{ cancelCapture: () => void; closeCamera: () => void } | null>(null);
  const isLiveCameraOpen = !isFrameGallery && (sampleMatch.enabled ? sampleMatch.isCameraOpen : classicCameraOpen);
  const prevLiveCameraOpenRef = useRef<boolean>(false);
  usePreloadStudioChunks(hasEnteredBooth);

  useEffect(() => {
    let active = true;
    Promise.all([
      storageGet<PersistedAppMode>(STUDIO_STORAGE_KEYS.appMode),
      storageGet<{ userShots?: Array<CapturedShot | null> }>(STUDIO_STORAGE_KEYS.poseSession),
      storageGet<{ shots?: Array<CapturedShot | null>; splitMode?: SplitMode }>(STUDIO_STORAGE_KEYS.classicSession),
    ]).then(([savedMode, savedPose, savedClassic]) => {
      if (!active) return;
      const poseHasShots = Boolean(savedMode?.hasPoseShots) || Boolean(savedPose?.userShots?.some(Boolean));
      const classicHasShots = Boolean(savedMode?.hasClassicShots) || Boolean(savedClassic?.shots?.some(Boolean));
      setClassicHasShotsPersisted(classicHasShots);
      const activeMode = savedMode?.activeMode;
      if (activeMode === 'pose') {
        sampleMatch.setEnabled(true);
      } else if (activeMode === 'full' || activeMode === 'half') {
        sampleMatch.setEnabled(false);
        studio.setSplitMode(activeMode);
      } else if (classicHasShots && !poseHasShots) {
        sampleMatch.setEnabled(false);
        if (savedClassic?.splitMode) studio.setSplitMode(savedClassic.splitMode);
      }
      if (savedMode?.hasEnteredBooth || poseHasShots || classicHasShots) {
        setHasEnteredBooth(true);
      }
      setAppModeHydrated(true);
    });
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const persistedAppMode = useMemo<PersistedAppMode>(() => ({
    hasEnteredBooth,
    activeMode: sampleMatch.enabled ? 'pose' : studio.splitMode,
    hasPoseShots: sampleMatch.hydrated ? sampleMatch.filledCount > 0 : undefined,
    hasClassicShots: classicHasShotsPersisted,
  }), [classicHasShotsPersisted, hasEnteredBooth, sampleMatch.enabled, sampleMatch.filledCount, sampleMatch.hydrated, studio.splitMode]);
  useDebouncedStorage(STUDIO_STORAGE_KEYS.appMode, persistedAppMode, appModeHydrated, 120);

  const ensureCameraStream = useCallback(() => {
    if (camera.status === 'idle') camera.startCamera().catch(() => undefined);
    else window.requestAnimationFrame(() => camera.reattachStream());
  }, [camera.reattachStream, camera.startCamera, camera.status]);

  useEffect(() => {
    if (prevLiveCameraOpenRef.current && !isLiveCameraOpen) {
      camera.stopCamera();
    }
    prevLiveCameraOpenRef.current = isLiveCameraOpen;
  }, [camera.stopCamera, isLiveCameraOpen]);

  useEffect(() => {
    if (sampleMatch.enabled && sampleMatch.isCameraOpen && camera.status === 'ready') {
      camera.applyZoomMode(studio.cameraZoom).catch(() => undefined);
    }
  }, [camera.applyZoomMode, camera.status, sampleMatch.enabled, sampleMatch.isCameraOpen, studio.cameraZoom]);

  const poseKeyStateRef = useRef({
    cameraStatus: camera.status,
    isCapturing: sampleMatch.isCapturing,
    startCapture: sampleMatch.startCapture,
    cancelCapture: sampleMatch.cancelCapture,
    cameraZoom: studio.cameraZoom,
    setCameraZoom: studio.setCameraZoom,
  });
  poseKeyStateRef.current = {
    cameraStatus: camera.status,
    isCapturing: sampleMatch.isCapturing,
    startCapture: sampleMatch.startCapture,
    cancelCapture: sampleMatch.cancelCapture,
    cameraZoom: studio.cameraZoom,
    setCameraZoom: studio.setCameraZoom,
  };

  useEffect(() => {
    if (!sampleMatch.enabled || !sampleMatch.isCameraOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement as HTMLElement | null;
      const tag = activeEl?.tagName;
      if (
        tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON' || tag === 'A' ||
        activeEl?.isContentEditable || activeEl?.getAttribute('role') === 'button' ||
        activeEl?.closest('button, a, [role="button"]')
      ) {
        return;
      }
      const cur = poseKeyStateRef.current;
      if (e.code === 'Space') {
        e.preventDefault();
        if (cur.isCapturing) cur.cancelCapture();
        else if (cur.cameraStatus === 'ready') cur.startCapture();
      } else if (e.key === '+' || e.key === '=') cur.setCameraZoom(stepCameraZoom(cur.cameraZoom, 1));
      else if (e.key === '-' || e.key === '_') cur.setCameraZoom(stepCameraZoom(cur.cameraZoom, -1));
      else if (e.key === '0') cur.setCameraZoom(1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sampleMatch.enabled, sampleMatch.isCameraOpen]);

  const stopAllCameras = useCallback(() => {
    sampleMatch.cancelCapture();
    sampleMatch.setIsCameraOpen(false);
    classicControlsRef.current?.cancelCapture();
    classicControlsRef.current?.closeCamera();
    setClassicCameraOpen(false);
  }, [sampleMatch]);

  const activeStudioMode: StudioShootMode = sampleMatch.enabled ? 'pose-match' : studio.splitMode === 'half' ? 'split-lr' : 'free-strip';

  const handleSelectStudioMode = useCallback((mode: StudioShootMode) => {
    stopAllCameras();
    startTransition(() => {
      setIsFrameGallery(false);
      if (mode === 'pose-match') {
        sampleMatch.setEnabled(true);
        return;
      }
      const nextSplit: SplitMode = mode === 'split-lr' ? 'half' : 'full';
      if (sampleMatch.enabled) setClassicLayoutNonce(Date.now());
      sampleMatch.setEnabled(false);
      studio.setSplitMode(nextSplit);
    });
  }, [sampleMatch, stopAllCameras, studio]);

  const handleSelectGalleryFrame = useCallback((
    selection: Omit<GalleryFrameSelection, 'nonce'>,
    targetMode: StudioShootMode,
  ) => {
    startTransition(() => {
      setIsFrameGallery(false);
      if (targetMode === 'pose-match') {
        studio.applyGalleryFrame(selection);
        sampleMatch.setFrameStyle('framed');
        sampleMatch.setEnabled(true);
        return;
      }
      const nextSplit: SplitMode = targetMode === 'split-lr' ? 'half' : 'full';
      setPendingGallerySelection({ ...selection, targetSplitMode: nextSplit, nonce: Date.now() });
      sampleMatch.setEnabled(false);
      studio.setSplitMode(nextSplit);
    });
  }, [sampleMatch, studio]);

  if (!hasEnteredBooth) {
    return (
      <WelcomeCover
        theme={theme} onToggleTheme={toggleTheme} palette={palette} onSelectPalette={setPalette}
        soundEnabled={studio.soundEnabled} onToggleSound={() => studio.setSoundEnabled((prev) => !prev)}
        splitMode={studio.splitMode}
        onChangeSplitMode={(mode) => { sampleMatch.setEnabled(false); studio.setSplitMode(mode); }}
        isSampleMatch={sampleMatch.enabled}
        onSelectSampleMatch={() => sampleMatch.setEnabled(true)}
        filledCount={sampleMatch.enabled ? sampleMatch.filledCount : classicFilledCount}
        onEnterBooth={() => setHasEnteredBooth(true)}
        showClassicModes={FEATURE_FLAGS.showClassicStripModes}
      />
    );
  }

  return (
    <div className="hb-stage-in flex min-h-[100dvh] flex-col">
      <BoothHeader
        theme={theme} onToggleTheme={toggleTheme} palette={palette} onSelectPalette={setPalette}
        soundEnabled={studio.soundEnabled} onToggleSound={() => studio.setSoundEnabled((prev) => !prev)}
        splitMode={studio.splitMode}
        onChangeSplitMode={(nextMode) => { stopAllCameras(); startTransition(() => { setIsFrameGallery(false); sampleMatch.setEnabled(false); studio.setSplitMode(nextMode); }); }}
        isSampleMatch={sampleMatch.enabled} isFrameGallery={isFrameGallery} showClassicModes={FEATURE_FLAGS.showClassicStripModes}
        deleteConfirmStatus={deleteConfirm.status} onSelectDeleteConfirmPolicy={deleteConfirm.setPolicyChoice}
        onSelectStudio={() => startTransition(() => setIsFrameGallery(false))}
        onSelectSampleMatch={() => { stopAllCameras(); startTransition(() => { setIsFrameGallery(false); sampleMatch.setEnabled(true); }); }}
        onSelectFrameGallery={() => { stopAllCameras(); startTransition(() => setIsFrameGallery(true)); }}
        onReturnToCover={() => { setIsFrameGallery(false); stopAllCameras(); camera.stopCamera(); setHasEnteredBooth(false); }}
      />

      {isFrameGallery ? (
        <Suspense fallback={<div className="flex flex-1 items-center justify-center p-8 text-xs" style={{ color: 'var(--hb-muted)' }}>Loading frame gallery...</div>}>
          <FrameGalleryView
            activeStudioMode={activeStudioMode}
            onSelectFrame={handleSelectGalleryFrame}
            onBack={() => setIsFrameGallery(false)}
          />
        </Suspense>
      ) : sampleMatch.enabled ? (
        <Suspense fallback={<div className="flex flex-1 items-center justify-center p-8 text-xs" style={{ color: 'var(--hb-muted)' }}>Loading pose match...</div>}>
          <SampleMatchWorkspace
            sampleMatch={sampleMatch} camera={camera} storageNotice={studio.storageNotice}
            filterId={studio.filterId} faceArFilter={studio.faceArFilter} onChangeFaceArFilter={studio.setFaceArFilter}
            filter={studio.filter}
            effects={studio.sampleEffects}
            frameId={studio.frameId}
            frame={studio.frame}
            paperBackground={studio.paperBackground}
            caption={studio.caption}
            showDateStamp={studio.showDateStamp}
            soundEnabled={studio.soundEnabled}
            mirror={studio.mirror}
            cameraZoom={studio.cameraZoom}
            cameraBrightness={studio.cameraBrightness}
            showCompositionGrid={studio.showCompositionGrid}
            timerSeconds={studio.timerSeconds}
            motionDuration={studio.motionDuration}
            motionStyle={studio.motionStyle}
            onSelectFilter={studio.setFilterId}
            onChangeEffects={studio.setSampleEffects}
            onSelectFrame={studio.selectPresetFrame}
            onChangePaperBackground={studio.setPaperBackground}
            onUploadPaperImage={studio.uploadPaperImage}
            onClearPaperImage={studio.clearPaperImage}
            onChangeCaption={studio.setCaption}
            onToggleDateStamp={() => studio.setShowDateStamp((prev) => !prev)}
            onToggleMirror={() => studio.setMirror((p) => !p)}
            onChangeZoom={studio.setCameraZoom}
            onToggleGrid={() => studio.setShowCompositionGrid((p) => !p)}
            onChangeTimer={studio.setTimerSeconds}
            onChangeMotionDuration={studio.setMotionDuration}
            onToggleMotionStyle={() => studio.setMotionStyle((p) => (p === 'boomerang' ? 'loop' : 'boomerang'))}
            onOpenCamera={() => { sampleMatch.setIsCameraOpen(true); ensureCameraStream(); }}
            onOpenFrameGallery={() => { stopAllCameras(); setIsFrameGallery(true); }}
            onSelectStudioMode={handleSelectStudioMode} onRequestDelete={deleteConfirm.requestDelete}
          />
        </Suspense>
      ) : (
        <Suspense fallback={<div className="flex flex-1 items-center justify-center p-8 text-xs" style={{ color: 'var(--hb-muted)' }}>Loading studio...</div>}>
          <ClassicStripWorkspace
            camera={camera} splitMode={studio.splitMode} soundEnabled={studio.soundEnabled}
            onSplitModeChange={studio.setSplitMode} onEnsureCameraStream={ensureCameraStream}
            onFilledCountChange={(count) => { setClassicFilledCount(count); setClassicHasShotsPersisted(count > 0); }}
            onCameraOpenChange={setClassicCameraOpen}
            registerControls={(controls) => { classicControlsRef.current = controls; }}
            pendingGallerySelection={pendingGallerySelection}
            onOpenFrameGallery={() => { stopAllCameras(); setIsFrameGallery(true); }}
            onSelectStudioMode={handleSelectStudioMode}
            openLayoutNonce={classicLayoutNonce} faceArFilter={studio.faceArFilter} onChangeFaceArFilter={studio.setFaceArFilter}
            onRequestDelete={deleteConfirm.requestDelete}
          />
        </Suspense>
      )}
      <DeleteConfirmModal request={deleteConfirm.pendingRequest} onCancel={deleteConfirm.cancelDelete} onConfirm={deleteConfirm.confirmDelete} />
      <ExportSaveModal />
    </div>
  );
}

export default App;

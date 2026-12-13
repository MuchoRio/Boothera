import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { stepCameraZoom } from './config/cameraOptics';
import { FEATURE_FLAGS } from './config/featureFlags';
import { BoothHeader } from './components/BoothHeader';
import { SampleMatchWorkspace } from './components/SampleMatchWorkspace';
import { WelcomeCover } from './components/WelcomeCover';
import { STUDIO_STORAGE_KEYS, storageGet } from './engine/studioStorage';
import { useCameraStream } from './hooks/useCameraStream';
import { useDebouncedStorage } from './hooks/useDebouncedStorage';
import { useSampleMatch } from './hooks/useSampleMatch';
import { useStudioSettings } from './hooks/useStudioSettings';
import { useTheme } from './hooks/useTheme';
import type { CapturedShot, SplitMode } from './types/booth';

const ClassicStripWorkspace = lazy(() => import('./components/ClassicStripWorkspace'));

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
  const sampleMatch = useSampleMatch(camera.videoRef, {
    filter: studio.filter,
    effects: studio.sampleEffects,
    frame: studio.frame,
    paperBackground: studio.paperBackground,
    caption: studio.caption,
    showDateStamp: studio.showDateStamp,
    mirror: studio.mirror,
    cameraZoom: studio.cameraZoom,
    cameraBrightness: studio.cameraBrightness,
    hasHardwareWide: camera.hasHardwareWide,
    timerSeconds: studio.timerSeconds,
    soundEnabled: studio.soundEnabled,
    motionDuration: studio.motionDuration,
    motionStyle: studio.motionStyle,
  });
  const [appModeHydrated, setAppModeHydrated] = useState(false);
  const [hasEnteredBooth, setHasEnteredBooth] = useState(false);
  const [classicFilledCount, setClassicFilledCount] = useState(0);
  const [classicHasShotsPersisted, setClassicHasShotsPersisted] = useState(false);
  const [classicCameraOpen, setClassicCameraOpen] = useState(false);
  const classicControlsRef = useRef<{ cancelCapture: () => void; closeCamera: () => void } | null>(null);
  const isLiveCameraOpen = sampleMatch.enabled ? sampleMatch.isCameraOpen : classicCameraOpen;
  const prevLiveCameraOpenRef = useRef<boolean>(false);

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

  if (!hasEnteredBooth) {
    return (
      <WelcomeCover
        theme={theme}
        onToggleTheme={toggleTheme}
        palette={palette}
        onSelectPalette={setPalette}
        soundEnabled={studio.soundEnabled}
        onToggleSound={() => studio.setSoundEnabled((prev) => !prev)}
        splitMode={studio.splitMode}
        onChangeSplitMode={(mode) => {
          sampleMatch.setEnabled(false);
          studio.setSplitMode(mode);
        }}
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
        theme={theme}
        onToggleTheme={toggleTheme}
        palette={palette}
        onSelectPalette={setPalette}
        soundEnabled={studio.soundEnabled}
        onToggleSound={() => studio.setSoundEnabled((prev) => !prev)}
        splitMode={studio.splitMode}
        onChangeSplitMode={(nextMode) => {
          sampleMatch.cancelCapture();
          sampleMatch.setIsCameraOpen(false);
          sampleMatch.setEnabled(false);
          studio.setSplitMode(nextMode);
        }}
        isSampleMatch={sampleMatch.enabled}
        showClassicModes={FEATURE_FLAGS.showClassicStripModes}
        onSelectSampleMatch={() => {
          classicControlsRef.current?.cancelCapture();
          classicControlsRef.current?.closeCamera();
          setClassicCameraOpen(false);
          sampleMatch.setEnabled(true);
        }}
        onReturnToCover={() => {
          sampleMatch.cancelCapture();
          classicControlsRef.current?.cancelCapture();
          sampleMatch.setIsCameraOpen(false);
          classicControlsRef.current?.closeCamera();
          setClassicCameraOpen(false);
          camera.stopCamera();
          setHasEnteredBooth(false);
        }}
      />

      {sampleMatch.enabled ? (
        <SampleMatchWorkspace
          sampleMatch={sampleMatch}
          camera={camera}
          filterId={studio.filterId}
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
        />
      ) : (
        <Suspense
          fallback={(
            <div className="flex flex-1 items-center justify-center p-8 text-xs" style={{ color: 'var(--hb-muted)' }}>
              Loading studio...
            </div>
          )}
        >
          <ClassicStripWorkspace
            camera={camera}
            splitMode={studio.splitMode}
            soundEnabled={studio.soundEnabled}
            onSplitModeChange={studio.setSplitMode}
            onEnsureCameraStream={ensureCameraStream}
            onFilledCountChange={(count) => {
              setClassicFilledCount(count);
              setClassicHasShotsPersisted(count > 0);
            }}
            onCameraOpenChange={setClassicCameraOpen}
            registerControls={(controls) => { classicControlsRef.current = controls; }}
          />
        </Suspense>
      )}
    </div>
  );
}

export default App;

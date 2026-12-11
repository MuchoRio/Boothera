import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { stepCameraZoom } from './config/cameraOptics';
import { FEATURE_FLAGS } from './config/featureFlags';
import { BoothHeader } from './components/BoothHeader';
import { SampleMatchWorkspace } from './components/SampleMatchWorkspace';
import { WelcomeCover } from './components/WelcomeCover';
import { useCameraStream } from './hooks/useCameraStream';
import { useSampleMatch } from './hooks/useSampleMatch';
import { useStudioSettings } from './hooks/useStudioSettings';
import { useTheme } from './hooks/useTheme';

const ClassicStripWorkspace = lazy(() => import('./components/ClassicStripWorkspace'));

export function App() {
  const { theme, toggleTheme, palette, setPalette } = useTheme();
  const camera = useCameraStream();
  const studio = useStudioSettings();
  const sampleMatch = useSampleMatch(camera.videoRef, {
    filter: studio.filter,
    effects: studio.sampleEffects,
    frame: studio.frame,
    caption: studio.caption,
    showDateStamp: studio.showDateStamp,
    mirror: studio.mirror,
    cameraZoom: studio.cameraZoom,
    cameraBrightness: studio.cameraBrightness,
    isHardwareWideActive: camera.isHardwareWideActive,
    timerSeconds: studio.timerSeconds,
    soundEnabled: studio.soundEnabled,
  });
  const [hasEnteredBooth, setHasEnteredBooth] = useState(false);
  const [classicFilledCount, setClassicFilledCount] = useState(0);
  const [classicCameraOpen, setClassicCameraOpen] = useState(false);
  const classicControlsRef = useRef<{ cancelCapture: () => void; closeCamera: () => void } | null>(null);
  const isLiveCameraOpen = sampleMatch.enabled ? sampleMatch.isCameraOpen : classicCameraOpen;
  const prevLiveCameraOpenRef = useRef<boolean>(false);

  const ensureCameraStream = useCallback(() => {
    if (camera.status === 'idle') camera.startCamera().catch(() => undefined);
    else window.requestAnimationFrame(() => camera.reattachStream());
  }, [camera]);

  useEffect(() => {
    if (prevLiveCameraOpenRef.current && !isLiveCameraOpen) {
      camera.stopCamera();
    }
    prevLiveCameraOpenRef.current = isLiveCameraOpen;
  }, [camera.stopCamera, isLiveCameraOpen]);

  useEffect(() => {
    if (isLiveCameraOpen && camera.status === 'ready') {
      camera.applyZoomMode(studio.cameraZoom).catch(() => undefined);
    }
  }, [camera.applyZoomMode, camera.status, isLiveCameraOpen, studio.cameraZoom]);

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
      if (e.code === 'Space') {
        e.preventDefault();
        if (sampleMatch.isCapturing) sampleMatch.cancelCapture();
        else if (camera.status === 'ready') sampleMatch.startCapture();
      } else if (e.key === '+' || e.key === '=') studio.setCameraZoom(stepCameraZoom(studio.cameraZoom, 1));
      else if (e.key === '-' || e.key === '_') studio.setCameraZoom(stepCameraZoom(studio.cameraZoom, -1));
      else if (e.key === '0') studio.setCameraZoom(1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [camera.status, sampleMatch, studio]);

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
          caption={studio.caption}
          showDateStamp={studio.showDateStamp}
          soundEnabled={studio.soundEnabled}
          mirror={studio.mirror}
          cameraZoom={studio.cameraZoom}
          cameraBrightness={studio.cameraBrightness}
          showCompositionGrid={studio.showCompositionGrid}
          timerSeconds={studio.timerSeconds}
          onSelectFilter={studio.setFilterId}
          onSelectFrame={studio.setFrameId}
          onChangeCaption={studio.setCaption}
          onToggleDateStamp={() => studio.setShowDateStamp((prev) => !prev)}
          onToggleMirror={() => studio.setMirror((p) => !p)}
          onChangeZoom={studio.setCameraZoom}
          onToggleGrid={() => studio.setShowCompositionGrid((p) => !p)}
          onChangeTimer={studio.setTimerSeconds}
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
            onEnsureCameraStream={ensureCameraStream}
            onFilledCountChange={setClassicFilledCount}
            onCameraOpenChange={setClassicCameraOpen}
            registerControls={(controls) => { classicControlsRef.current = controls; }}
          />
        </Suspense>
      )}
    </div>
  );
}

export default App;

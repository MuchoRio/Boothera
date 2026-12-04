import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { stepCameraZoom } from './config/cameraOptics';
import { FEATURE_FLAGS } from './config/featureFlags';
import { resolveEffectiveLayout } from './config/printWindowConfig';
import { hasCustomFilterOverrides, hasCustomOverlayOverrides } from './config/slotStyleOverrides';
import { BoothHeader } from './components/BoothHeader';
import { FloatingStudioDock, StudioOptionPanel, type DockSheetId } from './components/FloatingStudioDock';
import { SampleMatchWorkspace } from './components/SampleMatchWorkspace';
import { StripEditSheet } from './components/StripEditSheet';
import { StripPreviewPanel } from './components/StripPreviewPanel';
import { WelcomeCover } from './components/WelcomeCover';
import { computeStripGeometry } from './engine/layoutMath';
import { useBoothSession } from './hooks/useBoothSession';
import { useCameraStream } from './hooks/useCameraStream';
import { useSampleMatch } from './hooks/useSampleMatch';
import { useTheme } from './hooks/useTheme';

export function App() {
  const { theme, toggleTheme, palette, setPalette } = useTheme();
  const camera = useCameraStream();
  const session = useBoothSession(camera.videoRef);
  const sampleMatch = useSampleMatch(camera.videoRef, {
    filter: session.filter, effects: session.effects, frame: session.frameConfig.resolvedFrame,
    paperBackground: session.frameConfig.paperBackground, caption: session.caption,
    showDateStamp: session.showDateStamp, mirror: session.mirror, cameraZoom: session.cameraZoom,
    cameraBrightness: session.cameraBrightness, timerSeconds: session.timerSeconds, soundEnabled: session.soundEnabled,
  });
  const [hasEnteredBooth, setHasEnteredBooth] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [cameraViewMode, setCameraViewMode] = useState<'hybrid' | 'slot'>('hybrid');
  const [selectedSlotIndex, setSelectedSlotIndex] = useState<number | null>(null);
  const [activeSheet, setActiveSheet] = useState<DockSheetId | 'strip-edit' | null>(null);
  const [replaySignal, setReplaySignal] = useState(0);
  const prevCapturingRef = useRef<boolean>(session.isCapturing);
  const isLiveCameraOpen = sampleMatch.enabled ? sampleMatch.isCameraOpen : isCameraOpen;
  const prevLiveCameraOpenRef = useRef<boolean>(false);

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

  const ensureCameraStream = useCallback(() => {
    if (camera.status === 'idle') camera.startCamera().catch(() => undefined);
    else window.requestAnimationFrame(() => camera.reattachStream());
  }, [camera]);

  const openCameraView = (targetIdx?: number) => {
    setActiveSheet((prev) => (prev === 'strip-edit' ? null : prev));
    if (typeof targetIdx === 'number') setSelectedSlotIndex(targetIdx);
    setIsCameraOpen(true);
    ensureCameraStream();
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

  useEffect(() => {
    if (prevLiveCameraOpenRef.current && !isLiveCameraOpen) {
      camera.stopCamera();
    }
    prevLiveCameraOpenRef.current = isLiveCameraOpen;
  }, [camera.stopCamera, isLiveCameraOpen]);

  useEffect(() => {
    if (!isLiveCameraOpen) return;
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
        if (sampleMatch.enabled) {
          if (sampleMatch.isCapturing) sampleMatch.cancelCapture();
          else if (camera.status === 'ready') sampleMatch.startCapture();
        } else if (session.isCapturing) session.cancelCapture();
        else if (camera.status === 'ready') handleStartCapture();
      } else if (e.key === '+' || e.key === '=') session.setCameraZoom(stepCameraZoom(session.cameraZoom, 1));
      else if (e.key === '-' || e.key === '_') session.setCameraZoom(stepCameraZoom(session.cameraZoom, -1));
      else if (e.key === '0') session.setCameraZoom(1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [camera.status, handleStartCapture, isLiveCameraOpen, sampleMatch, session]);

  if (!hasEnteredBooth) {
    return (
      <WelcomeCover
        theme={theme}
        onToggleTheme={toggleTheme}
        palette={palette}
        onSelectPalette={setPalette}
        soundEnabled={session.soundEnabled}
        onToggleSound={() => session.setSoundEnabled((prev) => !prev)}
        splitMode={session.splitMode}
        onChangeSplitMode={session.setSplitMode}
        filledCount={sampleMatch.enabled ? sampleMatch.filledCount : session.filledCount}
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
        soundEnabled={session.soundEnabled}
        onToggleSound={() => session.setSoundEnabled((prev) => !prev)}
        splitMode={session.splitMode}
        onChangeSplitMode={(nextMode) => {
          sampleMatch.cancelCapture();
          sampleMatch.setIsCameraOpen(false);
          sampleMatch.setEnabled(false);
          session.setSplitMode(nextMode);
        }}
        isSampleMatch={sampleMatch.enabled}
        showClassicModes={FEATURE_FLAGS.showClassicStripModes}
        onSelectSampleMatch={() => {
          session.cancelCapture();
          setIsCameraOpen(false);
          setActiveSheet(null);
          sampleMatch.setEnabled(true);
        }}
        onReturnToCover={() => {
          sampleMatch.cancelCapture();
          session.cancelCapture();
          sampleMatch.setIsCameraOpen(false);
          setIsCameraOpen(false);
          camera.stopCamera();
          setHasEnteredBooth(false);
        }}
      />

      {sampleMatch.enabled ? (
        <SampleMatchWorkspace
          sampleMatch={sampleMatch} camera={camera} filterId={session.filterId} filter={session.filter}
          effects={session.effects} frame={session.frameConfig.resolvedFrame}
          paperBackground={session.frameConfig.paperBackground} caption={session.caption}
          showDateStamp={session.showDateStamp} mirror={session.mirror} cameraZoom={session.cameraZoom}
          cameraBrightness={session.cameraBrightness} showCompositionGrid={session.showCompositionGrid}
          timerSeconds={session.timerSeconds} onSelectFilter={session.setFilterId}
          onToggleMirror={() => session.setMirror((p) => !p)} onChangeZoom={session.setCameraZoom}
          onToggleGrid={() => session.setShowCompositionGrid((p) => !p)} onChangeTimer={session.setTimerSeconds}
          onOpenCamera={() => { sampleMatch.setIsCameraOpen(true); ensureCameraStream(); }}
        />
      ) : (
      <main className={`mx-auto w-full max-w-xl flex-1 px-4 pt-3 sm:px-6 sm:pt-4 ${
        activeSheet !== null ? 'pb-[42dvh] lg:max-w-[960px] lg:pb-24' : 'pb-24'
      }`}>
        <div className={activeSheet !== null ? 'lg:grid lg:grid-cols-[minmax(0,560px)_360px] lg:items-start lg:justify-center lg:gap-5' : ''}>
          <div>
            <StripPreviewPanel
              shots={session.shots} layout={session.layout} splitMode={session.splitMode} filter={session.filter}
              styleOverrides={session.frameConfig.styleOverrides} frame={session.frameConfig.resolvedFrame}
              paperBackground={session.frameConfig.paperBackground} frameOverlay={session.frameConfig.frameOverlay}
              cutPoseIds={session.cutPoseIds} bakePoseOverlay={session.frameConfig.bakePoseOverlay} effects={session.effects}
              stickers={session.stickers} selectedStickerId={session.selectedStickerId} caption={session.caption}
              showDateStamp={session.showDateStamp} soundEnabled={session.soundEnabled} filledCount={session.filledCount}
              canUndo={session.canUndo} isCapturing={session.isCapturing} isExporting={session.isExporting}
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
                cameraZoom: session.cameraZoom, onChangeCameraZoom: session.setCameraZoom,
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
                timerSeconds: session.timerSeconds, onChangeTimer: session.setTimerSeconds, activeCountdown: session.activeCountdown,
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
                slotCount={session.layout.slotCount} splitMode={session.splitMode} onChangeSplitMode={session.setSplitMode}
                filterId={session.filterId} onSelectFilter={session.setFilterId}
                effects={session.effects} onChangeEffects={session.setEffects} frameConfig={session.frameConfig}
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
                onRetakeSlot={(idx) => {
                  setActiveSheet(null);
                  openCameraView(idx);
                  session.retakeSlot(idx);
                }}
                onReplaceSlotFile={(slotIndex, files) => session.uploadFiles(files, slotIndex)}
                onClearSlot={session.clearSlot} onSwapCut={session.swapCut}
                filledCount={session.filledCount}
                onReplayDelivery={() => {
                  setActiveSheet(null);
                  setIsCameraOpen(false);
                  setReplaySignal((n) => n + 1);
                }}
              />
            </div>
          )}
        </div>

        <p className="font-mono-tabular mt-5 text-center text-[11px]" style={{ color: 'var(--hb-muted)' }}>
          half-booth · private browser studio
        </p>
      </main>
      )}

      {!sampleMatch.enabled && (
        <FloatingStudioDock
          activeSheet={activeSheet === 'strip-edit' ? null : activeSheet}
          onToggleSheet={(sheet) => setActiveSheet((prev) => (prev === sheet ? null : sheet))}
          layoutCustomActive={session.frameConfig.paperBackground.mode !== 'preset'}
          filterCustomActive={
            session.filterId !== 'original' || hasCustomFilterOverrides(session.frameConfig.slotFilterOverrides) ||
            session.effects.moodLight.enabled || session.effects.printWindow.enabled
          }
          poseCustomActive={session.frameConfig.frameOverlay !== 'none' || hasCustomOverlayOverrides(session.frameConfig.cutOverlayOverrides)}
        />
      )}
    </div>
  );
}

export default App;

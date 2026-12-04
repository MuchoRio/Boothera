import { useEffect, useMemo, useRef, useState } from 'react';
import { BoothHeader } from './components/BoothHeader';
import { CameraViewfinder } from './components/CameraViewfinder';
import { FloatingStudioDock, type DockSheetId } from './components/FloatingStudioDock';
import { StripEditSheet } from './components/StripEditSheet';
import { StripPreviewPanel } from './components/StripPreviewPanel';
import { WelcomeCover } from './components/WelcomeCover';
import { resolveEffectiveLayout } from './config/printWindowConfig';
import { computeStripGeometry } from './engine/layoutMath';
import { useBoothSession } from './hooks/useBoothSession';
import { useCameraStream } from './hooks/useCameraStream';
import { useTheme } from './hooks/useTheme';

export function App() {
  const { theme, toggleTheme, palette, setPalette } = useTheme();
  const camera = useCameraStream();
  const session = useBoothSession(camera.videoRef);
  const [hasEnteredBooth, setHasEnteredBooth] = useState(false);
  const [boothView, setBoothView] = useState<'dispenser' | 'camera'>('dispenser');
  const [activeSheet, setActiveSheet] = useState<DockSheetId | 'strip-edit' | null>(null);
  const [replaySignal, setReplaySignal] = useState(0);
  const prevCapturingRef = useRef<boolean>(session.isCapturing);

  const effectiveLayout = useMemo(
    () =>
      resolveEffectiveLayout(
        session.layout,
        session.effects.printWindow,
        session.splitMode,
        session.frameConfig.paperBackground,
        session.frameConfig.frameId,
      ),
    [
      session.effects.printWindow,
      session.frameConfig.frameId,
      session.frameConfig.paperBackground,
      session.layout,
      session.splitMode,
    ],
  );
  const cutGeometry = useMemo(
    () => computeStripGeometry(effectiveLayout, 1, session.splitMode),
    [effectiveLayout, session.splitMode],
  );

  useEffect(() => {
    if (prevCapturingRef.current && !session.isCapturing && session.filledCount > 0) {
      setBoothView('dispenser');
    }
    prevCapturingRef.current = session.isCapturing;
  }, [session.filledCount, session.isCapturing]);

  const openCameraView = () => {
    setActiveSheet((prev) => (prev === 'strip-edit' ? null : prev));
    setBoothView('camera');
    if (camera.status === 'idle') {
      camera.startCamera().catch(() => undefined);
    } else {
      window.requestAnimationFrame(() => camera.reattachStream());
    }
  };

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
        filledCount={session.filledCount}
        onEnterBooth={() => setHasEnteredBooth(true)}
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
        onChangeSplitMode={session.setSplitMode}
        onReturnToCover={() => setHasEnteredBooth(false)}
      />

      <main className="mx-auto w-full max-w-xl flex-1 px-4 pt-3 pb-24 sm:px-6 sm:pt-4">
        <div className={boothView === 'dispenser' ? 'block' : 'hidden'}>
          <StripPreviewPanel
            shots={session.shots}
            layout={session.layout}
            splitMode={session.splitMode}
            filter={session.filter}
            frame={session.frameConfig.resolvedFrame}
            paperBackground={session.frameConfig.paperBackground}
            frameOverlay={session.frameConfig.frameOverlay}
            cutPoseIds={session.cutPoseIds}
            bakePoseOverlay={session.frameConfig.bakePoseOverlay}
            effects={session.effects}
            stickers={session.stickers}
            selectedStickerId={session.selectedStickerId}
            caption={session.caption}
            showDateStamp={session.showDateStamp}
            soundEnabled={session.soundEnabled}
            filledCount={session.filledCount}
            canUndo={session.canUndo}
            isCapturing={session.isCapturing}
            isExporting={session.isExporting}
            statusNotice={session.statusNotice}
            onSelectSticker={session.setSelectedStickerId}
            onMoveSticker={session.moveSticker}
            onChangeEffects={session.setEffects}
            onUndo={session.undoLastChange}
            onResetSession={session.resetSession}
            onDownloadStrip={session.downloadStrip}
            onOpenCamera={openCameraView}
            onUploadFiles={(files) => session.uploadFiles(files)}
            replaySignal={replaySignal}
            isEditStripOpen={activeSheet === 'strip-edit'}
            hasStripDecor={session.stickers.length > 0}
            onToggleEditStrip={() => setActiveSheet((prev) => (prev === 'strip-edit' ? null : 'strip-edit'))}
          />
        </div>

        <div className={boothView === 'camera' ? 'block' : 'hidden'}>
          <CameraViewfinder
            videoRef={camera.videoRef}
            cameraStatus={camera.status}
            cameraError={camera.errorMessage}
            devices={camera.devices}
            selectedDeviceId={camera.selectedDeviceId}
            onStartCamera={camera.startCamera}
            mirror={session.mirror}
            onToggleMirror={() => session.setMirror((prev) => !prev)}
            splitMode={session.splitMode}
            captureSide={session.captureSide}
            onChangeCaptureSide={session.setCaptureSide}
            showSplitLine={session.showSplitLine}
            onToggleSplitLine={() => session.setShowSplitLine((prev) => !prev)}
            ghostOverlay={session.ghostOverlay}
            onToggleGhostOverlay={() => session.setGhostOverlay((prev) => !prev)}
            ghostOpacity={session.ghostOpacity}
            onChangeGhostOpacity={session.setGhostOpacity}
            ghostFlip={session.ghostFlip}
            onToggleGhostFlip={() => session.setGhostFlip((prev) => !prev)}
            frameOverlay={session.frameConfig.frameOverlay}
            customPoseIds={session.cutPoseIds}
            showIdeaCard={session.frameConfig.poseCustomization.showIdeaCard}
            customRefImageUrl={session.frameConfig.poseCustomization.customRefImageUrl}
            onCycleCutPose={(cutIdx, delta) => session.frameConfig.cycleCutPose(session.splitMode, cutIdx, delta)}
            onToggleIdeaCard={session.frameConfig.toggleIdeaCard}
            onClearPoseRefImage={session.frameConfig.clearPoseRefImage}
            filter={session.filter}
            effects={session.effects}
            timerSeconds={session.timerSeconds}
            onChangeTimer={session.setTimerSeconds}
            activeCountdown={session.activeCountdown}
            activeSlotIndex={session.activeSlotIndex}
            nextTargetIndex={session.nextTargetIndex}
            shots={session.shots}
            totalSlots={session.totalSlots}
            isCapturing={session.isCapturing}
            flashActive={session.flashActive}
            layoutAspect={session.layout.slotAspect}
            layoutShortLabel={session.layout.shortLabel}
            onShowStrip={() => setBoothView('dispenser')}
            onStartCapture={session.startAutoSession}
            onCancelCapture={session.cancelCapture}
            onUploadFiles={(files) => {
              session.uploadFiles(files);
              setBoothView('dispenser');
            }}
          />
        </div>

        <p
          className="font-mono-tabular mt-5 text-center text-[11px]"
          style={{ color: 'var(--hb-muted)' }}
        >
          half-booth · private browser studio
        </p>
      </main>

      <FloatingStudioDock
        activeSheet={activeSheet === 'strip-edit' ? null : activeSheet}
        onToggleSheet={(sheet) => setActiveSheet((prev) => (prev === sheet ? null : sheet))}
        onCloseSheet={() => setActiveSheet(null)}
        layoutId={session.layoutId}
        onSelectLayout={session.setLayoutId}
        slotCount={session.layout.slotCount}
        splitMode={session.splitMode}
        onChangeSplitMode={session.setSplitMode}
        filterId={session.filterId}
        onSelectFilter={session.setFilterId}
        effects={session.effects}
        onChangeEffects={session.setEffects}
        frameConfig={session.frameConfig}
      />

      <StripEditSheet
        open={activeSheet === 'strip-edit'}
        onClose={() => setActiveSheet(null)}
        splitMode={session.splitMode}
        stickers={session.stickers}
        selectedStickerId={session.selectedStickerId}
        onAddSticker={session.addSticker}
        onUpdateSticker={session.updateSticker}
        onRemoveSticker={session.removeSticker}
        onClearStickers={session.clearStickers}
        caption={session.caption}
        onChangeCaption={session.setCaption}
        showDateStamp={session.showDateStamp}
        onToggleDateStamp={() => session.setShowDateStamp((prev) => !prev)}
        cuts={cutGeometry.cuts}
        slots={cutGeometry.slots}
        shots={session.shots}
        isCameraReady={camera.status === 'ready'}
        isCapturing={session.isCapturing}
        activeSlotIndex={session.activeSlotIndex}
        onRetakeSlot={(idx) => {
          setActiveSheet(null);
          openCameraView();
          session.retakeSlot(idx);
        }}
        onReplaceSlotFile={(slotIndex, files) => session.uploadFiles(files, slotIndex)}
        onClearSlot={session.clearSlot}
        onSwapCut={session.swapCut}
        filledCount={session.filledCount}
        onReplayDelivery={() => {
          setActiveSheet(null);
          setBoothView('dispenser');
          setReplaySignal((n) => n + 1);
        }}
      />
    </div>
  );
}

export default App;

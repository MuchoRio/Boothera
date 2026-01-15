import { BoothHeader } from './components/BoothHeader';
import { CameraViewfinder } from './components/CameraViewfinder';
import { StripPreviewPanel } from './components/StripPreviewPanel';
import { StudioControls } from './components/StudioControls';
import { useBoothSession } from './hooks/useBoothSession';
import { useCameraStream } from './hooks/useCameraStream';
import { useTheme } from './hooks/useTheme';

export function App() {
  const { theme, toggleTheme } = useTheme();
  const camera = useCameraStream();
  const session = useBoothSession(camera.videoRef);

  return (
    <div className="flex min-h-[100dvh] flex-col">
      <BoothHeader
        theme={theme}
        onToggleTheme={toggleTheme}
        soundEnabled={session.soundEnabled}
        onToggleSound={() => session.setSoundEnabled((prev) => !prev)}
        filledCount={session.filledCount}
        slotCount={session.totalSlots}
        isCapturing={session.isCapturing}
        activeSlotIndex={session.activeSlotIndex}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-4 sm:px-6 sm:py-6">
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[1.15fr_0.85fr] lg:gap-6">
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
            frameOverlay={session.frameOverlay}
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
            onStartCapture={session.startAutoSession}
            onCancelCapture={session.cancelCapture}
            onUploadFiles={(files) => session.uploadFiles(files)}
          />

          <div className="flex flex-col gap-4">
            <StripPreviewPanel
              shots={session.shots}
              layout={session.layout}
              splitMode={session.splitMode}
              filter={session.filter}
              frame={session.frame}
              frameOverlay={session.frameOverlay}
              bakePoseOverlay={session.bakePoseOverlay}
              effects={session.effects}
              stickers={session.stickers}
              selectedStickerId={session.selectedStickerId}
              caption={session.caption}
              showDateStamp={session.showDateStamp}
              filledCount={session.filledCount}
              canUndo={session.canUndo}
              isCameraReady={camera.status === 'ready'}
              isCapturing={session.isCapturing}
              isExporting={session.isExporting}
              activeSlotIndex={session.activeSlotIndex}
              statusNotice={session.statusNotice}
              onSelectSticker={session.setSelectedStickerId}
              onMoveSticker={session.moveSticker}
              onChangeEffects={session.setEffects}
              onRetakeSlot={session.retakeSlot}
              onReplaceSlotFile={(slotIndex, files) => session.uploadFiles(files, slotIndex)}
              onClearSlot={session.clearSlot}
              onSwapCut={session.swapCut}
              onUndo={session.undoLastChange}
              onResetSession={session.resetSession}
              onDownloadStrip={session.downloadStrip}
            />

            <StudioControls
              layoutId={session.layoutId}
              onSelectLayout={session.setLayoutId}
              slotCount={session.layout.slotCount}
              splitMode={session.splitMode}
              onChangeSplitMode={session.setSplitMode}
              filterId={session.filterId}
              onSelectFilter={session.setFilterId}
              effects={session.effects}
              onChangeEffects={session.setEffects}
              frameId={session.frameId}
              onSelectFrame={session.setFrameId}
              frameOverlay={session.frameOverlay}
              onSelectFrameOverlay={session.setFrameOverlay}
              bakePoseOverlay={session.bakePoseOverlay}
              onToggleBakePoseOverlay={() => session.setBakePoseOverlay((prev) => !prev)}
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
            />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;

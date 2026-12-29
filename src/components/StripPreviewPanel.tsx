import { useEffect, useMemo, useRef, useState } from 'react';
import { isStripSeamless } from '../config/effectTargets';
import { getFrameGalleryTemplate } from '../config/frameGallery';
import { getFilterPreset } from '../config/presets';
import { resolveEffectiveLayout } from '../config/printWindowConfig';
import { resolveFilterIdForSlot } from '../config/slotStyleOverrides';
import { renderPhotoStrip } from '../engine/canvasRenderer';
import { resolveEffectiveCaptureMode } from '../engine/captureLifecycle';
import { computeStripGeometry } from '../engine/layoutMath';
import { playPrintDeliver } from '../engine/shutterAudio';
import { useCanvasDrag } from '../hooks/useCanvasDrag';
import { useMotionPlayback } from '../hooks/useMotionPlayback';
import type {
  CapturedShot, EffectOptions, FilterPreset, FrameOverlayId, FramePreset,
  LayoutPreset, MotionPlaybackStyle, PaperBackgroundConfig, SplitMode, StripSticker, StyleOverridesMap,
} from '../types/booth';
import type { InlineCameraProps } from '../types/inlineCamera';
import { CameraEmptyState } from './CameraEmptyState';
import { CapturePaceToggle } from './CapturePaceToggle';
import { DispenserActionsFooter, DispenserHeader } from './DispenserActions';
import { DispenserChute } from './DispenserChute';
import { FaceArPicker } from './FaceArPicker';
import { HybridCameraStage } from './HybridCameraStage';
import { MotionExportBar } from './MotionExportBar';
import { SlotLiveCameraOverlay } from './SlotLiveCameraOverlay';
import { ViewfinderFooter } from './ViewfinderFooter';
import { ViewfinderToolbar } from './ViewfinderToolbar';

interface StripPreviewPanelProps {
  shots: ReadonlyArray<CapturedShot | null>; layout: LayoutPreset; splitMode: SplitMode;
  filter: FilterPreset; styleOverrides?: StyleOverridesMap; frame: FramePreset;
  paperBackground: PaperBackgroundConfig; frameOverlay: FrameOverlayId; cutPoseIds: ReadonlyArray<string>;
  bakePoseOverlay: boolean; effects: EffectOptions; stickers: ReadonlyArray<StripSticker>;
  selectedStickerId: string | null; caption: string; showDateStamp: boolean; soundEnabled: boolean;
  filledCount: number; canUndo: boolean; isCapturing: boolean; isExporting: boolean; exportingMotionFormat?: 'gif' | 'video' | null;
  motionStyle: MotionPlaybackStyle; onToggleMotionStyle: () => void; onDownloadMotion: (format: 'gif' | 'video') => void;
  statusNotice: string | null; replaySignal?: number;
  onToggleEditStrip: () => void; onSelectSticker: (id: string | null) => void;
  onMoveSticker: (id: string, xPct: number, yPct: number) => void;
  onChangeEffects: (next: EffectOptions) => void; onUndo: () => void; onResetSession: () => void;
  onDownloadStrip: () => void; onOpenCamera: () => void; onUploadFiles: (files: FileList) => void;
  inlineCamera: InlineCameraProps;
}

export function StripPreviewPanel(props: StripPreviewPanelProps) {
  const {
    shots, layout, splitMode, filter, styleOverrides, frame, paperBackground, frameOverlay, cutPoseIds, bakePoseOverlay,
    effects, stickers, selectedStickerId, caption, showDateStamp, soundEnabled,
    filledCount, canUndo, isCapturing, isExporting, exportingMotionFormat = null, motionStyle, onToggleMotionStyle, onDownloadMotion,
    statusNotice, replaySignal, onToggleEditStrip,
    onSelectSticker, onMoveSticker, onChangeEffects, onUndo, onResetSession, onDownloadStrip,
    onOpenCamera, onUploadFiles, inlineCamera,
  } = props;

  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const trayViewportRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const prevFilledRef = useRef<number>(filledCount);
  const prevReplayRef = useRef(0);
  const renderSeqRef = useRef(0);
  const deliveryTimerRef = useRef<number | null>(null);
  const [fontsReadyTick, setFontsReadyTick] = useState(0);
  const [isDelivering, setIsDelivering] = useState(false);
  const [justDelivered, setJustDelivered] = useState(false);

  const effectiveLayout = useMemo(
    () => resolveEffectiveLayout(layout, effects.printWindow, splitMode, paperBackground, frame.id),
    [effects.printWindow, frame.id, layout, paperBackground, splitMode],
  );
  const isSeamless = isStripSeamless(layout.id, paperBackground, frame.id);
  const activeTemplate = isSeamless ? null : getFrameGalleryTemplate(paperBackground.frameTemplateId);
  const geometry = useMemo(() => computeStripGeometry(effectiveLayout, 1, splitMode, activeTemplate?.collageSlots), [activeTemplate?.collageSlots, effectiveLayout, splitMode]);
  const isSlotView = inlineCamera.isOpen && inlineCamera.viewMode === 'slot';
  const motion = useMotionPlayback(shots, motionStyle, inlineCamera.isOpen);
  const previewAspect = geometry.width / Math.max(1, geometry.height);
  const previewMaxWidthCss = `min(100%, 560px, calc(clamp(${layout.id === '6cut' ? 350 : 430}px, 100dvh - 340px, ${layout.id === '6cut' ? 460 : 540}px) * ${previewAspect.toFixed(4)}))`;
  const slotFitWidthCss = layout.id === '4cut' ? 'min(100%, 420px)' : `min(100%, 520px, calc(clamp(420px, 100dvh - 300px, 580px) * ${previewAspect.toFixed(4)}))`;
  const displayMaxWidthCss = isSlotView ? slotFitWidthCss : previewMaxWidthCss;

  const triggerDelivery = () => {
    if (deliveryTimerRef.current !== null) window.clearTimeout(deliveryTimerRef.current);
    setIsDelivering(false); setJustDelivered(false);
    if (soundEnabled) playPrintDeliver();
    window.requestAnimationFrame(() => {
      setIsDelivering(true);
      deliveryTimerRef.current = window.setTimeout(() => { setIsDelivering(false); setJustDelivered(true); deliveryTimerRef.current = null; }, 1450);
    });
  };

  useEffect(() => {
    const slotTotal = geometry.slots.length;
    if (filledCount === 0) setJustDelivered(false);
    else if (slotTotal > 0 && filledCount === slotTotal && prevFilledRef.current < filledCount) triggerDelivery();
    prevFilledRef.current = filledCount;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filledCount, geometry.slots.length]);

  useEffect(() => {
    if (replaySignal && replaySignal > prevReplayRef.current && filledCount > 0) triggerDelivery();
    prevReplayRef.current = replaySignal ?? 0;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [replaySignal]);

  useEffect(() => {
    if (inlineCamera.isOpen) window.requestAnimationFrame(() => inlineCamera.onReattachStream());
  }, [inlineCamera.isOpen, inlineCamera.viewMode, inlineCamera.onReattachStream]);

  useEffect(() => {
    if (!isSlotView || !trayViewportRef.current || !canvasRef.current) return;
    const slot = geometry.slots[inlineCamera.focusSlot];
    if (!slot) return;
    const vp = trayViewportRef.current;
    const canvasH = canvasRef.current.getBoundingClientRect().height;
    if (canvasH <= 0) return;
    const slotCenterY = ((slot.y + slot.height / 2) / geometry.height) * canvasH;
    const targetTop = Math.max(0, Math.round(slotCenterY - vp.clientHeight * 0.42));
    const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    vp.scrollTo({ top: targetTop, behavior: reduced ? 'auto' : 'smooth' });
  }, [geometry.height, geometry.slots, inlineCamera.focusSlot, isSlotView]);

  useEffect(() => () => {
    if (deliveryTimerRef.current !== null) window.clearTimeout(deliveryTimerRef.current);
  }, []);

  const { handlePointerDown, handlePointerMove, handlePointerUp } = useCanvasDrag({
    geometry, stickers, effects, onSelectSticker, onMoveSticker, onChangeEffects,
  });

  useEffect(() => {
    let active = true;
    document.fonts?.ready.then(() => { if (active) setFontsReadyTick((n) => n + 1); }).catch(() => undefined);
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || (inlineCamera.isOpen && inlineCamera.viewMode === 'hybrid')) return;
    const seq = ++renderSeqRef.current;
    const targetCanvas = document.createElement('canvas');
    let cancelled = false;
    renderPhotoStrip(targetCanvas, motion.activeShots, {
      layout, splitMode, filter, slotFilterOverrides: styleOverrides?.slotFilters,
      frame, paperBackground, frameOverlay, cutOverlayOverrides: styleOverrides?.cutOverlays,
      cutPoseIds, bakePoseOverlay, effects, stickers, selectedStickerId, caption, showDateStamp,
      scale: 1, skipForeground: isSlotView, shouldAbort: () => cancelled || seq !== renderSeqRef.current,
    }).then(() => {
      if (cancelled || seq !== renderSeqRef.current) return;
      if (canvas.width !== targetCanvas.width) canvas.width = targetCanvas.width;
      if (canvas.height !== targetCanvas.height) canvas.height = targetCanvas.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(targetCanvas, 0, 0);
    }).catch(() => undefined);
    return () => { cancelled = true; };
  }, [
    bakePoseOverlay, caption, cutPoseIds, effects, filter, fontsReadyTick, frame, frameOverlay,
    inlineCamera.isOpen, inlineCamera.viewMode, layout, motion.activeShots, paperBackground, selectedStickerId,
    showDateStamp, splitMode, stickers, styleOverrides,
  ]);

  const activeSlotObj = geometry.slots[inlineCamera.focusSlot];
  const cutIndex = splitMode === 'half' ? Math.floor(inlineCamera.focusSlot / 2) : inlineCamera.focusSlot;
  const activeSlotFilter = getFilterPreset(resolveFilterIdForSlot(inlineCamera.focusSlot, filter.id, styleOverrides?.slotFilters));
  const effectiveCaptureMode = resolveEffectiveCaptureMode(inlineCamera.captureMode, inlineCamera.timerSeconds);
  const frameTag = activeSlotObj
    ? (splitMode === 'half' ? `CUT ${activeSlotObj.label}` : `FRAME ${String(cutIndex + 1).padStart(2, '0')} / ${String(geometry.slots.length).padStart(2, '0')}`)
    : 'CUT 01L';
  const shutterLabel = inlineCamera.isSlotTargeted && activeSlotObj ? `Shoot ${activeSlotObj.label}`
    : (effectiveCaptureMode === 'single' && activeSlotObj ? `Take ${activeSlotObj.label}`
      : (splitMode === 'half' && inlineCamera.captureSide !== 'all' ? `Shoot ${inlineCamera.captureSide === 'left' ? 'Left (L)' : 'Right (R)'}` : `Start ${layout.shortLabel}`));
  const isCameraReady = inlineCamera.cameraStatus === 'ready';

  return (
    <section ref={sectionRef} aria-label="Live Photo Strip Preview" className="flex flex-col rounded-2xl border p-3 sm:p-4" style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)' }}>
      <DispenserHeader filledCount={filledCount} slotCount={geometry.slots.length} canUndo={canUndo} isCapturing={isCapturing} onUndo={onUndo} onResetSession={onResetSession} />

      <DispenserChute
        isDelivering={isDelivering} isLive={inlineCamera.isOpen}
        scrollableViewport={isSlotView && layout.id === '4cut'} viewportRef={trayViewportRef}
        statusText={inlineCamera.isOpen ? (geometry.slots.length > 1 ? `LIVE · ${frameTag} · ${effectiveCaptureMode === 'single' ? '1-BY-1' : 'AUTO'}` : `LIVE · ${frameTag}`) : undefined}
        toolbar={inlineCamera.isOpen ? (
          <ViewfinderToolbar
            cameraViewMode={inlineCamera.viewMode} onToggleCameraViewMode={inlineCamera.onToggleViewMode}
            frameTag={frameTag} filterLabel={activeSlotFilter.label} devices={inlineCamera.devices}
            selectedDeviceId={inlineCamera.selectedDeviceId} onStartCamera={(id) => inlineCamera.onStartCamera(id)}
            splitMode={splitMode} captureSide={inlineCamera.captureSide} onChangeCaptureSide={inlineCamera.onChangeCaptureSide}
            isCapturing={isCapturing} showSplitLine={inlineCamera.showSplitLine} onToggleSplitLine={inlineCamera.onToggleSplitLine}
            ghostOverlay={inlineCamera.ghostOverlay} onToggleGhostOverlay={inlineCamera.onToggleGhostOverlay}
            ghostOpacity={inlineCamera.ghostOpacity} onChangeGhostOpacity={inlineCamera.onChangeGhostOpacity}
            ghostFlip={inlineCamera.ghostFlip} onToggleGhostFlip={inlineCamera.onToggleGhostFlip}
            mirror={inlineCamera.mirror} onToggleMirror={inlineCamera.onToggleMirror}
            cameraZoom={inlineCamera.cameraZoom} onChangeCameraZoom={inlineCamera.onChangeCameraZoom}
            cameraBrightness={inlineCamera.cameraBrightness} onChangeCameraBrightness={inlineCamera.onChangeCameraBrightness}
            showCompositionGrid={inlineCamera.showCompositionGrid} onToggleCompositionGrid={inlineCamera.onToggleCompositionGrid}
          />
        ) : undefined}
        overlay={isSlotView && !isCameraReady ? (
          <div className="absolute inset-0 z-10 bg-[#161514]/88">
            <CameraEmptyState
              cameraStatus={inlineCamera.cameraStatus} cameraError={inlineCamera.cameraError}
              onStartCamera={() => inlineCamera.onStartCamera()} onTriggerUpload={() => fileInputRef.current?.click()}
            />
          </div>
        ) : undefined}
      >
        {inlineCamera.isOpen && inlineCamera.viewMode === 'hybrid' ? (
            <HybridCameraStage
              videoRef={inlineCamera.videoRef} cameraStatus={inlineCamera.cameraStatus} cameraError={inlineCamera.cameraError}
              onStartCamera={inlineCamera.onStartCamera} mirror={inlineCamera.mirror} splitMode={splitMode}
              cameraZoom={inlineCamera.cameraZoom} hasHardwareWide={inlineCamera.hasHardwareWide}
            cameraBrightness={inlineCamera.cameraBrightness} showCompositionGrid={inlineCamera.showCompositionGrid}
            showSplitLine={inlineCamera.showSplitLine} ghostOverlay={inlineCamera.ghostOverlay}
            ghostOpacity={inlineCamera.ghostOpacity} ghostFlip={inlineCamera.ghostFlip} frameOverlay={frameOverlay}
            customPoseIds={cutPoseIds} showIdeaCard={inlineCamera.showIdeaCard}
            customRefImageUrl={inlineCamera.customRefImageUrl} onCycleCutPose={inlineCamera.onCycleCutPose}
            onToggleIdeaCard={inlineCamera.onToggleIdeaCard} onClearPoseRefImage={inlineCamera.onClearPoseRefImage}
            filter={filter} faceArFilter={inlineCamera.faceArFilter} styleOverrides={styleOverrides} effects={effects} frame={frame} paperBackground={paperBackground}
            activeCountdown={inlineCamera.activeCountdown} focusSlot={inlineCamera.focusSlot}
            shots={shots} cuts={geometry.cuts} slots={geometry.slots} isCapturing={isCapturing}
            flashActive={inlineCamera.flashActive} layoutAspect={effectiveLayout.slotAspect}
            onSelectSlot={inlineCamera.onSelectSlot} onTriggerUpload={() => fileInputRef.current?.click()}
          />
        ) : (
          <div className="relative inline-block" style={{ width: '100%', maxWidth: displayMaxWidthCss }}>
            <canvas
              ref={canvasRef} onPointerDown={handlePointerDown} onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp} onPointerCancel={handlePointerUp}
              className={`block w-full rounded-[2px] shadow-md ${
                !inlineCamera.isOpen && (stickers.length > 0 || effects.printWindow.enabled) ? 'touch-none cursor-grab active:cursor-grabbing' : ''
              }`}
              style={{ height: 'auto', aspectRatio: `${geometry.width} / ${geometry.height}` }}
            />
            {isSlotView && (
              <SlotLiveCameraOverlay
                geometry={geometry} focusSlot={inlineCamera.focusSlot} shots={shots} splitMode={splitMode}
                videoRef={inlineCamera.videoRef} cameraStatus={inlineCamera.cameraStatus} mirror={inlineCamera.mirror}
                cameraZoom={inlineCamera.cameraZoom} hasHardwareWide={inlineCamera.hasHardwareWide} cameraBrightness={inlineCamera.cameraBrightness}
                showCompositionGrid={inlineCamera.showCompositionGrid} ghostOverlay={inlineCamera.ghostOverlay}
                ghostOpacity={inlineCamera.ghostOpacity} ghostFlip={inlineCamera.ghostFlip} filter={filter} faceArFilter={inlineCamera.faceArFilter} styleOverrides={styleOverrides}
                frame={frame} paperBackground={paperBackground} isSeamless={isSeamless} frameOverlay={frameOverlay} cutPoseIds={cutPoseIds}
                caption={caption} stickers={stickers} effects={effects} activeCountdown={inlineCamera.activeCountdown} flashActive={inlineCamera.flashActive}
                isCapturing={isCapturing} onSelectSlot={inlineCamera.onSelectSlot}
              />
            )}
          </div>
        )}
      </DispenserChute>

      {!inlineCamera.isOpen && motion.hasMotion && (
        <MotionExportBar
          isPlaying={motion.isPlaying} onTogglePlay={motion.togglePlay} motionStyle={motionStyle} onToggleStyle={onToggleMotionStyle}
          exportingFormat={exportingMotionFormat} isDisabled={isCapturing || filledCount === 0}
          onSaveGif={() => onDownloadMotion('gif')} onSaveVideo={() => onDownloadMotion('video')}
        />
      )}
      {inlineCamera.isOpen && (
        <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2">
          <FaceArPicker value={inlineCamera.faceArFilter} onChange={inlineCamera.onChangeFaceArFilter} disabled={isCapturing} variant="bar" />
          {geometry.slots.length > 1 && (
            <CapturePaceToggle captureMode={inlineCamera.captureMode} timerSeconds={inlineCamera.timerSeconds} isCapturing={isCapturing} onChangeCaptureMode={inlineCamera.onChangeCaptureMode} />
          )}
        </div>
      )}
      {inlineCamera.isOpen ? (
        <ViewfinderFooter
          timerSeconds={inlineCamera.timerSeconds} onChangeTimer={inlineCamera.onChangeTimer} motionDuration={inlineCamera.motionDuration}
          onChangeMotionDuration={inlineCamera.onChangeMotionDuration} isRecordingMotion={inlineCamera.isRecordingMotion}
          isCapturing={isCapturing} isCameraReady={isCameraReady} shutterLabel={shutterLabel} onCloseCamera={inlineCamera.onClose}
          onStartCapture={inlineCamera.onStartCapture} onCancelCapture={inlineCamera.onCancelCapture}
        />
      ) : (
        <DispenserActionsFooter
          filledCount={filledCount} isCapturing={isCapturing} isExporting={isExporting}
          showDeliveredBanner={justDelivered && filledCount > 0 && !isDelivering} stickerCount={stickers.length}
          onOpenCamera={onOpenCamera} onTriggerUpload={() => fileInputRef.current?.click()} onOpenStickers={onToggleEditStrip} onDownloadStrip={onDownloadStrip}
        />
      )}
      <input ref={fileInputRef} type="file" accept="image/*" multiple className="hidden" aria-label="Upload photos to strip slots"
        onChange={(e) => { if (e.target.files && e.target.files.length > 0) { onUploadFiles(e.target.files); e.target.value = ''; } }}
      />
      {statusNotice && <p role="status" className="mt-2 text-center text-xs font-medium" style={{ color: 'var(--hb-muted)' }}>{statusNotice}</p>}
    </section>
  );
}

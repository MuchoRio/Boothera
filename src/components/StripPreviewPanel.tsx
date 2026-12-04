import { useEffect, useMemo, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { resolveEffectiveLayout } from '../config/printWindowConfig';
import { renderPhotoStrip } from '../engine/canvasRenderer';
import { computeStripGeometry } from '../engine/layoutMath';
import { playPrintDeliver } from '../engine/shutterAudio';
import { useCanvasDrag } from '../hooks/useCanvasDrag';
import type {
  CapturedShot, EffectOptions, FilterPreset, FrameOverlayId, FramePreset,
  LayoutPreset, PaperBackgroundConfig, SplitMode, StripSticker,
} from '../types/booth';
import { CameraEmptyState } from './CameraEmptyState';
import { DispenserActionsFooter, DispenserHeader } from './DispenserActions';
import { DispenserChute } from './DispenserChute';
import { HybridCameraStage, type InlineCameraProps } from './HybridCameraStage';
import { SlotLiveCameraOverlay } from './SlotLiveCameraOverlay';
import { ViewfinderFooter } from './ViewfinderFooter';
import { ViewfinderToolbar } from './ViewfinderToolbar';

interface StripPreviewPanelProps {
  shots: ReadonlyArray<CapturedShot | null>;
  layout: LayoutPreset;
  splitMode: SplitMode;
  filter: FilterPreset;
  frame: FramePreset;
  paperBackground: PaperBackgroundConfig;
  frameOverlay: FrameOverlayId;
  cutPoseIds: ReadonlyArray<string>;
  bakePoseOverlay: boolean;
  effects: EffectOptions;
  stickers: ReadonlyArray<StripSticker>;
  selectedStickerId: string | null;
  caption: string;
  showDateStamp: boolean;
  soundEnabled: boolean;
  filledCount: number;
  canUndo: boolean;
  isCapturing: boolean;
  isExporting: boolean;
  statusNotice: string | null;
  replaySignal?: number;
  isEditStripOpen: boolean;
  hasStripDecor: boolean;
  onToggleEditStrip: () => void;
  onSelectSticker: (id: string | null) => void;
  onMoveSticker: (id: string, xPct: number, yPct: number) => void;
  onChangeEffects: (next: EffectOptions) => void;
  onUndo: () => void;
  onResetSession: () => void;
  onDownloadStrip: () => void;
  onOpenCamera: () => void;
  onUploadFiles: (files: FileList) => void;
  inlineCamera: InlineCameraProps;
}

export function StripPreviewPanel(props: StripPreviewPanelProps) {
  const {
    shots, layout, splitMode, filter, frame, paperBackground, frameOverlay, cutPoseIds, bakePoseOverlay,
    effects, stickers, selectedStickerId, caption, showDateStamp, soundEnabled,
    filledCount, canUndo, isCapturing, isExporting, statusNotice, replaySignal,
    isEditStripOpen, hasStripDecor, onToggleEditStrip,
    onSelectSticker, onMoveSticker, onChangeEffects, onUndo, onResetSession, onDownloadStrip,
    onOpenCamera, onUploadFiles, inlineCamera,
  } = props;

  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const prevFilledRef = useRef<number>(filledCount);
  const prevReplayRef = useRef(0);
  const deliveryTimerRef = useRef<number | null>(null);
  const [fontsReadyTick, setFontsReadyTick] = useState(0);
  const [isDelivering, setIsDelivering] = useState(false);
  const [justDelivered, setJustDelivered] = useState(false);

  const effectiveLayout = useMemo(
    () => resolveEffectiveLayout(layout, effects.printWindow, splitMode, paperBackground, frame.id),
    [effects.printWindow, frame.id, layout, paperBackground, splitMode],
  );
  const geometry = useMemo(() => computeStripGeometry(effectiveLayout, 1, splitMode), [effectiveLayout, splitMode]);
  const isSlotView = inlineCamera.isOpen && inlineCamera.viewMode === 'slot';
  const maxPreviewHeight = isSlotView ? (layout.id === '6cut' ? 400 : 480) : (layout.id === '6cut' ? 340 : 420);
  const maxPreviewWidth = Math.max(120, Math.round((maxPreviewHeight * geometry.width) / Math.max(1, geometry.height)));

  const triggerDelivery = () => {
    if (deliveryTimerRef.current !== null) window.clearTimeout(deliveryTimerRef.current);
    setIsDelivering(false);
    setJustDelivered(false);
    if (soundEnabled) playPrintDeliver();
    window.requestAnimationFrame(() => {
      setIsDelivering(true);
      deliveryTimerRef.current = window.setTimeout(() => {
        setIsDelivering(false);
        setJustDelivered(true);
        deliveryTimerRef.current = null;
      }, 1450);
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
    renderPhotoStrip(canvas, shots, {
      layout, splitMode, filter, frame, paperBackground, frameOverlay, cutPoseIds, bakePoseOverlay,
      effects, stickers, selectedStickerId, caption, showDateStamp, scale: 1,
    }).catch(() => undefined);
  }, [
    bakePoseOverlay, caption, cutPoseIds, effects, filter, fontsReadyTick, frame, frameOverlay,
    inlineCamera.isOpen, inlineCamera.viewMode, layout, paperBackground, selectedStickerId, shots, showDateStamp, splitMode, stickers,
  ]);

  const activeSlotObj = geometry.slots[inlineCamera.focusSlot];
  const cutIndex = splitMode === 'half' ? Math.floor(inlineCamera.focusSlot / 2) : inlineCamera.focusSlot;
  const frameTag = activeSlotObj
    ? (splitMode === 'half' ? `CUT ${activeSlotObj.label}` : `FRAME ${String(cutIndex + 1).padStart(2, '0')} / ${String(geometry.slots.length).padStart(2, '0')}`)
    : 'CUT 01L';
  const shutterLabel = inlineCamera.isSlotTargeted && activeSlotObj
    ? `Shoot ${activeSlotObj.label}`
    : (splitMode === 'half' && inlineCamera.captureSide !== 'all'
      ? `Shoot ${inlineCamera.captureSide === 'left' ? 'Left (L)' : 'Right (R)'}`
      : `Start ${layout.shortLabel}`);
  const isCameraReady = inlineCamera.cameraStatus === 'ready';

  return (
    <section
      ref={sectionRef}
      aria-label="Live Photo Strip Preview"
      className="flex flex-col rounded-2xl border p-3 sm:p-4"
      style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)' }}
    >
      <DispenserHeader
        filledCount={filledCount} slotCount={geometry.slots.length} canUndo={canUndo}
        isCapturing={isCapturing} isEditStripOpen={isEditStripOpen} hasStripDecor={hasStripDecor}
        onToggleEditStrip={onToggleEditStrip} onUndo={onUndo} onResetSession={onResetSession}
      />

      <DispenserChute
        isDelivering={isDelivering}
        isLive={inlineCamera.isOpen}
        statusText={inlineCamera.isOpen ? `LIVE · ${frameTag}` : undefined}
        toolbar={inlineCamera.isOpen ? (
          <ViewfinderToolbar
            cameraViewMode={inlineCamera.viewMode} onToggleCameraViewMode={inlineCamera.onToggleViewMode}
            frameTag={frameTag} filterLabel={filter.label}
            devices={inlineCamera.devices} selectedDeviceId={inlineCamera.selectedDeviceId}
            onStartCamera={(id) => inlineCamera.onStartCamera(id)}
            splitMode={splitMode} captureSide={inlineCamera.captureSide}
            onChangeCaptureSide={inlineCamera.onChangeCaptureSide} isCapturing={isCapturing}
            showSplitLine={inlineCamera.showSplitLine} onToggleSplitLine={inlineCamera.onToggleSplitLine}
            ghostOverlay={inlineCamera.ghostOverlay} onToggleGhostOverlay={inlineCamera.onToggleGhostOverlay}
            ghostOpacity={inlineCamera.ghostOpacity} onChangeGhostOpacity={inlineCamera.onChangeGhostOpacity}
            ghostFlip={inlineCamera.ghostFlip} onToggleGhostFlip={inlineCamera.onToggleGhostFlip}
            mirror={inlineCamera.mirror} onToggleMirror={inlineCamera.onToggleMirror}
          />
        ) : undefined}
        overlay={isSlotView && !isCameraReady ? (
          <div className="absolute inset-0 z-10 bg-[#161514]/88">
            <CameraEmptyState
              cameraStatus={inlineCamera.cameraStatus} cameraError={inlineCamera.cameraError}
              onStartCamera={() => inlineCamera.onStartCamera()}
              onTriggerUpload={() => fileInputRef.current?.click()}
            />
          </div>
        ) : undefined}
      >
        {inlineCamera.isOpen && inlineCamera.viewMode === 'hybrid' ? (
          <HybridCameraStage
            videoRef={inlineCamera.videoRef} cameraStatus={inlineCamera.cameraStatus} cameraError={inlineCamera.cameraError}
            onStartCamera={inlineCamera.onStartCamera} mirror={inlineCamera.mirror} splitMode={splitMode}
            showSplitLine={inlineCamera.showSplitLine} ghostOverlay={inlineCamera.ghostOverlay}
            ghostOpacity={inlineCamera.ghostOpacity} ghostFlip={inlineCamera.ghostFlip} frameOverlay={frameOverlay}
            customPoseIds={cutPoseIds} showIdeaCard={inlineCamera.showIdeaCard}
            customRefImageUrl={inlineCamera.customRefImageUrl} onCycleCutPose={inlineCamera.onCycleCutPose}
            onToggleIdeaCard={inlineCamera.onToggleIdeaCard} onClearPoseRefImage={inlineCamera.onClearPoseRefImage}
            filter={filter} effects={effects} frame={frame} paperBackground={paperBackground}
            activeCountdown={inlineCamera.activeCountdown} focusSlot={inlineCamera.focusSlot}
            shots={shots} cuts={geometry.cuts} slots={geometry.slots} isCapturing={isCapturing}
            flashActive={inlineCamera.flashActive} layoutAspect={layout.slotAspect}
            onSelectSlot={inlineCamera.onSelectSlot} onTriggerUpload={() => fileInputRef.current?.click()}
          />
        ) : (
          <div className="relative inline-block" style={{ width: '100%', maxWidth: `min(100%, ${maxPreviewWidth}px)` }}>
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown} onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp} onPointerCancel={handlePointerUp}
              className={`block w-full rounded-[2px] shadow-md ${
                !inlineCamera.isOpen && (stickers.length > 0 || effects.printWindow.enabled)
                  ? 'touch-none cursor-grab active:cursor-grabbing'
                  : ''
              }`}
              style={{ height: 'auto', aspectRatio: `${geometry.width} / ${geometry.height}` }}
            />
            {isSlotView && (
              <SlotLiveCameraOverlay
                geometry={geometry} focusSlot={inlineCamera.focusSlot} shots={shots} splitMode={splitMode}
                videoRef={inlineCamera.videoRef} cameraStatus={inlineCamera.cameraStatus} mirror={inlineCamera.mirror}
                ghostOverlay={inlineCamera.ghostOverlay} ghostOpacity={inlineCamera.ghostOpacity}
                ghostFlip={inlineCamera.ghostFlip} filter={filter} effects={effects}
                activeCountdown={inlineCamera.activeCountdown} flashActive={inlineCamera.flashActive}
                isCapturing={isCapturing} onSelectSlot={inlineCamera.onSelectSlot}
              />
            )}
          </div>
        )}
      </DispenserChute>

      {!inlineCamera.isOpen && justDelivered && filledCount > 0 && !isDelivering && (
        <div
          className="hb-drawer-in mt-3 flex items-center justify-between gap-2 rounded-xl border px-3 py-2"
          style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
        >
          <span className="font-mono-tabular text-[11px] font-semibold" style={{ color: 'var(--hb-ink)' }}>
            Fresh off the booth
          </span>
          <button
            type="button" disabled={isExporting || isCapturing} onClick={onDownloadStrip}
            className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-xs font-semibold disabled:opacity-45"
            style={{ backgroundColor: 'var(--hb-ink)', color: 'var(--hb-surface)' }}
          >
            <Download className="h-3.5 w-3.5" /><span>Save PNG</span>
          </button>
        </div>
      )}

      {inlineCamera.isOpen ? (
        <ViewfinderFooter
          timerSeconds={inlineCamera.timerSeconds} onChangeTimer={inlineCamera.onChangeTimer}
          isCapturing={isCapturing} isCameraReady={isCameraReady} shutterLabel={shutterLabel}
          onCloseCamera={inlineCamera.onClose} onStartCapture={inlineCamera.onStartCapture}
          onCancelCapture={inlineCamera.onCancelCapture}
        />
      ) : (
        <DispenserActionsFooter
          filledCount={filledCount} isCapturing={isCapturing} isExporting={isExporting}
          onOpenCamera={onOpenCamera} onTriggerUpload={() => fileInputRef.current?.click()}
          onDownloadStrip={onDownloadStrip}
        />
      )}

      <input
        ref={fileInputRef} type="file" accept="image/*" multiple className="hidden" aria-label="Upload photos to strip slots"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            onUploadFiles(e.target.files);
            e.target.value = '';
          }
        }}
      />

      {statusNotice && (
        <p role="status" className="mt-2 text-center text-xs font-medium" style={{ color: 'var(--hb-muted)' }}>
          {statusNotice}
        </p>
      )}
    </section>
  );
}

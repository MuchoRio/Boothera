import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { buildSampleMatchPanels, type SampleLiveLayoutMode, type SampleLiveLayoutPreference } from '../config/sampleLibrary';
import { hitTestSamplePanelAtPoint } from '../engine/poseFitMath';
import { computeSampleMatchGeometry, renderSampleMatchCanvas } from '../engine/sampleMatchRenderer';
import { playPrintDeliver } from '../engine/shutterAudio';
import { hitTestSticker } from '../engine/stickerRenderer';
import type { CameraDeviceOption } from '../hooks/useCameraStream';
import { useMotionPlayback } from '../hooks/useMotionPlayback';
import { useStickerDrag } from '../hooks/useStickerDrag';
import type {
  CameraStatus, CapturedShot, EffectOptions, FilterPreset, FramePreset,
  MotionClipDuration, MotionPlaybackStyle, PaperBackgroundConfig, StripSticker, TimerSeconds,
} from '../types/booth';
import type { SampleAssetItem, SampleCaptureMode, SampleMatchConfig } from '../types/sampleMatch';
import { DispenserActionsFooter } from './DispenserActions';
import { DispenserChute } from './DispenserChute';
import { MotionExportBar } from './MotionExportBar';
import { PoseMatchHeader } from './PoseMatchHeader';
import { PoseRetakeBar } from './PoseRetakeBar';
import { SampleLiveToolbar } from './SampleLiveToolbar';
import { SampleMatchLiveStack } from './SampleMatchLiveStack';
import { ViewfinderFooter } from './ViewfinderFooter';

interface SampleMatchStageProps {
  config: SampleMatchConfig; pairSamples: ReadonlyArray<SampleAssetItem | null>; pairAspects: ReadonlyArray<number>;
  userShots: ReadonlyArray<CapturedShot | null>; userSlotCount: number; filledCount: number; focusUserSlot: number; selectedUserSlot: number | null;
  filter: FilterPreset; effects: Pick<EffectOptions, 'grainLevel' | 'vignette' | 'ledDateStamp'>;
  frame: FramePreset; paperBackground?: PaperBackgroundConfig;
  caption: string; showDateStamp: boolean; soundEnabled: boolean; videoRef: React.RefObject<HTMLVideoElement | null>;
  stickers: ReadonlyArray<StripSticker>; selectedStickerId: string | null;
  cameraStatus: CameraStatus; cameraError: string | null; devices: CameraDeviceOption[]; selectedDeviceId: string;
  isCameraOpen: boolean; isCapturing: boolean; isRecordingMotion?: boolean; isExporting: boolean; exportingMotionFormat?: 'gif' | 'video' | null;
  activeCountdown: number | null; flashActive: boolean; statusNotice: string | null;
  mirror: boolean; cameraZoom: number; cameraBrightness: number; hasHardwareWide: boolean; showCompositionGrid: boolean;
  timerSeconds: TimerSeconds; motionDuration: MotionClipDuration; motionStyle: MotionPlaybackStyle;
  onStartCamera: () => void; onSwitchCamera: (deviceId: string) => void; onReattachStream: () => void;
  onOpenCamera: () => void; onCloseCamera: () => void; onStartCapture: () => void; onCancelCapture: () => void;
  onSelectUserSlot: (idx: number) => void; onToggleMirror: () => void; onChangeZoom: (val: number) => void; onToggleWideCam: () => void;
  onToggleGrid: () => void; onChangeTimer: (sec: TimerSeconds) => void; onChangeMotionDuration: (sec: MotionClipDuration) => void;
  onToggleMotionStyle: () => void; onChangeCaptureMode: (mode: SampleCaptureMode) => void;
  onToggleOutputLayout: () => void; onSwapPosition: () => void;
  onSelectSticker: (id: string | null) => void; onMoveSticker: (id: string, xPct: number, yPct: number) => void; onOpenStickers: () => void;
  onClearUserShots: () => void; onRetakeSlot: (idx: number) => void; onCropSlot: (idx: number) => void; onRetakeAll: () => void;
  onUploadUserPhotos: (files: FileList) => void; onDownloadPng: () => void; onDownloadMotion: (format: 'gif' | 'video') => void;
  onEditPosePair?: (pairIndex: number) => void;
}

export function SampleMatchStage(props: SampleMatchStageProps) {
  const {
    config, pairSamples, pairAspects, userShots, userSlotCount, filledCount, focusUserSlot, selectedUserSlot,
    filter, effects, frame, paperBackground, caption, showDateStamp, soundEnabled, videoRef, stickers, selectedStickerId,
    cameraStatus, cameraError, devices, selectedDeviceId, isCameraOpen, isCapturing, isRecordingMotion = false, isExporting, exportingMotionFormat = null,
    activeCountdown, flashActive, statusNotice, mirror, cameraZoom, cameraBrightness, hasHardwareWide,
    showCompositionGrid, timerSeconds, motionDuration, motionStyle, onStartCamera, onSwitchCamera, onReattachStream, onOpenCamera,
    onCloseCamera, onStartCapture, onCancelCapture, onSelectUserSlot, onToggleMirror,
    onChangeZoom, onToggleWideCam, onToggleGrid, onChangeTimer, onChangeMotionDuration, onToggleMotionStyle,
    onChangeCaptureMode, onToggleOutputLayout, onSwapPosition, onSelectSticker, onMoveSticker, onOpenStickers,
    onClearUserShots, onRetakeSlot, onCropSlot, onRetakeAll, onUploadUserPhotos, onDownloadPng, onDownloadMotion, onEditPosePair,
  } = props;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const renderSeqRef = useRef(0);
  const deliveryTimerRef = useRef<number | null>(null);
  const prevFilledRef = useRef(filledCount);
  const pendingDeliveryRef = useRef(false);
  const poseClickRef = useRef<{ pairIndex: number; x: number; y: number } | null>(null);
  const [liveLayoutPref, setLiveLayoutPref] = useState<SampleLiveLayoutPreference>('auto');
  const [trayView, setTrayView] = useState<'fit' | 'zoom'>('fit');
  const [fontsReadyTick, setFontsReadyTick] = useState(0);
  const [isDelivering, setIsDelivering] = useState(false);
  const [justDelivered, setJustDelivered] = useState(false);

  const panels = useMemo(() => buildSampleMatchPanels(config.pairCount, config.samplePosition), [config.pairCount, config.samplePosition]);
  const geometry = useMemo(() => computeSampleMatchGeometry(config, 1, pairAspects), [config, pairAspects]);
  const isSide = config.outputLayout === 'side';
  const isTallStack = (!isSide && config.pairCount > 1) || geometry.height / Math.max(1, geometry.width) > 1.45;
  const stripAspect = geometry.width / Math.max(1, geometry.height);
  const maxAllowedWidth = isSide ? 580 : 440;
  const fitWidthCss = `min(100%, ${maxAllowedWidth}px, calc(clamp(430px, 100dvh - 340px, 540px) * ${stripAspect.toFixed(4)}))`;
  const zoomWidthCss = `min(100%, ${isSide ? 580 : (geometry.height / Math.max(1, geometry.width) > 1.55 ? 380 : 440)}px)`;
  const stageMaxWidthCss = trayView === 'fit' ? fitWidthCss : zoomWidthCss;
  const framed = config.frameStyle === 'framed';
  const { handlePointerDown, handlePointerMove, handlePointerUp } = useStickerDrag({
    width: geometry.width, height: geometry.height, stickers, onSelectSticker, onMoveSticker,
  });
  const liveLayout: SampleLiveLayoutMode = liveLayoutPref === 'auto' ? config.outputLayout : liveLayoutPref;
  const motion = useMotionPlayback(userShots, motionStyle, isCameraOpen);

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    handlePointerDown(e);
    poseClickRef.current = null;
    if (!onEditPosePair) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const normX = (e.clientX - rect.left) / rect.width;
    const normY = (e.clientY - rect.top) / rect.height;
    if (stickers.length > 0 && hitTestSticker(stickers, normX, normY, geometry.width, geometry.height)) return;
    const hitPanel = hitTestSamplePanelAtPoint(normX, normY, geometry);
    if (hitPanel) poseClickRef.current = { pairIndex: hitPanel.pairIndex, x: e.clientX, y: e.clientY };
  };
  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    handlePointerUp();
    const pending = poseClickRef.current;
    poseClickRef.current = null;
    if (pending && onEditPosePair && Math.hypot(e.clientX - pending.x, e.clientY - pending.y) <= 6) {
      onEditPosePair(pending.pairIndex);
    }
  };
  const handleCanvasPointerCancel = () => { handlePointerUp(); poseClickRef.current = null; };

  useEffect(() => { setLiveLayoutPref('auto'); }, [config.outputLayout]);

  const triggerDelivery = useCallback(() => {
    if (deliveryTimerRef.current !== null) window.clearTimeout(deliveryTimerRef.current);
    setIsDelivering(false); setJustDelivered(false);
    if (soundEnabled) playPrintDeliver();
    window.requestAnimationFrame(() => {
      setIsDelivering(true);
      deliveryTimerRef.current = window.setTimeout(() => { setIsDelivering(false); setJustDelivered(true); deliveryTimerRef.current = null; }, 1450);
    });
  }, [soundEnabled]);

  useEffect(() => () => { if (deliveryTimerRef.current !== null) window.clearTimeout(deliveryTimerRef.current); }, []);

  useEffect(() => {
    if (filledCount < userSlotCount) {
      pendingDeliveryRef.current = false;
      setIsDelivering(false);
      setJustDelivered(false);
    } else if (userSlotCount > 0 && filledCount === userSlotCount && prevFilledRef.current < filledCount) {
      if (isCameraOpen) pendingDeliveryRef.current = true;
      else triggerDelivery();
    }
    prevFilledRef.current = filledCount;
  }, [filledCount, isCameraOpen, triggerDelivery, userSlotCount]);

  useEffect(() => {
    if (!isCameraOpen && pendingDeliveryRef.current && filledCount === userSlotCount) {
      pendingDeliveryRef.current = false;
      triggerDelivery();
    }
  }, [filledCount, isCameraOpen, triggerDelivery, userSlotCount]);

  useEffect(() => {
    let active = true;
    document.fonts?.ready.then(() => { if (active) setFontsReadyTick((n) => n + 1); }).catch(() => undefined);
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (isCameraOpen) window.requestAnimationFrame(() => onReattachStream());
  }, [config.pairCount, config.samplePosition, focusUserSlot, isCameraOpen, liveLayout, onReattachStream]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (isCameraOpen || !canvas) return;
    const seq = ++renderSeqRef.current;
    const targetCanvas = document.createElement('canvas');
    let cancelled = false;
    renderSampleMatchCanvas(targetCanvas, {
      config, pairSampleUrls: pairSamples.map((s) => s?.url ?? null), pairAspects, userShots: motion.activeShots,
      filter, frame, paperBackground,
      grainLevel: effects.grainLevel, vignette: effects.vignette, ledDateStamp: effects.ledDateStamp,
      caption, showDateStamp, stickers, selectedStickerId, scale: 1,
      shouldAbort: () => cancelled || seq !== renderSeqRef.current,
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
    caption, config, effects.grainLevel, effects.ledDateStamp, effects.vignette,
    filter, fontsReadyTick, frame, isCameraOpen, motion.activeShots, pairAspects, pairSamples, paperBackground,
    selectedStickerId, showDateStamp, stickers,
  ]);

  const activeUserPanel = panels.find((p) => p.role === 'user' && p.userShotIndex === focusUserSlot);
  const remainingCount = filledCount >= userSlotCount ? userSlotCount : userSlotCount - filledCount;
  const isRetakingTarget = userSlotCount === 1
    ? Boolean(userShots[0])
    : selectedUserSlot !== null && Boolean(userShots[selectedUserSlot]);
  const shutterLabel = userSlotCount === 1
    ? (isRetakingTarget ? 'Retake Photo' : (activeUserPanel ? `Shoot ${activeUserPanel.label}` : 'Shoot Photo'))
    : selectedUserSlot !== null
      ? `${isRetakingTarget ? 'Retake' : 'Shoot'} Pair 0${selectedUserSlot + 1}`
      : config.captureMode === 'single'
        ? `Take Pair 0${focusUserSlot + 1}`
        : remainingCount > 1 ? `Auto Shoot (${remainingCount})` : `Shoot Pair 0${focusUserSlot + 1}`;
  const orderTag = isSide ? (config.samplePosition === 'top' ? 'POSE LEFT' : 'YOU LEFT') : (config.samplePosition === 'top' ? 'POSE TOP' : 'YOU TOP');
  const statusText = isCameraOpen
    ? (userSlotCount > 1
      ? `PAIR 0${focusUserSlot + 1}/${userSlotCount} · ${config.captureMode === 'single' ? '1-BY-1' : 'AUTO'} · ${timerSeconds}S`
      : `PAIR 01 · ${liveLayout === 'side' ? 'SIDE VIEW' : 'STACK VIEW'}`)
    : `${orderTag} · ${isSide ? 'SIDE' : 'STACK'} · ${framed ? 'FRAMED' : 'BORDERLESS'}`;

  return (
    <section aria-label="Pose Match Preview" className="flex flex-col rounded-2xl border p-3 sm:p-4" style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)' }}>
      <PoseMatchHeader
        filledCount={filledCount} userSlotCount={userSlotCount} isCameraOpen={isCameraOpen}
        isTallStack={isTallStack} isCapturing={isCapturing} trayView={trayView}
        outputLayout={config.outputLayout} onChangeTrayView={setTrayView}
        onToggleOutputLayout={onToggleOutputLayout} onSwapPosition={onSwapPosition} onClearUserShots={onClearUserShots}
      />

      <DispenserChute
        isDelivering={isDelivering} isLive={isCameraOpen}
        scrollableViewport={!isCameraOpen && isTallStack && trayView === 'zoom'} statusText={statusText}
        toolbar={isCameraOpen ? (
          <SampleLiveToolbar
            samplePosition={config.samplePosition} liveLayout={liveLayout}
            showCompositionGrid={showCompositionGrid} mirror={mirror} cameraZoom={cameraZoom}
            devices={devices} selectedDeviceId={selectedDeviceId} isCapturing={isCapturing}
            onSwapPosition={onSwapPosition} onToggleLiveLayout={() => setLiveLayoutPref(liveLayout === 'side' ? 'stack' : 'side')}
            onToggleWideCam={onToggleWideCam} onToggleGrid={onToggleGrid} onToggleMirror={onToggleMirror} onSwitchCamera={onSwitchCamera}
          />
        ) : undefined}
      >
        {isCameraOpen ? (
          <SampleMatchLiveStack
            config={config} liveLayout={liveLayout} pairSamples={pairSamples} pairAspects={pairAspects} userShots={userShots}
            userSlotCount={userSlotCount} focusUserSlot={focusUserSlot} filter={filter} vignette={effects.vignette} frame={frame}
            paperBackground={paperBackground} caption={caption} showDateStamp={showDateStamp} videoRef={videoRef} cameraStatus={cameraStatus} cameraError={cameraError}
            mirror={mirror} cameraZoom={cameraZoom} cameraBrightness={cameraBrightness} hasHardwareWide={hasHardwareWide}
            showCompositionGrid={showCompositionGrid} isCapturing={isCapturing}
            activeCountdown={activeCountdown} flashActive={flashActive} onStartCamera={onStartCamera}
            onTriggerUpload={() => fileInputRef.current?.click()} onChangeZoom={onChangeZoom}
            onSelectUserSlot={onSelectUserSlot} onChangeCaptureMode={onChangeCaptureMode}
          />
        ) : (
          <div className="relative inline-block w-full" style={{ maxWidth: stageMaxWidthCss }}>
            <canvas
              ref={canvasRef}
              onPointerDown={handleCanvasPointerDown} onPointerMove={handlePointerMove}
              onPointerUp={handleCanvasPointerUp} onPointerCancel={handleCanvasPointerCancel}
              title={onEditPosePair ? 'Click any pose panel to crop or adjust framing' : undefined}
              className={`block w-full rounded-[2px] shadow-md ${stickers.length > 0 ? 'touch-none cursor-grab active:cursor-grabbing' : onEditPosePair ? 'cursor-pointer' : ''}`}
              style={{ height: 'auto', aspectRatio: `${geometry.width} / ${geometry.height}` }}
            />
          </div>
        )}
      </DispenserChute>

      {!isCameraOpen && filledCount > 0 && (
        <PoseRetakeBar userShots={userShots} userSlotCount={userSlotCount} isCapturing={isCapturing} onRetakeSlot={onRetakeSlot} onCropSlot={onCropSlot} onRetakeAll={onRetakeAll} />
      )}

      {!isCameraOpen && motion.hasMotion && (
          <MotionExportBar isPlaying={motion.isPlaying} onTogglePlay={motion.togglePlay} motionStyle={motionStyle} onToggleStyle={onToggleMotionStyle} exportingFormat={exportingMotionFormat} isDisabled={isCapturing || filledCount === 0} onSaveGif={() => onDownloadMotion('gif')} onSaveVideo={() => onDownloadMotion('video')} />
      )}

      {isCameraOpen ? (
        <ViewfinderFooter
          timerSeconds={timerSeconds} onChangeTimer={onChangeTimer}
          motionDuration={motionDuration} onChangeMotionDuration={onChangeMotionDuration}
          isRecordingMotion={isRecordingMotion}
          isCapturing={isCapturing} isCameraReady={cameraStatus === 'ready'} shutterLabel={shutterLabel}
          onCloseCamera={onCloseCamera} onStartCapture={onStartCapture} onCancelCapture={onCancelCapture}
        />
      ) : (
        <DispenserActionsFooter
          filledCount={filledCount} isCapturing={isCapturing} isExporting={isExporting}
          showDeliveredBanner={justDelivered && filledCount > 0 && !isDelivering}
          stickerCount={stickers.length}
          onOpenCamera={onOpenCamera} onTriggerUpload={() => fileInputRef.current?.click()}
          onOpenStickers={onOpenStickers} onDownloadStrip={onDownloadPng}
        />
      )}

      <input
        ref={fileInputRef} type="file" accept="image/*" multiple className="hidden"
        aria-label="Upload photos for Pose Match"
        onChange={(e) => { if (e.target.files?.length) { onUploadUserPhotos(e.target.files); e.target.value = ''; } }}
      />
      {statusNotice && (
        <p role="status" className="mt-2 text-center text-xs font-medium" style={{ color: 'var(--hb-muted)' }}>{statusNotice}</p>
      )}
    </section>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpDown, Columns2, FlipHorizontal2, Grid3x3, Rows2, Trash2 } from 'lucide-react';
import { SAMPLE_PANEL_ASPECT, buildSampleMatchPanels, resolveLiveSampleLayout, type SampleLiveLayoutPreference } from '../config/sampleLibrary';
import { computeSampleMatchGeometry, renderSampleMatchCanvas } from '../engine/sampleMatchRenderer';
import type {
  CameraStatus, CapturedShot, EffectOptions, FilterPreset, FramePreset, PaperBackgroundConfig, TimerSeconds,
} from '../types/booth';
import type { SampleAssetItem, SampleMatchConfig } from '../types/sampleMatch';
import { DispenserActionsFooter } from './DispenserActions';
import { DispenserChute } from './DispenserChute';
import { SampleMatchLiveStack } from './SampleMatchLiveStack';
import { ViewfinderFooter } from './ViewfinderFooter';

interface SampleMatchStageProps {
  config: SampleMatchConfig; pairSamples: ReadonlyArray<SampleAssetItem | null>; pairAspects: ReadonlyArray<number>;
  userShots: ReadonlyArray<CapturedShot | null>; userSlotCount: number; filledCount: number; focusUserSlot: number;
  filter: FilterPreset; effects: EffectOptions; frame: FramePreset; paperBackground: PaperBackgroundConfig;
  caption: string; showDateStamp: boolean; videoRef: React.RefObject<HTMLVideoElement | null>;
  cameraStatus: CameraStatus; cameraError: string | null; isCameraOpen: boolean; isCapturing: boolean;
  isExporting: boolean; activeCountdown: number | null; flashActive: boolean; statusNotice: string | null;
  mirror: boolean; cameraZoom: number; cameraBrightness: number; showCompositionGrid: boolean; timerSeconds: TimerSeconds;
  onStartCamera: () => void; onReattachStream: () => void; onOpenCamera: () => void; onCloseCamera: () => void;
  onStartCapture: () => void; onCancelCapture: () => void; onSelectUserSlot: (idx: number) => void;
  onToggleMirror: () => void; onChangeZoom: (val: number) => void; onToggleGrid: () => void;
  onChangeTimer: (sec: TimerSeconds) => void; onSwapPosition: () => void; onClearUserShots: () => void;
  onUploadUserPhotos: (files: FileList) => void; onDownloadPng: () => void;
}

export function SampleMatchStage(props: SampleMatchStageProps) {
  const {
    config, pairSamples, pairAspects, userShots, userSlotCount, filledCount, focusUserSlot,
    filter, effects, frame, paperBackground, caption, showDateStamp,
    videoRef, cameraStatus, cameraError, isCameraOpen, isCapturing, isExporting,
    activeCountdown, flashActive, statusNotice, mirror, cameraZoom, cameraBrightness,
    showCompositionGrid, timerSeconds, onStartCamera, onReattachStream, onOpenCamera,
    onCloseCamera, onStartCapture, onCancelCapture, onSelectUserSlot, onToggleMirror,
    onChangeZoom, onToggleGrid, onChangeTimer, onSwapPosition, onClearUserShots,
    onUploadUserPhotos, onDownloadPng,
  } = props;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [liveLayoutPref, setLiveLayoutPref] = useState<SampleLiveLayoutPreference>('auto');
  const panels = useMemo(
    () => buildSampleMatchPanels(config.pairCount, config.samplePosition),
    [config.pairCount, config.samplePosition],
  );
  const geometry = useMemo(() => computeSampleMatchGeometry(config, 1, pairAspects), [config, pairAspects]);
  const isTallStack = config.pairCount > 1 || geometry.height / Math.max(1, geometry.width) > 1.45;
  const maxStageWidth = geometry.height / Math.max(1, geometry.width) > 1.55 ? 'max-w-[300px]' : 'max-w-[380px]';
  const framed = config.frameStyle === 'framed';
  const activePairAspect = pairAspects[focusUserSlot] ?? SAMPLE_PANEL_ASPECT;
  const liveLayout = resolveLiveSampleLayout(activePairAspect, liveLayoutPref);

  useEffect(() => {
    if (isCameraOpen) {
      window.requestAnimationFrame(() => onReattachStream());
    }
  }, [config.pairCount, config.samplePosition, focusUserSlot, isCameraOpen, liveLayout, onReattachStream]);

  useEffect(() => {
    if (isCameraOpen || !canvasRef.current) return;
    let stale = false;
    renderSampleMatchCanvas(canvasRef.current, {
      config,
      pairSampleUrls: pairSamples.map((s) => s?.url ?? null),
      pairAspects,
      userShots,
      filter,
      frame,
      paperBackground,
      grainLevel: effects.grainLevel,
      vignette: effects.vignette,
      ledDateStamp: effects.ledDateStamp,
      caption,
      showDateStamp,
      scale: 1,
      shouldAbort: () => stale,
    }).catch(() => undefined);
    return () => {
      stale = true;
    };
  }, [
    caption, config, effects.grainLevel, effects.ledDateStamp, effects.vignette,
    filter, frame, isCameraOpen, pairAspects, pairSamples, paperBackground, showDateStamp, userShots,
  ]);

  const activeUserPanel = panels.find((p) => p.role === 'user' && p.userShotIndex === focusUserSlot);
  const shutterLabel = activeUserPanel ? `Shoot ${activeUserPanel.label}` : 'Shoot Photo';
  const statusText = isCameraOpen
    ? `PAIR 0${focusUserSlot + 1} · ${liveLayout === 'side' ? 'SIDE VIEW' : 'STACK VIEW'}`
    : `${config.samplePosition === 'top' ? 'SAMPLE TOP' : 'YOU TOP'} · ${framed ? 'FRAMED' : 'SEAMLESS'}`;

  return (
    <section
      aria-label="Sample Match Preview"
      className="flex flex-col rounded-2xl border p-3 sm:p-4"
      style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)' }}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-sm font-bold">Sample Match Dispenser</h2>
          <p className="truncate text-xs" style={{ color: 'var(--hb-muted)' }}>
            {filledCount === 0
              ? 'Match pose with the reference panel'
              : `${filledCount} of ${userSlotCount} pose shot${userSlotCount > 1 ? 's' : ''} ready`}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            disabled={isCapturing}
            onClick={onSwapPosition}
            aria-label="Swap sample top and bottom position"
            className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-xs font-semibold disabled:opacity-45"
            style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
          >
            <ArrowUpDown className="h-3.5 w-3.5" />
            <span>Swap</span>
          </button>
          <button
            type="button"
            disabled={filledCount === 0 || isCapturing}
            onClick={onClearUserShots}
            aria-label="Clear captured sample match shots"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border disabled:opacity-45"
            style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <DispenserChute
        isDelivering={false}
        isLive={isCameraOpen}
        scrollableViewport={!isCameraOpen && isTallStack}
        statusText={statusText}
        toolbar={isCameraOpen ? (
          <div className="flex flex-wrap items-center justify-between gap-1.5 pb-1.5">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onSwapPosition}
                className="inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-xs font-semibold"
                style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
              >
                <ArrowUpDown className="h-3.5 w-3.5" />
                <span>{config.samplePosition === 'top' ? 'Sample First' : 'You First'}</span>
              </button>
              <button
                type="button"
                onClick={() => setLiveLayoutPref(liveLayout === 'side' ? 'stack' : 'side')}
                aria-label="Toggle live Side-by-Side or Stacked layout"
                className="inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-xs font-semibold"
                style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
              >
                {liveLayout === 'side' ? <Columns2 className="h-3.5 w-3.5" /> : <Rows2 className="h-3.5 w-3.5" />}
                <span>{liveLayout === 'side' ? 'Side' : 'Stack'}</span>
              </button>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-pressed={showCompositionGrid}
                onClick={onToggleGrid}
                aria-label="Toggle 3x3 grid"
                className="inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-xs font-semibold"
                style={{
                  backgroundColor: showCompositionGrid ? 'var(--hb-ink)' : 'var(--hb-surface)',
                  borderColor: 'var(--hb-border)',
                  color: showCompositionGrid ? 'var(--hb-surface)' : 'var(--hb-ink)',
                }}
              >
                <Grid3x3 className="h-3.5 w-3.5" />
                <span>3x3</span>
              </button>
              <button
                type="button"
                aria-pressed={mirror}
                onClick={onToggleMirror}
                className="inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-xs font-semibold"
                style={{
                  backgroundColor: mirror ? 'var(--hb-ink)' : 'var(--hb-surface)',
                  borderColor: 'var(--hb-border)',
                  color: mirror ? 'var(--hb-surface)' : 'var(--hb-ink)',
                }}
              >
                <FlipHorizontal2 className="h-3.5 w-3.5" />
                <span>Mirror</span>
              </button>
            </div>
          </div>
        ) : undefined}
      >
        {isCameraOpen ? (
          <SampleMatchLiveStack
            config={config} liveLayout={liveLayout} pairSamples={pairSamples} pairAspects={pairAspects} userShots={userShots}
            userSlotCount={userSlotCount} focusUserSlot={focusUserSlot} filter={filter} frame={frame}
            caption={caption} videoRef={videoRef} cameraStatus={cameraStatus} cameraError={cameraError}
            mirror={mirror} cameraZoom={cameraZoom} cameraBrightness={cameraBrightness}
            showCompositionGrid={showCompositionGrid} isCapturing={isCapturing}
            activeCountdown={activeCountdown} flashActive={flashActive} onStartCamera={onStartCamera}
            onTriggerUpload={() => fileInputRef.current?.click()} onChangeZoom={onChangeZoom}
            onSelectUserSlot={onSelectUserSlot}
          />
        ) : (
          <div className={`relative inline-block w-full ${maxStageWidth}`}>
            <canvas
              ref={canvasRef}
              className="block w-full rounded-[2px] shadow-md"
              style={{ height: 'auto', aspectRatio: `${geometry.width} / ${geometry.height}` }}
            />
          </div>
        )}
      </DispenserChute>

      {isCameraOpen ? (
        <ViewfinderFooter
          timerSeconds={timerSeconds}
          onChangeTimer={onChangeTimer}
          isCapturing={isCapturing}
          isCameraReady={cameraStatus === 'ready'}
          shutterLabel={shutterLabel}
          onCloseCamera={onCloseCamera}
          onStartCapture={onStartCapture}
          onCancelCapture={onCancelCapture}
        />
      ) : (
        <DispenserActionsFooter
          filledCount={filledCount}
          isCapturing={isCapturing}
          isExporting={isExporting}
          showDeliveredBanner={false}
          onOpenCamera={onOpenCamera}
          onTriggerUpload={() => fileInputRef.current?.click()}
          onDownloadStrip={onDownloadPng}
        />
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        aria-label="Upload photos for Sample Match"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            onUploadUserPhotos(e.target.files);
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

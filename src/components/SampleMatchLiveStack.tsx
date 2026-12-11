import { composeVideoFilter, composeVideoTransform, isWideZoom } from '../config/cameraOptics';
import {
  SAMPLE_PANEL_ASPECT,
  computeLiveStackMaxWidthPx,
  type SampleLiveLayoutMode,
} from '../config/sampleLibrary';
import type { CameraStatus, CapturedShot, FilterPreset, FramePreset } from '../types/booth';
import type { SampleAssetItem, SampleCaptureMode, SampleMatchConfig } from '../types/sampleMatch';
import { CameraEmptyState } from './CameraEmptyState';
import { CameraZoomPill, CompositionGridLines } from './CameraZoomPill';

interface SampleMatchLiveStackProps {
  config: SampleMatchConfig;
  liveLayout: SampleLiveLayoutMode;
  pairSamples: ReadonlyArray<SampleAssetItem | null>;
  pairAspects: ReadonlyArray<number>;
  userShots: ReadonlyArray<CapturedShot | null>;
  userSlotCount: number;
  focusUserSlot: number;
  filter: FilterPreset;
  frame: FramePreset;
  caption: string;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  cameraStatus: CameraStatus;
  cameraError: string | null;
  mirror: boolean;
  cameraZoom: number;
  cameraBrightness: number;
  showCompositionGrid: boolean;
  isHardwareWideActive: boolean;
  isCapturing: boolean;
  activeCountdown: number | null;
  flashActive: boolean;
  onStartCamera: () => void;
  onTriggerUpload: () => void;
  onChangeZoom: (val: number) => void;
  onSelectUserSlot: (idx: number) => void;
  onChangeCaptureMode: (mode: SampleCaptureMode) => void;
}

export function SampleMatchLiveStack({
  config, liveLayout, pairSamples, pairAspects, userShots, userSlotCount, focusUserSlot,
  filter, frame, caption, videoRef, cameraStatus, cameraError, mirror,
  cameraZoom, cameraBrightness, showCompositionGrid, isHardwareWideActive, isCapturing,
  activeCountdown, flashActive, onStartCamera, onTriggerUpload,
  onChangeZoom, onSelectUserSlot, onChangeCaptureMode,
}: SampleMatchLiveStackProps) {
  const isCameraReady = cameraStatus === 'ready';
  const framed = config.frameStyle === 'framed';
  const activeSample = pairSamples[focusUserSlot] ?? pairSamples[0] ?? null;
  const activeAspect = pairAspects[focusUserSlot] ?? SAMPLE_PANEL_ASPECT;
  const isSideBySide = liveLayout === 'side';
  const wideActive = isWideZoom(cameraZoom);
  const isSoftwareWide = wideActive && !isHardwareWideActive;
  const stackMaxWidth = computeLiveStackMaxWidthPx(activeAspect, framed);

  const samplePanel = (
    <div
      key="active-sample"
      className={`relative w-full overflow-hidden bg-[#161514] ${framed ? 'rounded-[4px]' : ''}`}
      style={{ aspectRatio: String(activeAspect) }}
    >
      {activeSample ? (
        <img
          src={activeSample.url}
          alt={activeSample.label}
          className="h-full w-full object-cover"
          style={{ filter: config.filterOnlyUser ? 'none' : filter.cssFilter }}
        />
      ) : (
        <div className="flex h-full items-center justify-center text-xs text-white/70">No pose selected</div>
      )}
    </div>
  );

  const cameraPanel = (
    <div
      key="active-camera"
      className={`relative w-full overflow-hidden bg-[#201E1C] ${framed ? 'rounded-[4px]' : ''}`}
      style={{ aspectRatio: String(activeAspect) }}
    >
      <video
        ref={videoRef} playsInline muted autoPlay
        className={`h-full w-full ${isSoftwareWide ? 'object-contain' : 'object-cover'} ${isCameraReady ? 'opacity-100' : 'opacity-0'}`}
        style={{
          transform: composeVideoTransform(mirror, cameraZoom, isHardwareWideActive),
          transformOrigin: '50% 50%',
          filter: composeVideoFilter(filter.cssFilter, cameraBrightness),
        }}
      />
      {isCameraReady && wideActive && (
        <span className="font-mono-tabular pointer-events-none absolute top-2 left-2 z-10 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-bold text-white">
          {isHardwareWideActive ? '0.5x WIDE' : 'WIDE FOV'}
        </span>
      )}
      {isCameraReady && showCompositionGrid && <CompositionGridLines />}
      {isCameraReady && filter.overlayRgba && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ backgroundColor: filter.overlayRgba }} />
      )}
      {isCameraReady && (
        <div className="pointer-events-none absolute inset-x-0 bottom-2 z-10 flex justify-center">
          <div className="pointer-events-auto">
            <CameraZoomPill zoom={cameraZoom} onChangeZoom={onChangeZoom} disabled={isCapturing} />
          </div>
        </div>
      )}
      {activeCountdown !== null && (
        <div aria-live="assertive" className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/30">
          <span className="font-mono-tabular text-5xl font-bold text-white drop-shadow">{activeCountdown}</span>
        </div>
      )}
      {flashActive && <div aria-hidden="true" className="hb-flash-overlay pointer-events-none absolute inset-0 bg-white" />}
      {!isCameraReady && (
        <CameraEmptyState
          cameraStatus={cameraStatus}
          cameraError={cameraError}
          onStartCamera={onStartCamera}
          onTriggerUpload={onTriggerUpload}
        />
      )}
    </div>
  );

  const orderedPanels = config.samplePosition === 'top' ? [samplePanel, cameraPanel] : [cameraPanel, samplePanel];

  return (
    <div className="w-full space-y-2.5">
      <div
        className={`relative mx-auto w-full overflow-hidden shadow-md ${framed ? 'rounded-sm p-2.5' : 'rounded-sm bg-[#161514] p-0'}`}
        style={{
          maxWidth: isSideBySide ? '460px' : `${stackMaxWidth}px`,
          ...(framed ? { backgroundColor: frame.bgColor } : {}),
        }}
      >
        <div className={isSideBySide ? `grid grid-cols-2 ${framed ? 'gap-1.5' : 'gap-0'}` : `flex flex-col ${framed ? 'gap-1.5' : 'gap-0'}`}>
          {orderedPanels}
        </div>
        {framed && (
          <p className="font-mono-tabular pt-1.5 text-center text-[10px] font-bold" style={{ color: frame.inkColor }}>
            {caption}
          </p>
        )}
      </div>

      {userSlotCount > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          <div className="flex flex-wrap items-center justify-center gap-1.5" role="group" aria-label="Switch active camera pair">
            {Array.from({ length: userSlotCount }, (_, idx) => {
              const active = idx === focusUserSlot;
              const shot = userShots[idx] ?? null;
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isCapturing}
                  aria-pressed={active}
                  title={shot ? `Tap to retake Pair 0${idx + 1}` : `Select Pair 0${idx + 1}`}
                  onClick={() => onSelectUserSlot(idx)}
                  className="font-mono-tabular inline-flex h-8 items-center gap-1.5 rounded-lg border px-2 text-xs font-semibold transition-colors disabled:opacity-45"
                  style={{
                    backgroundColor: active ? 'var(--hb-accent)' : 'var(--hb-surface)',
                    borderColor: active ? 'var(--hb-accent)' : 'var(--hb-border)',
                    color: active ? 'var(--hb-accent-ink)' : 'var(--hb-ink)',
                  }}
                >
                  {shot && (
                    <img src={shot.dataUrl} alt="" className="h-5 w-5 shrink-0 rounded-[3px] object-cover" />
                  )}
                  <span>Pair 0{idx + 1}</span>
                </button>
              );
            })}
          </div>

          <div
            role="group"
            aria-label="Capture pace mode"
            className="inline-flex items-center rounded-lg border p-0.5"
            style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)' }}
          >
            {[
              { id: 'auto' as const, label: 'Auto' },
              { id: 'single' as const, label: '1-by-1' },
            ].map((pace) => {
              const active = config.captureMode === pace.id;
              return (
                <button
                  key={pace.id}
                  type="button"
                  disabled={isCapturing}
                  aria-pressed={active}
                  onClick={() => onChangeCaptureMode(pace.id)}
                  className="h-7 shrink-0 whitespace-nowrap rounded-md px-2.5 text-xs font-semibold transition-colors disabled:opacity-45"
                  style={{
                    backgroundColor: active ? 'var(--hb-ink)' : 'transparent',
                    color: active ? 'var(--hb-surface)' : 'var(--hb-muted)',
                  }}
                >
                  {pace.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

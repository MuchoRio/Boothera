import { composeVideoFilter, composeVideoTransform } from '../config/cameraOptics';
import { SAMPLE_PANEL_ASPECT } from '../config/sampleLibrary';
import type { CameraStatus, CapturedShot, FilterPreset, FramePreset } from '../types/booth';
import type { SampleAssetItem, SampleMatchConfig, SampleMatchPanelSpec } from '../types/sampleMatch';
import { CameraEmptyState } from './CameraEmptyState';
import { CameraZoomPill, CompositionGridLines } from './CameraZoomPill';

interface SampleMatchLiveStackProps {
  config: SampleMatchConfig;
  panels: ReadonlyArray<SampleMatchPanelSpec>;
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
  isCapturing: boolean;
  activeCountdown: number | null;
  flashActive: boolean;
  onStartCamera: () => void;
  onTriggerUpload: () => void;
  onChangeZoom: (val: number) => void;
  onSelectUserSlot: (idx: number) => void;
}

export function SampleMatchLiveStack({
  config, panels, pairSamples, pairAspects, userShots, userSlotCount, focusUserSlot,
  filter, frame, caption, videoRef, cameraStatus, cameraError, mirror,
  cameraZoom, cameraBrightness, showCompositionGrid, isCapturing,
  activeCountdown, flashActive, onStartCamera, onTriggerUpload,
  onChangeZoom, onSelectUserSlot,
}: SampleMatchLiveStackProps) {
  const isCameraReady = cameraStatus === 'ready';
  const framed = config.frameStyle === 'framed';
  const isPortraitLead = (pairAspects[0] ?? SAMPLE_PANEL_ASPECT) < 1;

  return (
    <div
      className={`relative mx-auto w-full ${isPortraitLead ? 'max-w-[300px]' : 'max-w-[380px]'} overflow-hidden shadow-md ${framed ? 'rounded-sm p-3' : 'rounded-sm bg-[#161514] p-0'}`}
      style={framed ? { backgroundColor: frame.bgColor } : undefined}
    >
      <div className={`flex flex-col ${framed ? 'gap-1.5' : 'gap-0'}`}>
        {panels.map((panel, idx) => {
          const prevPair = idx > 0 ? panels[idx - 1]?.pairIndex : panel.pairIndex;
          const pairGapClass = framed && idx > 0 && prevPair !== panel.pairIndex ? 'mt-2.5' : '';
          const panelAspect = pairAspects[panel.pairIndex] ?? SAMPLE_PANEL_ASPECT;
          if (panel.role === 'sample') {
            const pairSample = pairSamples[panel.pairIndex] ?? pairSamples[0] ?? null;
            return (
              <div
                key={`sample-${panel.pairIndex}`}
                className={`relative w-full overflow-hidden bg-[#161514] ${framed ? 'rounded-[4px]' : ''} ${pairGapClass}`}
                style={{ aspectRatio: String(panelAspect) }}
              >
                {pairSample ? (
                  <img
                    src={pairSample.url}
                    alt={pairSample.label}
                    className="h-full w-full object-cover"
                    style={{ filter: config.filterOnlyUser ? 'none' : filter.cssFilter }}
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-white/70">No sample selected</div>
                )}
              </div>
            );
          }

          const isActiveTarget = panel.userShotIndex === focusUserSlot;
          const capturedShot = userShots[panel.userShotIndex] ?? null;

          return (
            <div
              key={`user-${panel.userShotIndex}`}
              className={`relative w-full overflow-hidden bg-[#201E1C] ${framed ? 'rounded-[4px]' : ''} ${pairGapClass}`}
              style={{
                aspectRatio: String(panelAspect),
                boxShadow: isActiveTarget && userSlotCount > 1 ? 'inset 0 0 0 2px var(--hb-accent)' : undefined,
              }}
            >
              {isActiveTarget ? (
                <>
                  <video
                    ref={videoRef} playsInline muted autoPlay
                    className={`h-full w-full object-cover ${isCameraReady ? 'opacity-100' : 'opacity-0'}`}
                    style={{
                      transform: composeVideoTransform(mirror, cameraZoom),
                      transformOrigin: '50% 50%',
                      filter: composeVideoFilter(filter.cssFilter, cameraBrightness),
                    }}
                  />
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
                </>
              ) : (
                <button
                  type="button" disabled={isCapturing}
                  onClick={() => onSelectUserSlot(panel.userShotIndex)}
                  className="flex h-full w-full items-center justify-center"
                  aria-label={`Select ${panel.label} for camera`}
                >
                  {capturedShot ? (
                    <img src={capturedShot.dataUrl} alt={panel.label} className="h-full w-full object-cover" style={{ filter: filter.cssFilter }} />
                  ) : (
                    <span className="font-mono-tabular text-xs font-semibold text-white/75">{panel.label}</span>
                  )}
                </button>
              )}
            </div>
          );
        })}
      </div>
      {framed && (
        <p className="font-mono-tabular pt-2 text-center text-[10px] font-bold" style={{ color: frame.inkColor }}>
          {caption}
        </p>
      )}
    </div>
  );
}

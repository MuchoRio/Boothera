import { composeVideoFilter, composeVideoTransform, isWideZoom } from '../config/cameraOptics';
import { getFrameGalleryTemplate, getTemplateCutShape } from '../config/frameGallery';
import { DEFAULT_PAPER_BACKGROUND, computeRelativeLuminance, needsFooterReadabilityPill } from '../config/paperPatterns';
import {
  SAMPLE_PANEL_ASPECT,
  computeLiveStageMaxWidthCss,
  type SampleLiveLayoutMode,
} from '../config/sampleLibrary';
import { computeOverlayOuterAspect, getCutOverlayInsets } from '../engine/cutDecorations';
import { clampCaption, formatDateStamp } from '../engine/layoutMath';
import { isPoseFitContainActive } from '../engine/poseFitMath';
import type { CameraStatus, CapturedShot, FilterPreset, FramePreset, PaperBackgroundConfig } from '../types/booth';
import type { SampleAssetItem, SampleCaptureMode, SampleMatchConfig } from '../types/sampleMatch';
import { CameraEmptyState } from './CameraEmptyState';
import { CameraZoomPill, CompositionGridLines } from './CameraZoomPill';
import { CutStyleLiveCanvas } from './CutStyleLiveCanvas';
import { LiveFrameTemplateOverlay } from './LiveFrameTemplateOverlay';
import { LivePaperBackdrop } from './LivePaperBackdrop';

interface SampleMatchLiveStackProps {
  config: SampleMatchConfig; liveLayout: SampleLiveLayoutMode;
  pairSamples: ReadonlyArray<SampleAssetItem | null>; pairAspects: ReadonlyArray<number>;
  userShots: ReadonlyArray<CapturedShot | null>; userSlotCount: number; focusUserSlot: number;
  filter: FilterPreset; vignette?: boolean; frame: FramePreset; paperBackground?: PaperBackgroundConfig;
  caption: string; showDateStamp?: boolean; videoRef: React.RefObject<HTMLVideoElement | null>;
  cameraStatus: CameraStatus; cameraError: string | null; mirror: boolean;
  cameraZoom: number; cameraBrightness: number; showCompositionGrid: boolean;
  hasHardwareWide: boolean; isCapturing: boolean; activeCountdown: number | null; flashActive: boolean;
  onStartCamera: () => void; onTriggerUpload: () => void; onChangeZoom: (val: number) => void;
  onSelectUserSlot: (idx: number) => void; onChangeCaptureMode: (mode: SampleCaptureMode) => void;
}

export function SampleMatchLiveStack({
  config, liveLayout, pairSamples, pairAspects, userShots, userSlotCount, focusUserSlot,
  filter, vignette = false, frame, paperBackground, caption, showDateStamp = true, videoRef, cameraStatus, cameraError, mirror,
  cameraZoom, cameraBrightness, showCompositionGrid, hasHardwareWide, isCapturing,
  activeCountdown, flashActive, onStartCamera, onTriggerUpload,
  onChangeZoom, onSelectUserSlot, onChangeCaptureMode,
}: SampleMatchLiveStackProps) {
  const isCameraReady = cameraStatus === 'ready';
  const framed = config.frameStyle === 'framed';
  const activeSample = pairSamples[focusUserSlot] ?? pairSamples[0] ?? null;
  const activeAspect = pairAspects[focusUserSlot] ?? SAMPLE_PANEL_ASPECT;
  const isSideBySide = liveLayout === 'side';
  const wideActive = isWideZoom(cameraZoom);
  const cutStyle = config.cutStyle ?? 'none';
  const autoOverlay = (!config.panelRatio || config.panelRatio === 'auto') && !config.cutStyleOnlyUser ? cutStyle : 'none';
  const liveAspect = computeOverlayOuterAspect(activeAspect, autoOverlay);
  const liveStageMaxWidth = computeLiveStageMaxWidthCss(liveLayout, liveAspect, framed, userSlotCount > 1);
  const resolvedPaperBg = paperBackground ?? DEFAULT_PAPER_BACKGROUND;
  const activeTemplate = framed ? getFrameGalleryTemplate(resolvedPaperBg.frameTemplateId) : null;
  const samplePanelIdx = config.samplePosition === 'top' ? focusUserSlot * 2 : focusUserSlot * 2 + 1;
  const userPanelIdx = config.samplePosition === 'top' ? focusUserSlot * 2 + 1 : focusUserSlot * 2;
  const sampleTemplateShape = getTemplateCutShape(activeTemplate, samplePanelIdx);
  const userTemplateShape = getTemplateCutShape(activeTemplate, userPanelIdx);
  const applyToSample = (cutStyle !== 'none' && !config.cutStyleOnlyUser) || Boolean(sampleTemplateShape && sampleTemplateShape !== 'rect');
  const applyToUser = cutStyle !== 'none' || Boolean(userTemplateShape && userTemplateShape !== 'rect');
  const liveCutH = Math.round(480 / Math.max(0.5, liveAspect));
  const sIns = cutStyle !== 'none' && !config.cutStyleOnlyUser ? getCutOverlayInsets(480, liveCutH, cutStyle, 1) : null;
  const hasSampleInsets = Boolean(sIns && (sIns.top || sIns.right || sIns.bottom || sIns.left));
  const normalizedCap = clampCaption(caption);
  const skipDefaultFooter =
    Boolean(activeTemplate?.ambientPhotoBackdrop) ||
    (Boolean(activeTemplate) && (normalizedCap === activeTemplate!.defaultCaption || normalizedCap === 'BOOTHERA'));
  const liveRefWidth = isSideBySide ? 960 : 720;
  const usePoseFitBlur = isPoseFitContainActive(config);

  const VIGNETTE_BG = { background: 'radial-gradient(circle, rgba(0,0,0,0) 56%, rgba(0,0,0,0.44) 100%)' } as const;
  const sampleFilterCss = config.filterOnlyUser ? 'none' : filter.cssFilter;
  const sampleMediaBoxStyle: React.CSSProperties = hasSampleInsets && sIns
    ? { position: 'absolute', overflow: 'hidden', top: `${(sIns.top / liveCutH) * 100}%`, right: `${(sIns.right / 480) * 100}%`, bottom: `${(sIns.bottom / liveCutH) * 100}%`, left: `${(sIns.left / 480) * 100}%` }
    : { position: 'absolute', inset: 0, overflow: 'hidden' };
  const sampleMediaInner = activeSample ? (
    usePoseFitBlur ? (
      <>
        <img src={activeSample.url} alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover blur-md brightness-85 saturate-110" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-black/15" />
        <img src={activeSample.url} alt={activeSample.label} className="relative z-[1] h-full w-full object-contain" style={{ filter: sampleFilterCss }} />
      </>
    ) : (
      <img src={activeSample.url} alt={activeSample.label} className="h-full w-full object-cover" style={{ filter: sampleFilterCss }} />
    )
  ) : (
    <div className="flex h-full items-center justify-center text-xs text-white/70">No pose selected</div>
  );
  const samplePanel = (
    <div key="active-sample" data-live-slot="true" className={`relative w-full overflow-hidden bg-[#161514] ${framed ? 'rounded-[4px]' : ''}`} style={{ aspectRatio: String(liveAspect) }}>
      <div style={sampleMediaBoxStyle}>
        {sampleMediaInner}
        {vignette && !config.filterOnlyUser && <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[2]" style={VIGNETTE_BG} />}
      </div>
      {applyToSample && (
        <CutStyleLiveCanvas
          width={480} height={liveCutH}
          cut={{ cutIndex: samplePanelIdx, x: 0, y: 0, width: 480, height: liveCutH, radius: framed ? 4 : 0, slotIndices: [] }}
          frameOverlay={cutStyle} splitMode="full" frame={frame}
          paperBackground={resolvedPaperBg} cutPoseIds={[]} drawPoses={false} maskColor={framed ? undefined : '#161514'}
          forcedCutShape={sampleTemplateShape} forcedBorderColor={activeTemplate?.slotBorderColor}
        />
      )}
    </div>
  );

  const cameraPanel = (
    <div
      key="active-camera"
      data-live-slot="true"
      className={`relative w-full overflow-hidden bg-[#201E1C] ${framed ? 'rounded-[4px]' : ''}`}
      style={{ aspectRatio: String(liveAspect) }}
    >
      <video
        ref={videoRef} playsInline muted autoPlay
        className={`h-full w-full object-cover transition-transform duration-200 ${isCameraReady ? 'opacity-100' : 'opacity-0'}`}
        style={{
          transform: composeVideoTransform(mirror, cameraZoom, hasHardwareWide),
          transformOrigin: '50% 50%',
          filter: composeVideoFilter(filter.cssFilter, cameraBrightness),
        }}
      />
      {isCameraReady && wideActive && (
        <span className="font-mono-tabular pointer-events-none absolute top-2 left-2 z-20 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-bold text-white">
          0.5x WIDE
        </span>
      )}
      {isCameraReady && showCompositionGrid && <CompositionGridLines />}
      {isCameraReady && filter.overlayRgba && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ backgroundColor: filter.overlayRgba }} />
      )}
      {isCameraReady && vignette && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={VIGNETTE_BG} />
      )}
      {isCameraReady && applyToUser && (
        <CutStyleLiveCanvas
          width={480} height={liveCutH}
          cut={{ cutIndex: userPanelIdx, x: 0, y: 0, width: 480, height: liveCutH, radius: framed ? 4 : 0, slotIndices: [] }}
          frameOverlay={cutStyle} splitMode="full" frame={frame}
          paperBackground={resolvedPaperBg} cutPoseIds={[]} drawPoses={false} maskColor={framed ? undefined : '#161514'}
          forcedCutShape={userTemplateShape} forcedBorderColor={activeTemplate?.slotBorderColor}
        />
      )}
      {isCameraReady && (
        <div className="pointer-events-none absolute inset-x-0 bottom-2 z-20 flex justify-center px-1.5">
          <div className="pointer-events-auto max-w-full">
            <CameraZoomPill zoom={cameraZoom} onChangeZoom={onChangeZoom} disabled={isCapturing} />
          </div>
        </div>
      )}
      {activeCountdown !== null && (
        <div aria-live="assertive" className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-black/30">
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
        className={`relative mx-auto w-full overflow-hidden shadow-md [--hb-live-side-max:640px] 2xl:[--hb-live-side-max:700px] ${framed ? 'rounded-sm p-2.5' : 'rounded-sm bg-[#161514] p-0'}`}
        style={{
          maxWidth: liveStageMaxWidth,
          ...(framed ? { backgroundColor: frame.bgColor } : {}),
        }}
      >
        {framed && (
          <LivePaperBackdrop frame={frame} paperBackground={paperBackground} referenceWidth={liveRefWidth} />
        )}
        {activeTemplate && (
          <LiveFrameTemplateOverlay
            template={activeTemplate} layer="backdrop" referenceWidth={liveRefWidth} paperBackground={paperBackground}
          />
        )}
        {framed && paperBackground?.customFrameOverlayUrl && (
          <img src={paperBackground.customFrameOverlayUrl} alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 z-[2] h-full w-full object-fill" />
        )}
        <div className={`relative z-[1] ${isSideBySide ? `grid grid-cols-2 ${framed ? 'gap-1.5' : 'gap-0'}` : `flex flex-col ${framed ? 'gap-1.5' : 'gap-0'}`}`}>
          {orderedPanels}
        </div>
        {activeTemplate && (
          <LiveFrameTemplateOverlay template={activeTemplate} layer="foreground" referenceWidth={liveRefWidth} omitFooterLabel={!skipDefaultFooter} caption={normalizedCap} zIndexClass="z-[3]" />
        )}
        {framed && (skipDefaultFooter ? (
          <div aria-hidden="true" className="h-9" />
        ) : (() => {
          const showPill = needsFooterReadabilityPill(paperBackground);
          const isDarkInk = computeRelativeLuminance(frame.inkColor) < 0.35;
          return (
            <div className="relative z-[1] pt-1.5 text-center">
              <div
                className={showPill ? 'mx-auto inline-block rounded-full border px-4 py-1' : undefined}
                style={showPill ? {
                  backgroundColor: isDarkInk ? 'rgba(255, 255, 255, 0.88)' : 'rgba(22, 20, 19, 0.84)',
                  borderColor: isDarkInk ? 'rgba(23, 22, 21, 0.14)' : 'rgba(255, 255, 255, 0.18)',
                } : undefined}
              >
                <p className="font-mono-tabular text-[10px] font-bold leading-tight" style={{ color: frame.inkColor }}>{caption}</p>
                {showDateStamp && (
                  <p className="font-mono-tabular text-[9px] font-medium leading-tight" style={{ color: frame.mutedInkColor }}>{formatDateStamp()}</p>
                )}
              </div>
            </div>
          );
        })())}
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

import {
  appendCssFilter, composeLiveTransformWithBlur, computeLiveBlurSpec, shouldApplyBlurToClassicSlot,
} from '../config/blurEffect';
import { composeVideoFilter, composeVideoTransform, isWideZoom } from '../config/cameraOptics';
import { shouldApplyEffectToSlot } from '../config/effectTargets';
import { getFrameGalleryTemplate, getTemplateCutShape } from '../config/frameGallery';
import { getFilterPreset } from '../config/presets';
import { resolveFilterIdForSlot, resolveOverlayForCut } from '../config/slotStyleOverrides';
import { computeOccludedSlotClipPath } from '../engine/captureLifecycle';
import type {
  CameraStatus,
  CapturedShot,
  EffectOptions,
  FaceArFilterId,
  FilterPreset,
  FrameOverlayId,
  FramePreset,
  PaperBackgroundConfig,
  SplitMode,
  StripGeometry,
  StripSticker,
  StyleOverridesMap,
} from '../types/booth';
import { CompositionGridLines } from './CompositionGridLines';
import { CutStyleLiveCanvas } from './CutStyleLiveCanvas';
import { FaceArLiveCanvas } from './FaceArLiveCanvas';
import { LiveBlurRadialOverlay } from './LiveBlurRadialOverlay';
import { SlotLiveForegroundCanvas } from './SlotLiveForegroundCanvas';
import { ViewfinderMoodLight } from './ViewfinderMoodLight';
import { ViewfinderPrintWindow } from './ViewfinderPrintWindow';

interface SlotLiveCameraOverlayProps {
  geometry: StripGeometry;
  focusSlot: number;
  shots: ReadonlyArray<CapturedShot | null>;
  splitMode: SplitMode;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  cameraStatus: CameraStatus;
  mirror: boolean;
  cameraZoom: number;
  hasHardwareWide: boolean;
  cameraBrightness: number;
  showCompositionGrid: boolean;
  ghostOverlay: boolean;
  ghostOpacity: number;
  ghostFlip: boolean;
  filter: FilterPreset;
  faceArFilter: FaceArFilterId;
  styleOverrides?: StyleOverridesMap;
  frame: FramePreset;
  paperBackground: PaperBackgroundConfig;
  isSeamless?: boolean;
  frameOverlay: FrameOverlayId;
  cutPoseIds: ReadonlyArray<string>;
  caption: string;
  stickers: ReadonlyArray<StripSticker>;
  effects: EffectOptions;
  activeCountdown: number | null;
  flashActive: boolean;
  isCapturing: boolean;
  onSelectSlot: (slotIndex: number) => void;
}

export function SlotLiveCameraOverlay(props: SlotLiveCameraOverlayProps) {
  const {
    geometry, focusSlot, shots, splitMode, videoRef, cameraStatus,
    mirror, cameraZoom, hasHardwareWide, cameraBrightness, showCompositionGrid,
    ghostOverlay, ghostOpacity, ghostFlip, filter, faceArFilter, styleOverrides,
    frame, paperBackground, isSeamless = false, frameOverlay, cutPoseIds,
    caption, stickers, effects, activeCountdown, flashActive, isCapturing, onSelectSlot,
  } = props;

  const isCameraReady = cameraStatus === 'ready';
  const activeSlot = geometry.slots[focusSlot] ?? geometry.slots[0];
  if (!activeSlot) return null;

  const activeCut = geometry.cuts[activeSlot.cutIndex];
  const partnerIndex = splitMode === 'half'
    ? (activeSlot.side === 'left' ? activeSlot.index + 1 : activeSlot.index - 1)
    : -1;
  const partnerShot = partnerIndex >= 0 ? (shots[partnerIndex] ?? null) : null;
  const activeFilter = getFilterPreset(resolveFilterIdForSlot(activeSlot.index, filter.id, styleOverrides?.slotFilters));
  const partnerFilter = partnerIndex >= 0
    ? getFilterPreset(resolveFilterIdForSlot(partnerIndex, filter.id, styleOverrides?.slotFilters))
    : activeFilter;
  const activeCutOverlay = resolveOverlayForCut(activeSlot.cutIndex, frameOverlay, styleOverrides?.cutOverlays, splitMode);
  const activeTemplate = isSeamless ? null : getFrameGalleryTemplate(paperBackground.frameTemplateId);
  const templateCutShape = getTemplateCutShape(activeTemplate, activeSlot.cutIndex);
  const slotSide = splitMode === 'half' ? activeSlot.side : 'full';
  const showMood = shouldApplyEffectToSlot(effects.moodLight.targetSide, effects.moodLight.targetCuts, slotSide, activeSlot.cutIndex);
  const showPrint = shouldApplyEffectToSlot(effects.printWindow.targetSide, effects.printWindow.targetCuts, slotSide, activeSlot.cutIndex);
  const slotBlurSpec = computeLiveBlurSpec(shouldApplyBlurToClassicSlot(effects.blur, slotSide) ? effects.blur : undefined);

  const cornerCss = (radius: number) =>
    radius > 0
      ? `${((radius / Math.max(1, activeSlot.width)) * 100).toFixed(2)}% ${((radius / Math.max(1, activeSlot.height)) * 100).toFixed(2)}%`
      : '0px';
  const clipPath = computeOccludedSlotClipPath(
    activeSlot,
    geometry.slots.filter((s) => s.index > activeSlot.index),
  );
  const activeRect: React.CSSProperties = {
    left: `${(activeSlot.x / geometry.width) * 100}%`,
    top: `${(activeSlot.y / geometry.height) * 100}%`,
    width: `${(activeSlot.width / geometry.width) * 100}%`,
    height: `${(activeSlot.height / geometry.height) * 100}%`,
    borderTopLeftRadius: cornerCss(activeSlot.radii.tl),
    borderTopRightRadius: cornerCss(activeSlot.radii.tr),
    borderBottomRightRadius: cornerCss(activeSlot.radii.br),
    borderBottomLeftRadius: cornerCss(activeSlot.radii.bl),
    ...(clipPath ? { clipPath } : {}),
  };

  return (
    <div className="absolute inset-0">
      <div
        className="pointer-events-none absolute z-0 overflow-hidden ring-2 ring-inset"
        style={{ ...activeRect, boxShadow: 'inset 0 0 0 2px var(--hb-accent)' }}
      >
        <video
          ref={videoRef}
          playsInline
          muted
          autoPlay
          className={`h-full w-full object-cover transition-transform duration-200 ${isCameraReady ? 'opacity-100' : 'opacity-0'}`}
          style={{
            transform: composeLiveTransformWithBlur(composeVideoTransform(mirror, cameraZoom, hasHardwareWide), slotBlurSpec.scaleBoost),
            transformOrigin: '50% 50%',
            filter: appendCssFilter(composeVideoFilter(activeFilter.cssFilter, cameraBrightness), slotBlurSpec.cssFilterSuffix),
          }}
        />
        {isCameraReady && <LiveBlurRadialOverlay spec={slotBlurSpec} />}
        <FaceArLiveCanvas
          videoRef={videoRef}
          isCameraReady={isCameraReady}
          filterId={faceArFilter}
          mirror={mirror}
          cameraZoom={cameraZoom}
          hasHardwareWide={hasHardwareWide}
        />
        {isCameraReady && isWideZoom(cameraZoom) && (
          <span className="font-mono-tabular pointer-events-none absolute top-2 left-2 z-10 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-bold text-white">
            0.5x WIDE
          </span>
        )}
        {isCameraReady && showCompositionGrid && <CompositionGridLines />}
        {splitMode === 'half' && isCameraReady && ghostOverlay && partnerShot && (
          <img
            src={partnerShot.dataUrl}
            alt="Ghost overlay"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
            style={{ opacity: ghostOpacity, filter: partnerFilter.cssFilter, transform: ghostFlip ? 'scaleX(-1)' : 'none' }}
          />
        )}
        {isCameraReady && activeFilter.overlayRgba && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ backgroundColor: activeFilter.overlayRgba }} />
        )}
        {isCameraReady && effects.vignette && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ background: 'radial-gradient(circle, rgba(0,0,0,0) 56%, rgba(0,0,0,0.44) 100%)' }}
          />
        )}
        {isCameraReady && showMood && <ViewfinderMoodLight moodLight={effects.moodLight} />}
        {isCameraReady && showPrint && <ViewfinderPrintWindow printWindow={effects.printWindow} isHalfSlot={splitMode === 'half'} />}
        {activeCountdown !== null && (
          <div aria-live="assertive" className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/30">
            <span className="font-mono-tabular text-4xl font-bold text-white drop-shadow">{activeCountdown}</span>
          </div>
        )}
        {flashActive && <div aria-hidden="true" className="hb-flash-overlay pointer-events-none absolute inset-0 bg-white" />}
      </div>

      {activeCut && (
        <CutStyleLiveCanvas
          width={geometry.width}
          height={geometry.height}
          cut={activeCut}
          frameOverlay={activeCutOverlay}
          splitMode={splitMode}
          frame={frame}
          paperBackground={paperBackground}
          cutPoseIds={cutPoseIds}
          drawPoses
          forcedCutShape={templateCutShape}
          forcedBorderColor={activeTemplate?.slotBorderColor}
          maskColor={activeTemplate?.bgColor ?? '#161514'}
        />
      )}

      <SlotLiveForegroundCanvas
        geometry={geometry}
        activeTemplate={activeTemplate}
        customFrameOverlayUrl={paperBackground.customFrameOverlayUrl}
        isSeamless={isSeamless}
        caption={caption}
        stickers={stickers}
      />

      {geometry.slots.map((slot) => {
        if (slot.index === activeSlot.index) return null;
        return (
          <button
            key={slot.index}
            type="button"
            disabled={isCapturing}
            onClick={() => onSelectSlot(slot.index)}
            aria-label={`Switch live camera to ${slot.label}`}
            className="absolute z-20 bg-transparent transition-colors hover:bg-black/15 disabled:cursor-default"
            style={{
              left: `${(slot.x / geometry.width) * 100}%`,
              top: `${(slot.y / geometry.height) * 100}%`,
              width: `${(slot.width / geometry.width) * 100}%`,
              height: `${(slot.height / geometry.height) * 100}%`,
            }}
          />
        );
      })}
    </div>
  );
}

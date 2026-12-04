import { shouldApplyEffectToSlot } from '../config/effectTargets';
import type {
  CameraStatus,
  CapturedShot,
  EffectOptions,
  FilterPreset,
  SplitMode,
  StripGeometry,
} from '../types/booth';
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
  ghostOverlay: boolean;
  ghostOpacity: number;
  ghostFlip: boolean;
  filter: FilterPreset;
  effects: EffectOptions;
  activeCountdown: number | null;
  flashActive: boolean;
  isCapturing: boolean;
  onSelectSlot: (slotIndex: number) => void;
}

export function SlotLiveCameraOverlay(props: SlotLiveCameraOverlayProps) {
  const {
    geometry, focusSlot, shots, splitMode, videoRef, cameraStatus,
    mirror, ghostOverlay, ghostOpacity, ghostFlip, filter, effects,
    activeCountdown, flashActive, isCapturing, onSelectSlot,
  } = props;

  const isCameraReady = cameraStatus === 'ready';
  const activeSlot = geometry.slots[focusSlot] ?? geometry.slots[0];
  if (!activeSlot) return null;

  const partnerIndex = splitMode === 'half'
    ? (activeSlot.side === 'left' ? activeSlot.index + 1 : activeSlot.index - 1)
    : -1;
  const partnerShot = partnerIndex >= 0 ? (shots[partnerIndex] ?? null) : null;
  const slotSide = splitMode === 'half' ? activeSlot.side : 'full';
  const showMood = shouldApplyEffectToSlot(effects.moodLight.targetSide, effects.moodLight.targetCuts, slotSide, activeSlot.cutIndex);
  const showPrint = shouldApplyEffectToSlot(effects.printWindow.targetSide, effects.printWindow.targetCuts, slotSide, activeSlot.cutIndex);

  const activeRect = {
    left: `${(activeSlot.x / geometry.width) * 100}%`,
    top: `${(activeSlot.y / geometry.height) * 100}%`,
    width: `${(activeSlot.width / geometry.width) * 100}%`,
    height: `${(activeSlot.height / geometry.height) * 100}%`,
  };

  return (
    <div className="absolute inset-0">
      {geometry.slots.map((slot) => {
        if (slot.index === activeSlot.index) return null;
        return (
          <button
            key={slot.index}
            type="button"
            disabled={isCapturing}
            onClick={() => onSelectSlot(slot.index)}
            aria-label={`Switch live camera to ${slot.label}`}
            className="absolute bg-transparent transition-colors hover:bg-black/15 disabled:cursor-default"
            style={{
              left: `${(slot.x / geometry.width) * 100}%`,
              top: `${(slot.y / geometry.height) * 100}%`,
              width: `${(slot.width / geometry.width) * 100}%`,
              height: `${(slot.height / geometry.height) * 100}%`,
            }}
          />
        );
      })}

      <div
        className="pointer-events-none absolute overflow-hidden ring-2 ring-inset"
        style={{ ...activeRect, boxShadow: 'inset 0 0 0 2px var(--hb-accent)' }}
      >
        <video
          ref={videoRef}
          playsInline
          muted
          autoPlay
          className={`h-full w-full object-cover ${isCameraReady ? 'opacity-100' : 'opacity-0'}`}
          style={{ transform: mirror ? 'scaleX(-1)' : 'none', filter: filter.cssFilter }}
        />
        {splitMode === 'half' && isCameraReady && ghostOverlay && partnerShot && (
          <img
            src={partnerShot.dataUrl}
            alt="Ghost overlay"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
            style={{ opacity: ghostOpacity, filter: filter.cssFilter, transform: ghostFlip ? 'scaleX(-1)' : 'none' }}
          />
        )}
        {isCameraReady && filter.overlayRgba && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ backgroundColor: filter.overlayRgba }} />
        )}
        {isCameraReady && showMood && <ViewfinderMoodLight moodLight={effects.moodLight} />}
        {isCameraReady && showPrint && <ViewfinderPrintWindow printWindow={effects.printWindow} isHalfSlot={splitMode === 'half'} />}
        {activeCountdown === null && (
          <span
            className="font-mono-tabular absolute top-1 left-1 rounded px-1.5 py-0.5 text-[10px] font-bold"
            style={{ backgroundColor: 'var(--hb-accent)', color: 'var(--hb-accent-ink)' }}
          >
            LIVE {activeSlot.label}
          </span>
        )}
        {activeCountdown !== null && (
          <div aria-live="assertive" className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/30">
            <span className="font-mono-tabular text-4xl font-bold text-white drop-shadow">{activeCountdown}</span>
          </div>
        )}
        {flashActive && <div aria-hidden="true" className="hb-flash-overlay pointer-events-none absolute inset-0 bg-white" />}
      </div>
    </div>
  );
}

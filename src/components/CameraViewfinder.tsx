import { useRef } from 'react';
import type { CameraDeviceOption } from '../hooks/useCameraStream';
import type {
  CameraStatus,
  CaptureSide,
  CapturedShot,
  EffectOptions,
  FilterPreset,
  FrameOverlayId,
  SplitMode,
  TimerSeconds,
} from '../types/booth';
import { CameraEmptyState } from './CameraEmptyState';
import { ViewfinderFooter } from './ViewfinderFooter';
import { ViewfinderGuides } from './ViewfinderGuides';
import { ViewfinderMoodLight } from './ViewfinderMoodLight';
import { ViewfinderPrintWindow } from './ViewfinderPrintWindow';
import { ViewfinderToolbar } from './ViewfinderToolbar';

interface CameraViewfinderProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  cameraStatus: CameraStatus;
  cameraError: string | null;
  devices: CameraDeviceOption[];
  selectedDeviceId: string;
  onStartCamera: (deviceId?: string) => void;
  mirror: boolean;
  onToggleMirror: () => void;
  splitMode: SplitMode;
  captureSide: CaptureSide;
  onChangeCaptureSide: (side: CaptureSide) => void;
  showSplitLine: boolean;
  onToggleSplitLine: () => void;
  ghostOverlay: boolean;
  onToggleGhostOverlay: () => void;
  ghostOpacity: number;
  onChangeGhostOpacity: (val: number) => void;
  frameOverlay: FrameOverlayId;
  filter: FilterPreset;
  effects: EffectOptions;
  timerSeconds: TimerSeconds;
  onChangeTimer: (seconds: TimerSeconds) => void;
  activeCountdown: number | null;
  activeSlotIndex: number | null;
  nextTargetIndex: number;
  shots: ReadonlyArray<CapturedShot | null>;
  totalSlots: number;
  isCapturing: boolean;
  flashActive: boolean;
  layoutAspect: number;
  layoutShortLabel: string;
  onStartCapture: () => void;
  onCancelCapture: () => void;
  onUploadFiles: (files: FileList) => void;
}

const SIDE_OPTIONS: ReadonlyArray<{ id: CaptureSide; label: string }> = [
  { id: 'left', label: 'Left (L)' },
  { id: 'right', label: 'Right (R)' },
  { id: 'all', label: 'All' },
];

export function CameraViewfinder(props: CameraViewfinderProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const {
    videoRef, cameraStatus, cameraError, devices, selectedDeviceId, onStartCamera,
    mirror, onToggleMirror, splitMode, captureSide, onChangeCaptureSide,
    showSplitLine, onToggleSplitLine, ghostOverlay, onToggleGhostOverlay,
    ghostOpacity, onChangeGhostOpacity, frameOverlay, filter, effects,
    timerSeconds, onChangeTimer, activeCountdown, activeSlotIndex, nextTargetIndex,
    shots, totalSlots, isCapturing, flashActive, layoutAspect, layoutShortLabel,
    onStartCapture, onCancelCapture, onUploadFiles,
  } = props;

  const isCameraReady = cameraStatus === 'ready';
  const focusSlot = activeSlotIndex ?? nextTargetIndex;
  const activeHalfSide: 'left' | 'right' = focusSlot % 2 === 1 ? 'right' : 'left';
  const cutIndex = splitMode === 'half' ? Math.floor(focusSlot / 2) : focusSlot;
  const cutNum = cutIndex + 1;
  const frameTag =
    splitMode === 'half'
      ? `CUT ${String(cutNum).padStart(2, '0')}${activeHalfSide === 'left' ? 'L' : 'R'}`
      : `FRAME ${String(cutNum).padStart(2, '0')} / ${String(totalSlots).padStart(2, '0')}`;

  const partnerIndex = activeHalfSide === 'left' ? focusSlot + 1 : focusSlot - 1;
  const partnerShot = splitMode === 'half' && partnerIndex >= 0 ? (shots[partnerIndex] ?? null) : null;
  const partnerLabel = `${String(cutNum).padStart(2, '0')}${activeHalfSide === 'left' ? 'R' : 'L'}`;

  const shutterLabel =
    splitMode === 'half' && captureSide !== 'all'
      ? `Shoot ${captureSide === 'left' ? 'Left (L)' : 'Right (R)'}`
      : `Start ${layoutShortLabel}`;

  return (
    <section
      aria-label="Camera Viewfinder"
      className="flex flex-col rounded-2xl border p-3 sm:p-4"
      style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)' }}
    >
      <ViewfinderToolbar
        frameTag={frameTag}
        filterLabel={filter.label}
        devices={devices}
        selectedDeviceId={selectedDeviceId}
        onStartCamera={(id) => onStartCamera(id)}
        splitMode={splitMode}
        showSplitLine={showSplitLine}
        onToggleSplitLine={onToggleSplitLine}
        ghostOverlay={ghostOverlay}
        onToggleGhostOverlay={onToggleGhostOverlay}
        mirror={mirror}
        onToggleMirror={onToggleMirror}
      />

      {splitMode === 'half' && (
        <div className="mb-2.5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium" style={{ color: 'var(--hb-muted)' }}>
              Target Half
            </span>
            <div className="grid grid-cols-3 gap-1 rounded-xl border p-1" style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}>
              {SIDE_OPTIONS.map((opt) => {
                const active = captureSide === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isCapturing}
                    aria-pressed={active}
                    onClick={() => onChangeCaptureSide(opt.id)}
                    className="h-9 whitespace-nowrap shrink-0 rounded-lg px-2.5 text-xs font-semibold transition-colors disabled:opacity-60"
                    style={{
                      backgroundColor: active ? 'var(--hb-surface)' : 'transparent',
                      color: active ? 'var(--hb-ink)' : 'var(--hb-muted)',
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {ghostOverlay && (
            <label
              className="flex items-center justify-between gap-3 rounded-xl border px-3 py-1.5 text-xs font-medium"
              style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
            >
              <span className="whitespace-nowrap shrink-0" style={{ color: 'var(--hb-muted)' }}>
                Ghost Opacity ({Math.round(ghostOpacity * 100)}%)
              </span>
              <input
                type="range"
                aria-label="Ghost overlay opacity"
                min={15}
                max={65}
                value={Math.round(ghostOpacity * 100)}
                onChange={(e) => onChangeGhostOpacity(Number(e.target.value) / 100)}
                className="w-36 sm:w-44"
              />
            </label>
          )}
        </div>
      )}

      <div
        className="relative w-full overflow-hidden rounded-xl border"
        style={{ aspectRatio: String(layoutAspect), backgroundColor: '#161514', borderColor: 'var(--hb-border)' }}
      >
        <div
          className={`absolute inset-y-0 ${
            splitMode === 'half'
              ? activeHalfSide === 'left'
                ? 'left-0 w-1/2'
                : 'right-0 w-1/2'
              : 'inset-x-0 w-full'
          }`}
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
              alt={`Ghost overlay ${partnerLabel}`}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover"
              style={{ opacity: ghostOpacity, filter: filter.cssFilter }}
            />
          )}
          {isCameraReady && filter.overlayRgba && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ backgroundColor: filter.overlayRgba }} />
          )}
        </div>

        {splitMode === 'half' && isCameraReady && (
          <div
            className={`absolute inset-y-0 ${activeHalfSide === 'left' ? 'right-0 w-1/2' : 'left-0 w-1/2'} flex items-center justify-center overflow-hidden`}
            style={{ backgroundColor: '#201E1C' }}
          >
            {partnerShot ? (
              <img
                src={partnerShot.dataUrl}
                alt={`Partner pose ${partnerLabel}`}
                className="h-full w-full object-cover"
                style={{ filter: filter.cssFilter }}
              />
            ) : (
              <div className="px-3 text-center">
                <p className="font-mono-tabular text-xs font-semibold text-white/75">{partnerLabel}</p>
                <p className="mt-1 text-[11px] text-white/55">Partner half waiting</p>
              </div>
            )}
          </div>
        )}

        {isCameraReady && effects.vignette && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ background: 'radial-gradient(circle, rgba(0,0,0,0) 45%, rgba(12,10,9,0.45) 100%)' }}
          />
        )}

        {isCameraReady && (
          <>
            <ViewfinderMoodLight moodLight={effects.moodLight} />
            <ViewfinderPrintWindow printWindow={effects.printWindow} />
            <ViewfinderGuides
              splitMode={splitMode}
              showSplitLine={showSplitLine}
              frameOverlay={frameOverlay}
              cutIndex={cutIndex}
              activeSide={activeHalfSide}
            />
          </>
        )}

        {activeCountdown !== null && (
          <div aria-live="assertive" className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/25">
            <span className="font-mono-tabular text-7xl font-bold text-white drop-shadow sm:text-8xl">{activeCountdown}</span>
          </div>
        )}

        {flashActive && <div aria-hidden="true" className="hb-flash-overlay pointer-events-none absolute inset-0 bg-white" />}

        {!isCameraReady && (
          <CameraEmptyState
            cameraStatus={cameraStatus}
            cameraError={cameraError}
            onStartCamera={() => onStartCamera()}
            onTriggerUpload={() => fileInputRef.current?.click()}
          />
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        aria-label="Upload photos to strip slots"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            onUploadFiles(e.target.files);
            e.target.value = '';
          }
        }}
      />

      <ViewfinderFooter
        timerSeconds={timerSeconds}
        onChangeTimer={onChangeTimer}
        isCapturing={isCapturing}
        isCameraReady={isCameraReady}
        shutterLabel={shutterLabel}
        onTriggerUpload={() => fileInputRef.current?.click()}
        onStartCapture={onStartCapture}
        onCancelCapture={onCancelCapture}
      />
    </section>
  );
}

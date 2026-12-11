import { Minus, Plus } from 'lucide-react';
import {
  CAMERA_ZOOM_MAX,
  CAMERA_ZOOM_MIN,
  CAMERA_ZOOM_PRESETS,
  formatZoomLabel,
  stepCameraZoom,
} from '../config/cameraOptics';

interface CameraZoomPillProps {
  zoom: number;
  disabled?: boolean;
  onChangeZoom: (next: number) => void;
}

export function CompositionGridLines() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <div className="absolute inset-y-0 left-1/3 w-px bg-white/30" />
      <div className="absolute inset-y-0 left-2/3 w-px bg-white/30" />
      <div className="absolute inset-x-0 top-1/3 h-px bg-white/30" />
      <div className="absolute inset-x-0 top-2/3 h-px bg-white/30" />
    </div>
  );
}

export function CameraZoomPill({ zoom, disabled = false, onChangeZoom }: CameraZoomPillProps) {
  const isCustomStep = !CAMERA_ZOOM_PRESETS.some((p) => Math.abs(zoom - p) < 0.01);

  return (
    <div
      role="group"
      aria-label="Camera zoom controls"
      className="inline-flex max-w-[calc(100%-8px)] items-center gap-0.5 overflow-x-auto rounded-full border border-white/15 bg-[#161514]/82 px-1 py-0.5 text-[#FAF8F3] shadow-lg backdrop-blur-sm"
    >
      <button
        type="button"
        disabled={disabled || zoom <= CAMERA_ZOOM_MIN}
        onClick={() => onChangeZoom(stepCameraZoom(zoom, -1))}
        aria-label="Zoom out"
        className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-35"
      >
        <Minus className="h-3 w-3" />
      </button>

      {CAMERA_ZOOM_PRESETS.map((preset) => {
        const active = Math.abs(zoom - preset) < 0.01;
        return (
          <button
            key={preset}
            type="button"
            disabled={disabled}
            aria-pressed={active}
            onClick={() => onChangeZoom(preset)}
            className="font-mono-tabular inline-flex h-6 shrink-0 whitespace-nowrap items-center justify-center rounded-full px-1.5 text-[10px] font-bold transition-colors disabled:opacity-50"
            style={
              active
                ? { backgroundColor: 'var(--hb-accent)', color: 'var(--hb-accent-ink)' }
                : { color: 'rgba(255, 255, 255, 0.85)' }
            }
          >
            {formatZoomLabel(preset)}
          </button>
        );
      })}

      {isCustomStep && (
        <span className="font-mono-tabular rounded-full bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold text-white">
          {formatZoomLabel(zoom)}
        </span>
      )}

      <button
        type="button"
        disabled={disabled || zoom >= CAMERA_ZOOM_MAX}
        onClick={() => onChangeZoom(stepCameraZoom(zoom, 1))}
        aria-label="Zoom in"
        className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-35"
      >
        <Plus className="h-3 w-3" />
      </button>
    </div>
  );
}

import { Grid3x3, SwitchCamera, ZoomIn, ZoomOut } from 'lucide-react';
import {
  CAMERA_BRIGHTNESS_DEFAULT,
  CAMERA_BRIGHTNESS_MAX,
  CAMERA_BRIGHTNESS_MIN,
  CAMERA_ZOOM_DEFAULT,
  CAMERA_ZOOM_MAX,
  CAMERA_ZOOM_MIN,
  CAMERA_ZOOM_PRESETS,
  CAMERA_ZOOM_STEP,
  formatZoomLabel,
  stepCameraZoom,
} from '../config/cameraOptics';
import type { CameraDeviceOption } from '../hooks/useCameraStream';

interface CameraOpticsSectionProps {
  zoom: number;
  onChangeZoom: (val: number) => void;
  brightness: number;
  onChangeBrightness: (val: number) => void;
  showCompositionGrid: boolean;
  onToggleCompositionGrid: () => void;
  devices: CameraDeviceOption[];
  selectedDeviceId: string;
  onSwitchCamera: (deviceId: string) => void;
  isCapturing: boolean;
}

export function CameraOpticsSection(props: CameraOpticsSectionProps) {
  const {
    zoom, onChangeZoom, brightness, onChangeBrightness,
    showCompositionGrid, onToggleCompositionGrid,
    devices, selectedDeviceId, onSwitchCamera, isCapturing,
  } = props;

  const brightnessDelta = brightness - CAMERA_BRIGHTNESS_DEFAULT;
  const deltaText = brightnessDelta > 0 ? `+${brightnessDelta}%` : `${brightnessDelta}%`;

  const cycleNextCamera = () => {
    if (devices.length < 2) return;
    const currIdx = devices.findIndex((d) => d.deviceId === selectedDeviceId);
    const next = devices[(currIdx + 1) % devices.length];
    if (next) onSwitchCamera(next.deviceId);
  };

  return (
    <div
      className="space-y-2.5 rounded-xl border p-2.5"
      style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
    >
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px] font-semibold">
          <span style={{ color: 'var(--hb-muted)' }}>Zoom ({formatZoomLabel(zoom)})</span>
          {Math.abs(zoom - CAMERA_ZOOM_DEFAULT) > 0.01 && (
            <button
              type="button"
              disabled={isCapturing}
              onClick={() => onChangeZoom(CAMERA_ZOOM_DEFAULT)}
              className="font-mono-tabular underline disabled:opacity-50"
              style={{ color: 'var(--hb-accent)' }}
            >
              Reset 1x
            </button>
          )}
        </div>

        <input
          type="range"
          aria-label="Camera zoom"
          min={CAMERA_ZOOM_MIN}
          max={CAMERA_ZOOM_MAX}
          step={CAMERA_ZOOM_STEP}
          disabled={isCapturing}
          value={zoom}
          onChange={(e) => onChangeZoom(Number(e.target.value))}
          className="w-full"
        />

        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={isCapturing || zoom <= CAMERA_ZOOM_MIN}
            onClick={() => onChangeZoom(stepCameraZoom(zoom, -1))}
            aria-label="Step zoom out"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border disabled:opacity-40"
            style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>

          <div className="grid flex-1 grid-cols-4 gap-1">
            {CAMERA_ZOOM_PRESETS.map((preset) => {
              const active = Math.abs(zoom - preset) < 0.01;
              return (
                <button
                  key={preset}
                  type="button"
                  disabled={isCapturing}
                  aria-pressed={active}
                  onClick={() => onChangeZoom(preset)}
                  className="font-mono-tabular h-8 rounded-lg border text-[11px] font-bold transition-colors disabled:opacity-50"
                  style={{
                    backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface)',
                    borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                    color: active ? 'var(--hb-surface)' : 'var(--hb-ink)',
                  }}
                >
                  {formatZoomLabel(preset)}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={isCapturing || zoom >= CAMERA_ZOOM_MAX}
            onClick={() => onChangeZoom(stepCameraZoom(zoom, 1))}
            aria-label="Step zoom in"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border disabled:opacity-40"
            style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="space-y-1">
        <div className="flex items-center justify-between text-[11px] font-semibold">
          <span style={{ color: 'var(--hb-muted)' }}>Exposure ({deltaText})</span>
          {brightness !== CAMERA_BRIGHTNESS_DEFAULT && (
            <button
              type="button"
              disabled={isCapturing}
              onClick={() => onChangeBrightness(CAMERA_BRIGHTNESS_DEFAULT)}
              className="font-mono-tabular underline disabled:opacity-50"
              style={{ color: 'var(--hb-accent)' }}
            >
              Reset
            </button>
          )}
        </div>
        <input
          type="range"
          aria-label="Camera exposure"
          min={CAMERA_BRIGHTNESS_MIN}
          max={CAMERA_BRIGHTNESS_MAX}
          step={5}
          disabled={isCapturing}
          value={brightness}
          onChange={(e) => onChangeBrightness(Number(e.target.value))}
          className="w-full"
        />
      </div>

      <div className={`grid gap-1.5 ${devices.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
        <button
          type="button"
          aria-pressed={showCompositionGrid}
          onClick={onToggleCompositionGrid}
          className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border px-2 text-xs font-semibold transition-colors"
          style={{
            backgroundColor: showCompositionGrid ? 'var(--hb-ink)' : 'var(--hb-surface)',
            borderColor: showCompositionGrid ? 'var(--hb-ink)' : 'var(--hb-border)',
            color: showCompositionGrid ? 'var(--hb-surface)' : 'var(--hb-ink)',
          }}
        >
          <Grid3x3 className="h-3.5 w-3.5" />
          <span>3x3 Grid</span>
        </button>

        {devices.length > 1 && (
          <button
            type="button"
            disabled={isCapturing}
            onClick={cycleNextCamera}
            className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border px-2 text-xs font-semibold transition-colors disabled:opacity-50"
            style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
          >
            <SwitchCamera className="h-3.5 w-3.5" />
            <span>Flip Cam</span>
          </button>
        )}
      </div>
    </div>
  );
}

import { FlipHorizontal2, Grid3x3, Maximize2, SwitchCamera } from 'lucide-react';
import { CAMERA_ZOOM_PRESETS, formatZoomLabel } from '../config/cameraOptics';
import type { CameraDeviceOption } from '../hooks/useCameraStream';

interface SampleLiveToolbarProps {
  showCompositionGrid: boolean;
  mirror: boolean;
  cameraZoom: number;
  devices: CameraDeviceOption[];
  selectedDeviceId: string;
  isCapturing: boolean;
  onChangeZoom: (next: number) => void;
  onToggleGrid: () => void;
  onToggleMirror: () => void;
  onSwitchCamera: (deviceId: string) => void;
}

export function SampleLiveToolbar({
  showCompositionGrid,
  mirror,
  cameraZoom,
  devices,
  selectedDeviceId,
  isCapturing,
  onChangeZoom,
  onToggleGrid,
  onToggleMirror,
  onSwitchCamera,
}: SampleLiveToolbarProps) {
  const cycleNextCamera = () => {
    if (devices.length < 2) return;
    const currIdx = devices.findIndex((d) => d.deviceId === selectedDeviceId);
    const next = devices[(currIdx + 1) % devices.length];
    if (next) onSwitchCamera(next.deviceId);
  };

  const cycleZoom = () => {
    const idx = CAMERA_ZOOM_PRESETS.findIndex((p) => Math.abs(cameraZoom - p) < 0.01);
    const next = CAMERA_ZOOM_PRESETS[(idx + 1) % CAMERA_ZOOM_PRESETS.length] ?? 1;
    onChangeZoom(next);
  };

  const zoomLabel = formatZoomLabel(cameraZoom);
  const zoomHighlighted = Math.abs(cameraZoom - 1) >= 0.01;

  return (
    <div className="flex flex-wrap items-center justify-end gap-1.5 pb-1.5">
      {devices.length > 1 && (
        <button
          type="button"
          disabled={isCapturing}
          onClick={cycleNextCamera}
          aria-label="Switch camera lens"
          className="inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border px-2.5 text-xs font-semibold disabled:opacity-45"
          style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
        >
          <SwitchCamera className="h-3.5 w-3.5" />
          <span>Flip Cam</span>
        </button>
      )}
      <button
        type="button"
        disabled={isCapturing}
        aria-pressed={zoomHighlighted}
        onClick={cycleZoom}
        aria-label={`Camera zoom ${zoomLabel}, tap to change`}
        title="Tap to cycle 0.5x / 1x / 1.5x / 2x / 4x"
        className="font-mono-tabular inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border px-2.5 text-xs font-semibold disabled:opacity-45"
        style={{
          backgroundColor: zoomHighlighted ? 'var(--hb-accent)' : 'var(--hb-surface)',
          borderColor: zoomHighlighted ? 'var(--hb-accent)' : 'var(--hb-border)',
          color: zoomHighlighted ? 'var(--hb-accent-ink)' : 'var(--hb-ink)',
        }}
      >
        <Maximize2 className="h-3.5 w-3.5" />
        <span>{zoomLabel}</span>
      </button>
      <button
        type="button"
        aria-pressed={showCompositionGrid}
        onClick={onToggleGrid}
        aria-label="Toggle 3x3 grid"
        className="inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border px-2.5 text-xs font-semibold"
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
        className="inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border px-2.5 text-xs font-semibold"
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
  );
}

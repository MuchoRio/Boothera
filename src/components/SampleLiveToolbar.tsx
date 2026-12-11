import { ArrowUpDown, Columns2, FlipHorizontal2, Grid3x3, Maximize2, Rows2, SwitchCamera } from 'lucide-react';
import { isWideZoom } from '../config/cameraOptics';
import type { SampleLiveLayoutMode } from '../config/sampleLibrary';
import type { CameraDeviceOption } from '../hooks/useCameraStream';
import type { SamplePosition } from '../types/sampleMatch';

interface SampleLiveToolbarProps {
  samplePosition: SamplePosition;
  liveLayout: SampleLiveLayoutMode;
  showCompositionGrid: boolean;
  mirror: boolean;
  cameraZoom: number;
  devices: CameraDeviceOption[];
  selectedDeviceId: string;
  isCapturing: boolean;
  onSwapPosition: () => void;
  onToggleLiveLayout: () => void;
  onToggleWideCam: () => void;
  onToggleGrid: () => void;
  onToggleMirror: () => void;
  onSwitchCamera: (deviceId: string) => void;
}

export function SampleLiveToolbar({
  samplePosition,
  liveLayout,
  showCompositionGrid,
  mirror,
  cameraZoom,
  devices,
  selectedDeviceId,
  isCapturing,
  onSwapPosition,
  onToggleLiveLayout,
  onToggleWideCam,
  onToggleGrid,
  onToggleMirror,
  onSwitchCamera,
}: SampleLiveToolbarProps) {
  const wideActive = isWideZoom(cameraZoom);
  const cycleNextCamera = () => {
    if (devices.length < 2) return;
    const currIdx = devices.findIndex((d) => d.deviceId === selectedDeviceId);
    const next = devices[(currIdx + 1) % devices.length];
    if (next) onSwitchCamera(next.deviceId);
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-1.5 pb-1.5">
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onSwapPosition}
          className="inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border px-2.5 text-xs font-semibold"
          style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
        >
          <ArrowUpDown className="h-3.5 w-3.5" />
          <span>{samplePosition === 'top' ? 'Pose First' : 'You First'}</span>
        </button>
        <button
          type="button"
          onClick={onToggleLiveLayout}
          aria-label="Toggle live Side-by-Side or Stacked layout"
          className="inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border px-2.5 text-xs font-semibold"
          style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
        >
          {liveLayout === 'side' ? <Columns2 className="h-3.5 w-3.5" /> : <Rows2 className="h-3.5 w-3.5" />}
          <span>{liveLayout === 'side' ? 'Side' : 'Stack'}</span>
        </button>
      </div>
      <div className="flex items-center gap-1.5">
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
          aria-pressed={wideActive}
          onClick={onToggleWideCam}
          aria-label="Toggle 0.5x wide angle camera"
          className="font-mono-tabular inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border px-2.5 text-xs font-semibold disabled:opacity-45"
          style={{
            backgroundColor: wideActive ? 'var(--hb-accent)' : 'var(--hb-surface)',
            borderColor: wideActive ? 'var(--hb-accent)' : 'var(--hb-border)',
            color: wideActive ? 'var(--hb-accent-ink)' : 'var(--hb-ink)',
          }}
        >
          <Maximize2 className="h-3.5 w-3.5" />
          <span>0.5x</span>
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
    </div>
  );
}

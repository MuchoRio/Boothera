import { FlipHorizontal2, Ghost, SplitSquareHorizontal } from 'lucide-react';
import type { CameraDeviceOption } from '../hooks/useCameraStream';
import type { SplitMode } from '../types/booth';

interface ViewfinderToolbarProps {
  frameTag: string;
  filterLabel: string;
  devices: CameraDeviceOption[];
  selectedDeviceId: string;
  onStartCamera: (deviceId: string) => void;
  splitMode: SplitMode;
  showSplitLine: boolean;
  onToggleSplitLine: () => void;
  ghostOverlay: boolean;
  onToggleGhostOverlay: () => void;
  mirror: boolean;
  onToggleMirror: () => void;
}

export function ViewfinderToolbar({
  frameTag,
  filterLabel,
  devices,
  selectedDeviceId,
  onStartCamera,
  splitMode,
  showSplitLine,
  onToggleSplitLine,
  ghostOverlay,
  onToggleGhostOverlay,
  mirror,
  onToggleMirror,
}: ViewfinderToolbarProps) {
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <span
          className="font-mono-tabular whitespace-nowrap shrink-0 rounded-md px-2.5 py-1 text-xs font-semibold"
          style={{ backgroundColor: 'var(--hb-surface-alt)', color: 'var(--hb-ink)' }}
        >
          {frameTag}
        </span>
        <span className="whitespace-nowrap shrink-0 text-xs font-medium" style={{ color: 'var(--hb-muted)' }}>
          {filterLabel}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {devices.length > 1 && (
          <>
            <label className="sr-only" htmlFor="hb-camera-select">Select camera device</label>
            <select
              id="hb-camera-select"
              value={selectedDeviceId}
              onChange={(e) => onStartCamera(e.target.value)}
              className="h-11 max-w-[140px] rounded-lg border px-2 text-xs font-medium"
              style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
            >
              {devices.map((dev) => (
                <option key={dev.deviceId} value={dev.deviceId}>{dev.label}</option>
              ))}
            </select>
          </>
        )}

        {splitMode === 'half' && (
          <>
            <button
              type="button"
              aria-pressed={showSplitLine}
              onClick={onToggleSplitLine}
              className="inline-flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-xs font-semibold"
              style={{
                backgroundColor: showSplitLine ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
                borderColor: 'var(--hb-border)',
                color: showSplitLine ? 'var(--hb-surface)' : 'var(--hb-ink)',
              }}
            >
              <SplitSquareHorizontal className="h-4 w-4" />
              <span>Split Line</span>
            </button>

            <button
              type="button"
              aria-pressed={ghostOverlay}
              onClick={onToggleGhostOverlay}
              className="inline-flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-xs font-semibold"
              style={{
                backgroundColor: ghostOverlay ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
                borderColor: 'var(--hb-border)',
                color: ghostOverlay ? 'var(--hb-surface)' : 'var(--hb-ink)',
              }}
            >
              <Ghost className="h-4 w-4" />
              <span>Ghost</span>
            </button>
          </>
        )}

        <button
          type="button"
          onClick={onToggleMirror}
          aria-pressed={mirror}
          className="inline-flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-xs font-semibold"
          style={{
            backgroundColor: mirror ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
            borderColor: 'var(--hb-border)',
            color: mirror ? 'var(--hb-surface)' : 'var(--hb-ink)',
          }}
        >
          <FlipHorizontal2 className="h-4 w-4" />
          <span>Mirror</span>
        </button>
      </div>
    </div>
  );
}

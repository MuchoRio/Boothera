import { useEffect, useRef, useState } from 'react';
import {
  FlipHorizontal2,
  Ghost,
  Maximize2,
  Rows3,
  SlidersHorizontal,
  SplitSquareHorizontal,
} from 'lucide-react';
import { cycleCameraZoomPreset, formatZoomLabel } from '../config/cameraOptics';
import type { CameraDeviceOption } from '../hooks/useCameraStream';
import type { CaptureSide, SplitMode } from '../types/booth';
import { CameraOpticsSection } from './CameraOpticsSection';
import { HalfModeBar } from './HalfModeBar';

interface ViewfinderToolbarProps {
  cameraViewMode: 'hybrid' | 'slot';
  onToggleCameraViewMode: () => void;
  frameTag: string;
  filterLabel: string;
  devices: CameraDeviceOption[];
  selectedDeviceId: string;
  onStartCamera: (deviceId: string) => void;
  splitMode: SplitMode;
  captureSide: CaptureSide;
  onChangeCaptureSide: (side: CaptureSide) => void;
  isCapturing: boolean;
  showSplitLine: boolean;
  onToggleSplitLine: () => void;
  ghostOverlay: boolean;
  onToggleGhostOverlay: () => void;
  ghostOpacity: number;
  onChangeGhostOpacity: (val: number) => void;
  ghostFlip: boolean;
  onToggleGhostFlip: () => void;
  mirror: boolean;
  onToggleMirror: () => void;
  cameraZoom: number;
  onChangeCameraZoom: (val: number) => void;
  cameraBrightness: number;
  onChangeCameraBrightness: (val: number) => void;
  showCompositionGrid: boolean;
  onToggleCompositionGrid: () => void;
}

export function ViewfinderToolbar(props: ViewfinderToolbarProps) {
  const {
    cameraViewMode, onToggleCameraViewMode, frameTag, filterLabel,
    devices, selectedDeviceId, onStartCamera, splitMode, captureSide,
    onChangeCaptureSide, isCapturing, showSplitLine, onToggleSplitLine,
    ghostOverlay, onToggleGhostOverlay, ghostOpacity, onChangeGhostOpacity,
    ghostFlip, onToggleGhostFlip, mirror, onToggleMirror,
    cameraZoom, onChangeCameraZoom, cameraBrightness, onChangeCameraBrightness,
    showCompositionGrid, onToggleCompositionGrid,
  } = props;

  const [menuOpen, setMenuOpen] = useState(false);
  const popRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    const handlePointer = (e: MouseEvent) => {
      if (popRef.current && !popRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    window.addEventListener('mousedown', handlePointer);
    return () => {
      window.removeEventListener('keydown', handleKey);
      window.removeEventListener('mousedown', handlePointer);
    };
  }, [menuOpen]);

  return (
    <div ref={popRef} className="relative flex items-center justify-between gap-1.5">
      <span
        className="font-mono-tabular inline-flex h-9 shrink-0 items-center whitespace-nowrap rounded-lg border px-2 text-[11px] font-semibold"
        style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
      >
        {frameTag}
      </span>

      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={onToggleCameraViewMode}
          aria-pressed={cameraViewMode === 'slot'}
          aria-label="Toggle between Hybrid viewfinder and Slot camera view"
          className="inline-flex h-9 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border px-2 text-xs font-semibold"
          style={{
            backgroundColor: cameraViewMode === 'slot' ? 'var(--hb-accent)' : 'var(--hb-surface)',
            borderColor: cameraViewMode === 'slot' ? 'var(--hb-accent)' : 'var(--hb-border)',
            color: cameraViewMode === 'slot' ? 'var(--hb-accent-ink)' : 'var(--hb-ink)',
          }}
        >
          <Rows3 className="h-3.5 w-3.5" />
          <span>{cameraViewMode === 'slot' ? 'Slot View' : 'Hybrid'}</span>
        </button>

        {(() => {
          const zoomLabel = formatZoomLabel(cameraZoom);
          const zoomHighlighted = Math.abs(cameraZoom - 1) >= 0.01;
          return (
            <button
              type="button"
              disabled={isCapturing}
              onClick={() => onChangeCameraZoom(cycleCameraZoomPreset(cameraZoom))}
              aria-pressed={zoomHighlighted}
              aria-label={`Camera zoom ${zoomLabel}, tap to change`}
              title="Tap to cycle 0.5x / 1x / 1.5x / 2x / 4x"
              className="font-mono-tabular inline-flex h-9 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border px-2 text-xs font-semibold disabled:opacity-45"
              style={{
                backgroundColor: zoomHighlighted ? 'var(--hb-accent)' : 'var(--hb-surface)',
                borderColor: zoomHighlighted ? 'var(--hb-accent)' : 'var(--hb-border)',
                color: zoomHighlighted ? 'var(--hb-accent-ink)' : 'var(--hb-ink)',
              }}
            >
              <Maximize2 className="h-3.5 w-3.5" />
              <span>{zoomLabel}</span>
            </button>
          );
        })()}

        <button
          type="button"
          onClick={onToggleMirror}
          aria-pressed={mirror}
          aria-label="Toggle mirror"
          className="inline-flex h-9 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border px-2 text-xs font-semibold"
          style={{
            backgroundColor: mirror ? 'var(--hb-ink)' : 'var(--hb-surface)',
            borderColor: 'var(--hb-border)',
            color: mirror ? 'var(--hb-surface)' : 'var(--hb-ink)',
          }}
        >
          <FlipHorizontal2 className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Mirror</span>
        </button>

        <button
          type="button"
          aria-expanded={menuOpen}
          aria-haspopup="dialog"
          aria-label="Camera options"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="inline-flex h-9 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border px-2 text-xs font-semibold"
          style={{
            backgroundColor: menuOpen ? 'var(--hb-ink)' : 'var(--hb-surface)',
            borderColor: 'var(--hb-border)',
            color: menuOpen ? 'var(--hb-surface)' : 'var(--hb-ink)',
          }}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span>Opts</span>
        </button>
      </div>

      {menuOpen && (
        <div
          role="dialog"
          aria-label="Camera options"
          className="hb-drawer-in absolute top-12 right-0 z-30 max-h-[65dvh] w-[min(calc(100vw-2.5rem),300px)] space-y-2.5 overflow-y-auto rounded-2xl border p-3 shadow-2xl"
          style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)' }}
        >
          <div className="flex items-center justify-between text-[11px]" style={{ color: 'var(--hb-muted)' }}>
            <span className="font-mono-tabular font-semibold">{frameTag}</span>
            <span>{filterLabel}</span>
          </div>

          <CameraOpticsSection
            zoom={cameraZoom}
            onChangeZoom={onChangeCameraZoom}
            brightness={cameraBrightness}
            onChangeBrightness={onChangeCameraBrightness}
            showCompositionGrid={showCompositionGrid}
            onToggleCompositionGrid={onToggleCompositionGrid}
            devices={devices}
            selectedDeviceId={selectedDeviceId}
            onSwitchCamera={onStartCamera}
            isCapturing={isCapturing}
          />

          {splitMode === 'half' && (
            <>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  aria-pressed={showSplitLine}
                  onClick={onToggleSplitLine}
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border px-2 text-xs font-semibold"
                  style={{
                    backgroundColor: showSplitLine ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
                    borderColor: 'var(--hb-border)',
                    color: showSplitLine ? 'var(--hb-surface)' : 'var(--hb-ink)',
                  }}
                >
                  <SplitSquareHorizontal className="h-3.5 w-3.5" />
                  <span>Split Line</span>
                </button>
                <button
                  type="button"
                  aria-pressed={ghostOverlay}
                  onClick={onToggleGhostOverlay}
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border px-2 text-xs font-semibold"
                  style={{
                    backgroundColor: ghostOverlay ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
                    borderColor: 'var(--hb-border)',
                    color: ghostOverlay ? 'var(--hb-surface)' : 'var(--hb-ink)',
                  }}
                >
                  <Ghost className="h-3.5 w-3.5" />
                  <span>Ghost</span>
                </button>
              </div>

              <HalfModeBar
                captureSide={captureSide}
                onChangeCaptureSide={onChangeCaptureSide}
                isCapturing={isCapturing}
                ghostOverlay={ghostOverlay}
                ghostOpacity={ghostOpacity}
                onChangeGhostOpacity={onChangeGhostOpacity}
                ghostFlip={ghostFlip}
                onToggleGhostFlip={onToggleGhostFlip}
              />
            </>
          )}

          {devices.length > 1 && (
            <div>
              <label htmlFor="hb-camera-select" className="mb-1 block text-[11px] font-medium" style={{ color: 'var(--hb-muted)' }}>
                Camera Device
              </label>
              <select
                id="hb-camera-select"
                value={selectedDeviceId}
                onChange={(e) => onStartCamera(e.target.value)}
                className="h-9 w-full rounded-lg border px-2 text-xs font-medium"
                style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
              >
                {devices.map((dev) => (
                  <option key={dev.deviceId} value={dev.deviceId}>{dev.label}</option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

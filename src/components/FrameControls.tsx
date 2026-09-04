import {
  CUT_POSES,
  SOLO_GUIDES,
  getFrameOverlaysForMode,
} from '../config/frameOverlays';
import { FRAME_PRESETS } from '../config/presets';
import type { FrameId, FrameOverlayId, SplitMode } from '../types/booth';

interface FrameControlsProps {
  frameId: FrameId;
  onSelectFrame: (id: FrameId) => void;
  frameOverlay: FrameOverlayId;
  onSelectFrameOverlay: (id: FrameOverlayId) => void;
  bakePoseOverlay: boolean;
  onToggleBakePoseOverlay: () => void;
  slotCount: number;
  splitMode: SplitMode;
}

export function FrameControls({
  frameId,
  onSelectFrame,
  frameOverlay,
  onSelectFrameOverlay,
  bakePoseOverlay,
  onToggleBakePoseOverlay,
  slotCount,
  splitMode,
}: FrameControlsProps) {
  const visibleOverlays = getFrameOverlaysForMode(splitMode);
  const activeOverlay =
    visibleOverlays.find((o) => o.id === frameOverlay) ?? visibleOverlays[0]!;
  const isGuideOverlay =
    (splitMode === 'half' && frameOverlay === 'poses') ||
    (splitMode === 'full' && frameOverlay === 'solo-guides');
  const activeGuideList = splitMode === 'half' ? CUT_POSES : SOLO_GUIDES;

  return (
    <div className="space-y-3">
      <div>
        <p className="mb-1.5 text-xs font-semibold" style={{ color: 'var(--hb-muted)' }}>
          Paper Color
        </p>
        <div className="grid grid-cols-2 gap-2">
          {FRAME_PRESETS.map((preset) => {
            const active = preset.id === frameId;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectFrame(preset.id)}
                className="inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border px-3 text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
                  borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                  color: active ? 'var(--hb-surface)' : 'var(--hb-ink)',
                }}
              >
                <span
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 rounded-sm border"
                  style={{ backgroundColor: preset.bgColor, borderColor: preset.borderColor }}
                />
                <span className="truncate">{preset.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <p className="mb-1.5 text-xs font-semibold" style={{ color: 'var(--hb-muted)' }}>
          Cut Style &amp; Pose Pack
        </p>
        <div className="grid grid-cols-2 gap-2">
          {visibleOverlays.map((preset) => {
            const active = preset.id === frameOverlay;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectFrameOverlay(preset.id)}
                className="inline-flex h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-xl border px-3 text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
                  borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                  color: active ? 'var(--hb-surface)' : 'var(--hb-ink)',
                }}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
        <p className="mt-1.5 text-xs" style={{ color: 'var(--hb-muted)' }}>
          {activeOverlay.description}
        </p>
      </div>

      {isGuideOverlay && (
        <div
          className="space-y-2 rounded-xl border p-3"
          style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
        >
          <button
            type="button"
            aria-pressed={bakePoseOverlay}
            onClick={onToggleBakePoseOverlay}
            className="flex h-10 w-full items-center justify-between whitespace-nowrap shrink-0 rounded-lg border px-3 text-xs font-semibold"
            style={{
              backgroundColor: 'var(--hb-surface)',
              borderColor: 'var(--hb-border)',
              color: 'var(--hb-ink)',
            }}
          >
            <span>{splitMode === 'half' ? 'Pose Line Art' : 'Guide Overlay'}</span>
            <span className="font-mono-tabular">{bakePoseOverlay ? 'On Strip' : 'Guide Only'}</span>
          </button>

          <div className="grid grid-cols-2 gap-1.5">
            {activeGuideList.slice(0, slotCount).map((pose, idx) => (
              <div
                key={pose.id}
                className="font-mono-tabular rounded-md border px-2 py-1 text-[11px]"
                style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-muted)' }}
              >
                {String(idx + 1).padStart(2, '0')} {pose.label}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

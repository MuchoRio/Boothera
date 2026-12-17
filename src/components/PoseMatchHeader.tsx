import { ArrowLeftRight, ArrowUpDown, Columns2, Rows2, Trash2 } from 'lucide-react';
import type { SampleOutputLayout, SamplePosition } from '../types/sampleMatch';

interface PoseMatchHeaderProps {
  filledCount: number;
  userSlotCount: number;
  isCameraOpen: boolean;
  isCapturing: boolean;
  outputLayout: SampleOutputLayout;
  samplePosition: SamplePosition;
  onChangeOutputLayout: (layout: SampleOutputLayout) => void;
  onSwapPosition: () => void;
  onClearUserShots: () => void;
}

export function PoseMatchHeader({
  filledCount,
  userSlotCount,
  isCameraOpen,
  isCapturing,
  outputLayout,
  samplePosition,
  onChangeOutputLayout,
  onSwapPosition,
  onClearUserShots,
}: PoseMatchHeaderProps) {
  const isSide = outputLayout === 'side';
  const orderLabel = isSide
    ? (samplePosition === 'top' ? 'Pose Left' : 'You Left')
    : (samplePosition === 'top' ? 'Pose Top' : 'You Top');

  const subtitle = isCameraOpen
    ? (filledCount === 0
      ? 'Live camera ready'
      : `${filledCount} of ${userSlotCount} shot${userSlotCount > 1 ? 's' : ''} captured`)
    : (filledCount === 0
      ? 'Match pose with the reference panel'
      : `${filledCount} of ${userSlotCount} pose shot${userSlotCount > 1 ? 's' : ''} ready`);

  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <div className="min-w-0">
        <h2 className="text-sm font-bold">Pose Match Dispenser</h2>
        <p className="truncate text-xs" style={{ color: 'var(--hb-muted)' }}>
          {subtitle}
        </p>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-1.5">
        <div
          role="group"
          aria-label="Arrangement"
          className="inline-flex h-10 shrink-0 items-center rounded-full border p-1"
          style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
        >
          {[
            { id: 'stack' as const, label: 'Stack', icon: Rows2 },
            { id: 'side' as const, label: 'Side', icon: Columns2 },
          ].map(({ id, label, icon: Icon }) => {
            const active = outputLayout === id;
            return (
              <button
                key={id}
                type="button"
                disabled={isCapturing}
                aria-pressed={active}
                onClick={() => onChangeOutputLayout(id)}
                className="inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 text-xs font-semibold transition-colors disabled:opacity-45"
                style={{
                  backgroundColor: active ? 'var(--hb-ink)' : 'transparent',
                  color: active ? 'var(--hb-surface)' : 'var(--hb-muted)',
                }}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          disabled={isCapturing}
          onClick={onSwapPosition}
          aria-label={isSide ? 'Swap pose left and right position' : 'Swap pose top and bottom position'}
          className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-xs font-semibold disabled:opacity-45"
          style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
        >
          {isSide ? <ArrowLeftRight className="h-3.5 w-3.5" /> : <ArrowUpDown className="h-3.5 w-3.5" />}
          <span>{orderLabel}</span>
        </button>

        {filledCount > 0 && (
          <button
            type="button"
            disabled={isCapturing}
            onClick={onClearUserShots}
            aria-label="Clear captured pose match shots"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border disabled:opacity-45"
            style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}

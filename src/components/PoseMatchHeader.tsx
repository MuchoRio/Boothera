import { ArrowUpDown, Columns2, Rows2, Trash2 } from 'lucide-react';
import type { SampleOutputLayout } from '../types/sampleMatch';

interface PoseMatchHeaderProps {
  filledCount: number;
  userSlotCount: number;
  isCameraOpen: boolean;
  isTallStack: boolean;
  isCapturing: boolean;
  trayView: 'fit' | 'zoom';
  outputLayout: SampleOutputLayout;
  onChangeTrayView: (mode: 'fit' | 'zoom') => void;
  onToggleOutputLayout: () => void;
  onSwapPosition: () => void;
  onClearUserShots: () => void;
}

export function PoseMatchHeader({
  filledCount,
  userSlotCount,
  isCameraOpen,
  isTallStack,
  isCapturing,
  trayView,
  outputLayout,
  onChangeTrayView,
  onToggleOutputLayout,
  onSwapPosition,
  onClearUserShots,
}: PoseMatchHeaderProps) {
  const isSide = outputLayout === 'side';

  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <div className="min-w-0">
        <h2 className="text-sm font-bold">Pose Match Dispenser</h2>
        <p className="truncate text-xs" style={{ color: 'var(--hb-muted)' }}>
          {filledCount === 0
            ? 'Match pose with the reference panel'
            : `${filledCount} of ${userSlotCount} pose shot${userSlotCount > 1 ? 's' : ''} ready`}
        </p>
      </div>

      <div className="flex flex-wrap shrink-0 items-center gap-1.5">
        {!isCameraOpen && isTallStack && (
          <div
            role="group"
            aria-label="Tray view mode"
            className="inline-flex h-10 shrink-0 items-center rounded-full border p-1"
            style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
          >
            {(['fit', 'zoom'] as const).map((mode) => {
              const active = trayView === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangeTrayView(mode)}
                  className="h-8 shrink-0 whitespace-nowrap rounded-full px-2.5 text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--hb-ink)' : 'transparent',
                    color: active ? 'var(--hb-surface)' : 'var(--hb-muted)',
                  }}
                >
                  {mode === 'fit' ? 'Fit All' : 'Zoom'}
                </button>
              );
            })}
          </div>
        )}
        {!isCameraOpen && (
          <button
            type="button"
            disabled={isCapturing}
            onClick={onToggleOutputLayout}
            aria-label="Switch output between Side-by-Side and Stacked"
            className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-xs font-semibold disabled:opacity-45"
            style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
          >
            {isSide ? <Columns2 className="h-3.5 w-3.5" /> : <Rows2 className="h-3.5 w-3.5" />}
            <span>{isSide ? 'Side' : 'Stack'}</span>
          </button>
        )}
        <button
          type="button"
          disabled={isCapturing}
          onClick={onSwapPosition}
          aria-label={isSide ? 'Swap pose left and right position' : 'Swap pose top and bottom position'}
          className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-xs font-semibold disabled:opacity-45"
          style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
        >
          <ArrowUpDown className="h-3.5 w-3.5" />
          <span>Swap</span>
        </button>
        <button
          type="button"
          disabled={filledCount === 0 || isCapturing}
          onClick={onClearUserShots}
          aria-label="Clear captured pose match shots"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border disabled:opacity-45"
          style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

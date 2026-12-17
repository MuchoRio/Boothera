import { Crop, RotateCcw } from 'lucide-react';
import { SAMPLE_PANEL_RATIO_OPTIONS } from '../config/sampleLibrary';
import type { SamplePairCount, SamplePanelRatioPreset } from '../types/sampleMatch';

interface PoseRatioControlsProps {
  panelRatio: SamplePanelRatioPreset;
  pairCount: SamplePairCount;
  activePairIndex: number;
  isActivePoseEdited?: boolean;
  onChangePanelRatio: (ratio: SamplePanelRatioPreset) => void;
  onEditActivePose?: () => void;
  onResetActivePose?: () => void;
}

export function PoseRatioControls({
  panelRatio,
  pairCount,
  activePairIndex,
  isActivePoseEdited = false,
  onChangePanelRatio,
  onEditActivePose,
  onResetActivePose,
}: PoseRatioControlsProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--hb-muted)' }}>
          Panel Ratio
        </span>
        {(onEditActivePose || (isActivePoseEdited && onResetActivePose)) && (
          <div className="flex items-center gap-1.5">
            {isActivePoseEdited && onResetActivePose && (
              <button
                type="button"
                onClick={onResetActivePose}
                aria-label="Restore active pose to original"
                title="Restore original pose"
                className="inline-flex h-7 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border px-2 text-[11px] font-semibold transition-colors"
                style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset</span>
              </button>
            )}
            {onEditActivePose && (
              <button
                type="button"
                onClick={onEditActivePose}
                aria-label="Crop or adjust active pose framing"
                className="inline-flex h-7 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border px-2 text-[11px] font-semibold transition-colors"
                style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
              >
                <Crop className="h-3 w-3" style={{ color: 'var(--hb-accent)' }} />
                <span>{pairCount > 1 ? `Crop Pose 0${activePairIndex + 1}` : 'Crop Pose'}</span>
              </button>
            )}
          </div>
        )}
      </div>

      <div
        role="group"
        aria-label="Pose panel aspect ratio"
        className="grid grid-cols-5 gap-1 rounded-xl border p-1"
        style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
      >
        {SAMPLE_PANEL_RATIO_OPTIONS.map((opt) => {
          const active = panelRatio === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={active}
              onClick={() => onChangePanelRatio(opt.id)}
              className="font-mono-tabular h-8 shrink-0 whitespace-nowrap rounded-lg px-1 text-[11px] font-semibold transition-colors"
              style={{
                backgroundColor: active ? 'var(--hb-ink)' : 'transparent',
                color: active ? 'var(--hb-surface)' : 'var(--hb-muted)',
              }}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

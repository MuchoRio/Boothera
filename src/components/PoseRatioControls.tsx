import { SAMPLE_PANEL_RATIO_OPTIONS } from '../config/sampleLibrary';
import type { SamplePanelRatioPreset, SamplePoseFit } from '../types/sampleMatch';

interface PoseRatioControlsProps {
  panelRatio: SamplePanelRatioPreset;
  poseFit?: SamplePoseFit;
  onChangePanelRatio: (ratio: SamplePanelRatioPreset) => void;
  onChangePoseFit?: (fit: SamplePoseFit) => void;
}

export function PoseRatioControls({
  panelRatio,
  poseFit = 'fill',
  onChangePanelRatio,
  onChangePoseFit,
}: PoseRatioControlsProps) {
  const hint =
    panelRatio === 'auto'
      ? 'Tap any pose on the preview to crop, or edit per pair in Poses.'
      : poseFit === 'fit'
        ? 'Shows full pose with a soft blur backdrop.'
        : 'Tap any pose on the preview to adjust crop framing.';

  return (
    <div className="space-y-2">
      <p className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--hb-muted)' }}>
        Panel Ratio
      </p>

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

      {panelRatio !== 'auto' && onChangePoseFit && (
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <span className="text-[11px] font-bold uppercase tracking-wide" style={{ color: 'var(--hb-muted)' }}>
            Pose Fit
          </span>
          <div
            role="group"
            aria-label="Pose image fit mode"
            className="grid grid-cols-2 gap-1 rounded-xl border p-1"
            style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
          >
            {[
              { id: 'fill' as const, label: 'Fill' },
              { id: 'fit' as const, label: 'Fit (Full)' },
            ].map((opt) => {
              const active = poseFit === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangePoseFit(opt.id)}
                  className="h-7 shrink-0 whitespace-nowrap rounded-lg px-2.5 text-[11px] font-semibold transition-colors"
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
      )}

      <p className="text-[11px]" style={{ color: 'var(--hb-muted)' }}>
        {hint}
      </p>
    </div>
  );
}

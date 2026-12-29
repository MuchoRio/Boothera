import {
  BLUR_INTENSITY_DEFAULT,
  BLUR_INTENSITY_PRESETS,
  BLUR_MODE_OPTIONS,
  CLASSIC_BLUR_SIDE_OPTIONS,
  DEFAULT_BLUR_EFFECT,
  POSE_BLUR_TARGET_OPTIONS,
  clampBlurIntensity,
  type BlurEffectConfig,
  type BlurMode,
  type PoseBlurTarget,
} from '../config/blurEffect';
import type { EffectTargetSide, SplitMode } from '../types/booth';

interface BlurEffectControlsProps {
  config?: BlurEffectConfig;
  onChange: (next: BlurEffectConfig) => void;
  variant: 'pose' | 'classic';
  splitMode?: SplitMode;
}

export function BlurEffectControls({
  config,
  onChange,
  variant,
  splitMode = 'full',
}: BlurEffectControlsProps) {
  const current: BlurEffectConfig = { ...DEFAULT_BLUR_EFFECT, ...(config ?? {}) };
  const activeMode = current.mode;
  const safeIntensity = clampBlurIntensity(current.intensity);
  const isEnabled = activeMode !== 'off' && safeIntensity > 0;

  const handleSelectMode = (mode: BlurMode) => {
    const nextIntensity = mode !== 'off' && safeIntensity === 0 ? BLUR_INTENSITY_DEFAULT : safeIntensity;
    onChange({ ...current, mode, intensity: nextIntensity });
  };

  const handleIntensityChange = (val: number) => {
    const clamped = clampBlurIntensity(val);
    onChange({ ...current, intensity: clamped });
  };

  const handlePoseTarget = (poseTarget: PoseBlurTarget) => {
    onChange({ ...current, poseTarget });
  };

  const handleClassicSide = (targetSide: EffectTargetSide) => {
    onChange({ ...current, targetSide });
  };

  const showPoseTarget = variant === 'pose';
  const showClassicSide = variant === 'classic' && splitMode === 'half';

  return (
    <div
      className="space-y-2.5 rounded-xl border p-2.5"
      style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--hb-muted)' }}>
            Motion Blur
          </span>
          {isEnabled && (
            <span
              className="font-mono-tabular rounded-full px-1.5 py-0.5 text-[10px] font-bold"
              style={{ backgroundColor: 'var(--hb-ink)', color: 'var(--hb-surface)' }}
            >
              {safeIntensity}%
            </span>
          )}
        </div>

        {showPoseTarget && (
          <div
            className="inline-flex rounded-lg border p-0.5"
            style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)' }}
            role="group"
            aria-label="Motion blur photo target"
          >
            {POSE_BLUR_TARGET_OPTIONS.map((opt) => {
              const active = (current.poseTarget ?? 'both') === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handlePoseTarget(opt.id)}
                  className="h-6 shrink-0 whitespace-nowrap rounded-md px-2 text-[11px] font-semibold transition-colors"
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
        )}

        {showClassicSide && (
          <div
            className="inline-flex rounded-lg border p-0.5"
            style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)' }}
            role="group"
            aria-label="Motion blur split target"
          >
            {CLASSIC_BLUR_SIDE_OPTIONS.map((opt) => {
              const active = (current.targetSide ?? 'both') === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleClassicSide(opt.id)}
                  className="h-6 shrink-0 whitespace-nowrap rounded-md px-2 text-[11px] font-semibold transition-colors"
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
        )}
      </div>

      <div className="grid grid-cols-5 gap-1" role="group" aria-label="Blur style">
        {BLUR_MODE_OPTIONS.map((opt) => {
          const active = activeMode === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={active}
              onClick={() => handleSelectMode(opt.id)}
              className="h-9 shrink-0 whitespace-nowrap rounded-lg border px-1.5 text-[11px] font-semibold transition-colors sm:h-8"
              style={{
                backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface)',
                borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                color: active ? 'var(--hb-surface)' : 'var(--hb-ink)',
              }}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {activeMode !== 'off' && (
        <div className="space-y-1.5 pt-0.5">
          <div className="flex items-center justify-between text-[11px] font-semibold" style={{ color: 'var(--hb-muted)' }}>
            <label htmlFor={`hb-blur-slider-${variant}`}>Blur Strength</label>
            <span className="font-mono-tabular" style={{ color: 'var(--hb-ink)' }}>
              {safeIntensity}%
            </span>
          </div>
          <input
            id={`hb-blur-slider-${variant}`}
            type="range"
            min={5}
            max={100}
            step={5}
            value={Math.max(5, safeIntensity)}
            onChange={(e) => handleIntensityChange(Number(e.target.value))}
            aria-label="Blur strength percentage"
            className="h-2 w-full cursor-pointer accent-[var(--hb-ink)]"
          />
          <div className="grid grid-cols-3 gap-1" role="group" aria-label="Blur strength presets">
            {BLUR_INTENSITY_PRESETS.map((preset) => {
              const active = safeIntensity === preset.value;
              return (
                <button
                  key={preset.label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleIntensityChange(preset.value)}
                  className="h-7 shrink-0 whitespace-nowrap rounded-md border px-2 text-[11px] font-semibold transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface)',
                    borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                    color: active ? 'var(--hb-surface)' : 'var(--hb-muted)',
                  }}
                >
                  {preset.label} {preset.value}%
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

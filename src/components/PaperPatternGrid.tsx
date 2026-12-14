import {
  PAPER_PATTERN_PRESETS,
  PAPER_PATTERN_RELIEFS,
  PAPER_PATTERN_SCALES,
  isValidHexColor,
  resolvePatternRelief,
} from '../config/paperPatterns';
import type { PaperBackgroundConfig, PaperPatternId, PaperPatternRelief, PaperPatternScale } from '../types/booth';
import { PaperPatternSwatch } from './PaperPatternSwatch';

interface PaperPatternGridProps {
  paperBackground: PaperBackgroundConfig;
  onChangePaperBackground: React.Dispatch<React.SetStateAction<PaperBackgroundConfig>>;
}

export function PaperPatternGrid({
  paperBackground,
  onChangePaperBackground,
}: PaperPatternGridProps) {
  const selectPattern = (patternId: PaperPatternId) => {
    onChangePaperBackground((prev) => ({
      ...prev,
      mode: 'pattern',
      patternId,
      framed1Cut: true,
      stripFrameStyle: 'framed',
    }));
  };

  const selectScale = (patternScale: PaperPatternScale) => {
    onChangePaperBackground((prev) => ({ ...prev, patternScale }));
  };

  const selectRelief = (patternRelief: PaperPatternRelief) => {
    onChangePaperBackground((prev) => ({ ...prev, patternRelief }));
  };

  return (
    <div
      className="space-y-2.5 rounded-xl border p-2.5"
      style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="flex items-center gap-2 text-xs font-medium">
          <input
            type="color"
            aria-label="Custom paper base color"
            value={isValidHexColor(paperBackground.customColor) ? paperBackground.customColor : '#F3ECE0'}
            onChange={(e) =>
              onChangePaperBackground((prev) => ({
                ...prev,
                mode: prev.mode === 'pattern' ? 'pattern' : 'custom-color',
                customColor: e.target.value.toUpperCase(),
              }))
            }
            className="h-7 w-9 cursor-pointer rounded border bg-transparent p-0.5"
          />
          <span>Base</span>
        </label>

        <label className="flex items-center gap-2 text-xs font-medium">
          <input
            type="color"
            aria-label="Pattern accent color"
            value={isValidHexColor(paperBackground.patternColor) ? paperBackground.patternColor : '#D97B8A'}
            onChange={(e) =>
              onChangePaperBackground((prev) => ({ ...prev, patternColor: e.target.value.toUpperCase() }))
            }
            className="h-7 w-9 cursor-pointer rounded border bg-transparent p-0.5"
          />
          <span>Ink</span>
        </label>

        <button
          type="button"
          aria-pressed={paperBackground.mode === 'custom-color'}
          onClick={() =>
            onChangePaperBackground((prev) => ({
              ...prev,
              mode: 'custom-color',
              framed1Cut: true,
              stripFrameStyle: 'framed',
            }))
          }
          className="h-7 shrink-0 whitespace-nowrap rounded-md border px-2 text-[11px] font-semibold"
          style={{
            backgroundColor: paperBackground.mode === 'custom-color' ? 'var(--hb-ink)' : 'var(--hb-surface)',
            borderColor: paperBackground.mode === 'custom-color' ? 'var(--hb-ink)' : 'var(--hb-border)',
            color: paperBackground.mode === 'custom-color' ? 'var(--hb-surface)' : 'var(--hb-ink)',
          }}
        >
          Solid Only
        </button>
      </div>

      <div className="grid max-h-[212px] grid-cols-3 gap-1.5 overflow-y-auto pr-0.5">
        {PAPER_PATTERN_PRESETS.map((pat) => {
          const active = paperBackground.mode === 'pattern' && paperBackground.patternId === pat.id;
          return (
            <button
              key={pat.id}
              type="button"
              aria-pressed={active}
              onClick={() => selectPattern(pat.id)}
              className="flex flex-col items-center gap-1 rounded-lg border p-1.5 text-center transition-colors"
              style={{
                backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface)',
                borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                color: active ? 'var(--hb-surface)' : 'var(--hb-ink)',
              }}
            >
              <PaperPatternSwatch
                patternId={pat.id}
                baseColor={paperBackground.customColor}
                patternColor={paperBackground.patternColor}
                patternScale={paperBackground.patternScale}
                patternRelief={paperBackground.patternRelief}
              />
              <span className="w-full truncate text-[10px] font-semibold">{pat.label}</span>
            </button>
          );
        })}
      </div>

      {paperBackground.mode === 'pattern' && (
        <div className="space-y-1.5 pt-0.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold" style={{ color: 'var(--hb-muted)' }}>
              Scale
            </span>
            <div className="grid grid-cols-3 gap-1">
              {PAPER_PATTERN_SCALES.map((sc) => {
                const active = (paperBackground.patternScale ?? 'normal') === sc.id;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => selectScale(sc.id)}
                    className="h-7 shrink-0 whitespace-nowrap rounded-md border px-2 text-[11px] font-semibold"
                    style={{
                      backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface)',
                      borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                      color: active ? 'var(--hb-surface)' : 'var(--hb-ink)',
                    }}
                  >
                    {sc.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold" style={{ color: 'var(--hb-muted)' }}>
              Relief
            </span>
            <div className="grid grid-cols-3 gap-1">
              {PAPER_PATTERN_RELIEFS.map((rel) => {
                const active = resolvePatternRelief(paperBackground.patternRelief) === rel.id;
                return (
                  <button
                    key={rel.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => selectRelief(rel.id)}
                    className="h-7 shrink-0 whitespace-nowrap rounded-md border px-2 text-[11px] font-semibold"
                    style={{
                      backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface)',
                      borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                      color: active ? 'var(--hb-surface)' : 'var(--hb-ink)',
                    }}
                  >
                    {rel.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

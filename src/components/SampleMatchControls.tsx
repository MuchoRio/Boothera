import { useRef } from 'react';
import { FolderOpen, Layers, Upload } from 'lucide-react';
import { FILTER_PRESETS } from '../config/presets';
import type { FilterId } from '../types/booth';
import type {
  SampleAssetItem,
  SampleFrameStyle,
  SampleMatchConfig,
  SamplePanelCount,
  SamplePosition,
} from '../types/sampleMatch';

interface SampleMatchControlsProps {
  config: SampleMatchConfig;
  samples: readonly SampleAssetItem[];
  filterId: FilterId;
  onSelectSample: (id: string) => void;
  onUploadCustomSample: (file: File) => void;
  onChangePosition: (pos: SamplePosition) => void;
  onChangeFrameStyle: (style: SampleFrameStyle) => void;
  onChangePanelCount: (count: SamplePanelCount) => void;
  onChangeFilterOnlyUser: (onlyUser: boolean) => void;
  onSelectFilter: (id: FilterId) => void;
}

const PANEL_OPTIONS: ReadonlyArray<{ count: SamplePanelCount; label: string }> = [
  { count: 2, label: '2 (1+1)' },
  { count: 3, label: '3 (1+2)' },
  { count: 4, label: '4 (1+3)' },
];

export function SampleMatchControls({
  config,
  samples,
  filterId,
  onSelectSample,
  onUploadCustomSample,
  onChangePosition,
  onChangeFrameStyle,
  onChangePanelCount,
  onChangeFilterOnlyUser,
  onSelectFilter,
}: SampleMatchControlsProps) {
  const sampleInputRef = useRef<HTMLInputElement | null>(null);

  return (
    <aside
      aria-label="Sample Match controls"
      className="rounded-2xl border p-4 space-y-4 shadow-sm"
      style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)' }}
    >
      <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: 'var(--hb-border)' }}>
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4" style={{ color: 'var(--hb-accent)' }} />
          <h2 className="text-xs font-bold tracking-wide uppercase">Sample Match Setup</h2>
        </div>
        <span
          className="font-mono-tabular rounded-full border px-2 py-0.5 text-[11px]"
          style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-muted)' }}
        >
          src/assets/samples/
        </span>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--hb-muted)' }}>
          1. Stack Order
        </p>
        <div className="grid grid-cols-2 gap-2">
          {[
            { id: 'top' as const, title: 'Sample Top', sub: 'You at Bottom' },
            { id: 'bottom' as const, title: 'You Top', sub: 'Sample at Bottom' },
          ].map((opt) => {
            const active = config.samplePosition === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => onChangePosition(opt.id)}
                className="rounded-xl border px-3 py-2 text-left transition-colors"
                style={{
                  backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
                  borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                  color: active ? 'var(--hb-surface)' : 'var(--hb-ink)',
                }}
              >
                <div className="text-xs font-bold">{opt.title}</div>
                <div className="text-[11px] opacity-80">{opt.sub}</div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--hb-muted)' }}>
            2. Frame Output
          </p>
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'seamless' as const, label: 'Seamless Borderless' },
              { id: 'framed' as const, label: 'Framed Strip' },
            ].map((opt) => {
              const active = config.frameStyle === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangeFrameStyle(opt.id)}
                  className="h-10 rounded-xl border px-2.5 text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
                    borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                    color: active ? 'var(--hb-surface)' : 'var(--hb-ink)',
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--hb-muted)' }}>
            3. Panels
          </p>
          <div className="grid grid-cols-3 gap-1.5">
            {PANEL_OPTIONS.map((opt) => {
              const active = config.panelCount === opt.count;
              return (
                <button
                  key={opt.count}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangePanelCount(opt.count)}
                  className="font-mono-tabular h-9 rounded-xl border px-2 text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
                    borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                    color: active ? 'var(--hb-surface)' : 'var(--hb-ink)',
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--hb-muted)' }}>
            <FolderOpen className="h-3.5 w-3.5" />
            <span>4. Samples ({samples.length})</span>
          </span>
          <button
            type="button"
            onClick={() => sampleInputRef.current?.click()}
            className="inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-xs font-semibold"
            style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Upload Sample</span>
          </button>
          <input
            ref={sampleInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            aria-label="Upload custom sample photo"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                onUploadCustomSample(file);
                e.target.value = '';
              }
            }}
          />
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2">
          {samples.map((sample) => {
            const active = sample.id === config.sampleId;
            return (
              <button
                key={sample.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectSample(sample.id)}
                className="group overflow-hidden rounded-xl border text-left transition-all"
                style={{
                  backgroundColor: 'var(--hb-surface-alt)',
                  borderColor: active ? 'var(--hb-accent)' : 'var(--hb-border)',
                  boxShadow: active ? '0 0 0 2px var(--hb-accent)' : undefined,
                }}
              >
                <div className="aspect-video w-full overflow-hidden bg-[#161514]">
                  <img src={sample.url} alt={sample.label} className="h-full w-full object-cover" />
                </div>
                <p className="truncate px-2 py-1.5 text-xs font-semibold" style={{ color: 'var(--hb-ink)' }}>
                  {sample.label}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2 border-t pt-3" style={{ borderColor: 'var(--hb-border)' }}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--hb-muted)' }}>
            5. Filter Scope
          </span>
          <div
            className="inline-flex rounded-lg border p-0.5"
            style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
          >
            {[
              { id: true, label: 'My Photo Only' },
              { id: false, label: 'Both' },
            ].map((opt) => {
              const active = config.filterOnlyUser === opt.id;
              return (
                <button
                  key={opt.label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangeFilterOnlyUser(opt.id)}
                  className="h-7 rounded-md px-2 text-[11px] font-semibold transition-colors"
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

        <div className="grid grid-cols-2 gap-1.5">
          {FILTER_PRESETS.map((preset) => {
            const active = preset.id === filterId;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectFilter(preset.id)}
                className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2 text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
                  borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                  color: active ? 'var(--hb-surface)' : 'var(--hb-ink)',
                }}
              >
                <span
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0 rounded-full border"
                  style={{ backgroundColor: preset.swatchColor, borderColor: 'var(--hb-border)' }}
                />
                <span className="truncate">{preset.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}

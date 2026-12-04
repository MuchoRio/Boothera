import { useMemo, useRef, useState } from 'react';
import { FolderOpen, Upload } from 'lucide-react';
import {
  SAMPLE_CATEGORY_LABELS,
  filterSamplesByCategory,
} from '../config/sampleLibrary';
import type {
  SampleAssetItem,
  SampleCategory,
  SampleCategoryFilter,
  SamplePairCount,
} from '../types/sampleMatch';

interface SampleGalleryPickerProps {
  samples: readonly SampleAssetItem[];
  pairCount: SamplePairCount;
  activePairIndex: number;
  selectedSampleId: string;
  onSelectPairIndex: (idx: number) => void;
  onSelectSample: (id: string) => void;
  onUploadCustomSample: (file: File, category: SampleCategory) => void;
}

const FILTER_TABS: readonly SampleCategoryFilter[] = ['all', 'solo', 'duo', 'group'];

export function SampleGalleryPicker({
  samples,
  pairCount,
  activePairIndex,
  selectedSampleId,
  onSelectPairIndex,
  onSelectSample,
  onUploadCustomSample,
}: SampleGalleryPickerProps) {
  const [categoryFilter, setCategoryFilter] = useState<SampleCategoryFilter>('all');
  const sampleInputRef = useRef<HTMLInputElement | null>(null);

  const counts = useMemo<Record<SampleCategoryFilter, number>>(() => ({
    all: samples.length,
    solo: samples.filter((s) => s.category === 'solo').length,
    duo: samples.filter((s) => s.category === 'duo').length,
    group: samples.filter((s) => s.category === 'group').length,
  }), [samples]);

  const visibleSamples = useMemo(
    () => filterSamplesByCategory(samples, categoryFilter),
    [categoryFilter, samples],
  );

  const uploadTargetCategory: SampleCategory =
    categoryFilter === 'all' ? 'solo' : categoryFilter;

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--hb-muted)' }}>
          <FolderOpen className="h-3.5 w-3.5" />
          <span>4. Samples ({visibleSamples.length})</span>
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
              onUploadCustomSample(file, uploadTargetCategory);
              e.target.value = '';
            }
          }}
        />
      </div>

      {pairCount > 1 && (
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Target sample pair">
          <span className="text-[11px] font-semibold" style={{ color: 'var(--hb-muted)' }}>
            Editing:
          </span>
          {Array.from({ length: pairCount }, (_, idx) => {
            const active = idx === activePairIndex;
            return (
              <button
                key={idx}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectPairIndex(idx)}
                className="font-mono-tabular h-7 rounded-lg border px-2.5 text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
                  borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                  color: active ? 'var(--hb-surface)' : 'var(--hb-ink)',
                }}
              >
                Pair 0{idx + 1}
              </button>
            );
          })}
        </div>
      )}

      <div
        role="tablist"
        aria-label="Sample category filter"
        className="grid grid-cols-4 gap-1 rounded-xl border p-1"
        style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
      >
        {FILTER_TABS.map((tab) => {
          const active = categoryFilter === tab;
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setCategoryFilter(tab)}
              className="flex h-8 items-center justify-center gap-1 rounded-lg px-1.5 text-xs font-semibold transition-colors"
              style={{
                backgroundColor: active ? 'var(--hb-ink)' : 'transparent',
                color: active ? 'var(--hb-surface)' : 'var(--hb-muted)',
              }}
            >
              <span>{SAMPLE_CATEGORY_LABELS[tab]}</span>
              <span className="font-mono-tabular text-[11px] opacity-75">{counts[tab]}</span>
            </button>
          );
        })}
      </div>

      {visibleSamples.length > 0 ? (
        <div className="grid max-h-[300px] grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3 lg:grid-cols-2">
          {visibleSamples.map((sample) => {
            const active = sample.id === selectedSampleId;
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
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#161514]">
                  <img src={sample.url} alt={sample.label} className="h-full w-full object-contain" />
                  <span className="font-mono-tabular absolute top-1.5 left-1.5 rounded bg-black/75 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                    {sample.isCustom ? 'Custom' : sample.category}
                  </span>
                </div>
                <p className="truncate px-2 py-1.5 text-xs font-semibold" style={{ color: 'var(--hb-ink)' }}>
                  {sample.label}
                </p>
              </button>
            );
          })}
        </div>
      ) : (
        <div
          className="rounded-xl border border-dashed p-3 text-center space-y-2"
          style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
        >
          <p className="text-xs" style={{ color: 'var(--hb-muted)' }}>
            No {SAMPLE_CATEGORY_LABELS[categoryFilter]} samples yet. Drop images into{' '}
            <code className="font-mono-tabular" style={{ color: 'var(--hb-ink)' }}>
              src/assets/samples/{categoryFilter}/
            </code>{' '}
            or click Upload Sample.
          </p>
        </div>
      )}
    </div>
  );
}

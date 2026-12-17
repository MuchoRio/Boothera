import { useMemo, useRef, useState } from 'react';
import { Crop, FolderOpen, RotateCcw, Search, Shuffle, Upload, X } from 'lucide-react';
import {
  SAMPLE_CATEGORY_LABELS,
  filterAndSearchSamples,
  pickRandomSampleId,
} from '../config/sampleLibrary';
import type {
  SampleAssetItem,
  SampleCategory,
  SampleCategoryFilter,
  SamplePairCount,
} from '../types/sampleMatch';
import { SamplePosePackBar } from './SamplePosePackBar';

interface SampleGalleryPickerProps {
  samples: readonly SampleAssetItem[];
  pairCount: SamplePairCount;
  activePairIndex: number;
  selectedSampleId: string;
  onSelectPairIndex: (idx: number) => void;
  onSelectSample: (id: string) => void;
  onApplyPosePack?: (packId: string) => void;
  onShuffleAllPairs?: (pool: readonly SampleAssetItem[]) => void;
  onUploadCustomSample: (file: File, category: SampleCategory) => void;
  onUploadPoseFile?: (file: File, category: SampleCategory) => void;
  onEditActivePose?: () => void;
  isActivePoseEdited?: boolean;
  onResetActivePose?: () => void;
  onRemoveCustomSample?: (id: string) => void;
}

const FILTER_TABS: readonly SampleCategoryFilter[] = ['all', 'solo', 'duo', 'trio', 'group'];

export function SampleGalleryPicker({
  samples,
  pairCount,
  activePairIndex,
  selectedSampleId,
  onSelectPairIndex,
  onSelectSample,
  onApplyPosePack,
  onShuffleAllPairs,
  onUploadCustomSample,
  onUploadPoseFile,
  onEditActivePose,
  isActivePoseEdited = false,
  onResetActivePose,
  onRemoveCustomSample,
}: SampleGalleryPickerProps) {
  const [categoryFilter, setCategoryFilter] = useState<SampleCategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const sampleInputRef = useRef<HTMLInputElement | null>(null);

  const counts = useMemo<Record<SampleCategoryFilter, number>>(() => ({
    all: samples.length,
    solo: samples.filter((s) => s.category === 'solo').length,
    duo: samples.filter((s) => s.category === 'duo').length,
    trio: samples.filter((s) => s.category === 'trio').length,
    group: samples.filter((s) => s.category === 'group').length,
  }), [samples]);

  const visibleSamples = useMemo(
    () => filterAndSearchSamples(samples, categoryFilter, searchQuery),
    [categoryFilter, samples, searchQuery],
  );

  const uploadTargetCategory: SampleCategory =
    categoryFilter === 'all' ? 'solo' : categoryFilter;

  const handleShuffle = () => {
    const picked = pickRandomSampleId(visibleSamples, selectedSampleId);
    if (picked) onSelectSample(picked);
  };

  return (
    <div className="space-y-2.5">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--hb-muted)' }}>
            <FolderOpen className="h-3.5 w-3.5 shrink-0" />
            <span>Pose Gallery</span>
          </span>
          <span className="font-mono-tabular shrink-0 whitespace-nowrap text-[11px] font-semibold" style={{ color: 'var(--hb-muted)' }}>
            {visibleSamples.length} shown
          </span>
        </div>

        {(() => {
          const showReset = Boolean(isActivePoseEdited && onResetActivePose);
          const btnClass = `inline-flex h-9 min-w-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border px-2 text-xs font-semibold ${showReset ? 'w-full' : ''}`;
          const btnStyle = { backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' };
          return (
            <div className={showReset ? 'grid grid-cols-2 gap-1.5' : 'flex flex-wrap items-center gap-1.5'}>
              <button type="button" disabled={visibleSamples.length <= 1} onClick={handleShuffle} aria-label="Pick a random pose" title="Pick a random pose" className={`${btnClass} ${showReset ? '' : 'flex-1'} disabled:opacity-45`} style={btnStyle}>
                <Shuffle className="h-3.5 w-3.5 shrink-0" /><span>Shuffle</span>
              </button>
              {showReset ? (
                <>
                  <button type="button" onClick={() => sampleInputRef.current?.click()} className={btnClass} style={btnStyle}>
                    <Upload className="h-3.5 w-3.5 shrink-0" /><span>Upload Pose</span>
                  </button>
                  {onEditActivePose && (
                    <button type="button" onClick={onEditActivePose} aria-label="Crop, flip, or reshape active pose" title="Edit active pose shape & orientation" className={btnClass} style={btnStyle}>
                      <Crop className="h-3.5 w-3.5 shrink-0" /><span>Edit</span>
                    </button>
                  )}
                  <button type="button" onClick={onResetActivePose} aria-label="Restore active pose to original" title="Restore original pose" className={btnClass} style={btnStyle}>
                    <RotateCcw className="h-3.5 w-3.5 shrink-0" /><span>Reset</span>
                  </button>
                </>
              ) : (
                <>
                  {onEditActivePose && (
                    <button type="button" onClick={onEditActivePose} aria-label="Crop, flip, or reshape active pose" title="Edit active pose shape & orientation" className={`${btnClass} flex-1`} style={btnStyle}>
                      <Crop className="h-3.5 w-3.5 shrink-0" /><span>Edit</span>
                    </button>
                  )}
                  <button type="button" onClick={() => sampleInputRef.current?.click()} className={`${btnClass} flex-[1.35] px-2.5`} style={btnStyle}>
                    <Upload className="h-3.5 w-3.5 shrink-0" /><span>Upload Pose</span>
                  </button>
                </>
              )}
            </div>
          );
        })()}
        <input
          ref={sampleInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          aria-label="Upload custom pose photo"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
              (onUploadPoseFile ?? onUploadCustomSample)(file, uploadTargetCategory);
              e.target.value = '';
            }
          }}
        />
      </div>

      {pairCount > 1 && (
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Target pose pair">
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

      {onApplyPosePack && (
        <SamplePosePackBar
          pairCount={pairCount}
          onApplyPosePack={onApplyPosePack}
          onShuffleAllPairs={onShuffleAllPairs ? () => onShuffleAllPairs(visibleSamples.length > 0 ? visibleSamples : samples) : undefined}
        />
      )}

      <div
        role="tablist"
        aria-label="Pose category filter"
        className="grid grid-cols-5 gap-1 rounded-xl border p-1"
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
              className="flex h-10 flex-col items-center justify-center gap-0.5 whitespace-nowrap rounded-lg px-1 leading-none transition-colors"
              style={{
                backgroundColor: active ? 'var(--hb-ink)' : 'transparent',
                color: active ? 'var(--hb-surface)' : 'var(--hb-muted)',
              }}
            >
              <span className="text-[11px] font-semibold">{SAMPLE_CATEGORY_LABELS[tab]}</span>
              <span className="font-mono-tabular text-[10px] opacity-75">{counts[tab]}</span>
            </button>
          );
        })}
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2" style={{ color: 'var(--hb-muted)' }} />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search poses (e.g. blep, hoodie, trio)..."
          aria-label="Search poses"
          className="h-9 w-full rounded-xl border pr-8 pl-8 text-xs font-medium"
          style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            aria-label="Clear pose search"
            className="absolute top-1/2 right-1.5 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md"
            style={{ color: 'var(--hb-muted)' }}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {visibleSamples.length > 0 ? (
        <div className="grid max-h-[400px] grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3 lg:grid-cols-2">
          {visibleSamples.map((sample) => {
            const active = sample.id === selectedSampleId;
            return (
              <div
                key={sample.id}
                className="relative overflow-hidden rounded-xl border transition-all"
                style={{
                  backgroundColor: 'var(--hb-surface-alt)',
                  borderColor: active ? 'var(--hb-accent)' : 'var(--hb-border)',
                  boxShadow: active ? '0 0 0 2px var(--hb-accent)' : undefined,
                }}
              >
                <button type="button" aria-pressed={active} onClick={() => onSelectSample(sample.id)} className="group block w-full text-left">
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#161514]">
                    <img src={sample.url} alt={sample.label} loading="lazy" decoding="async" className="h-full w-full object-contain" />
                    <span className="font-mono-tabular absolute top-1.5 left-1.5 rounded bg-black/75 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                      {sample.isCustom ? 'Custom' : sample.category}
                    </span>
                  </div>
                  <p className="truncate px-2 py-1.5 text-xs font-semibold" style={{ color: 'var(--hb-ink)' }}>{sample.label}</p>
                </button>
                {sample.isCustom && onRemoveCustomSample && (
                  <button
                    type="button"
                    onClick={() => onRemoveCustomSample(sample.id)}
                    aria-label={`Remove custom pose ${sample.label}`}
                    title="Remove custom pose"
                    className="absolute top-1.5 right-1.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-black/80 text-white transition-colors hover:bg-red-700"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div
          className="rounded-xl border border-dashed p-3 text-center space-y-2"
          style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
        >
          <p className="text-xs" style={{ color: 'var(--hb-muted)' }}>
            {searchQuery.trim()
              ? `No poses match "${searchQuery.trim()}". Clear search or switch category.`
              : `No ${SAMPLE_CATEGORY_LABELS[categoryFilter]} poses yet. Click Upload Pose to add your own reference photo.`}
          </p>
        </div>
      )}
    </div>
  );
}

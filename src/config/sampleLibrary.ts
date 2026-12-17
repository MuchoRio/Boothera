import type { CapturedShot } from '../types/booth';
import type {
  SampleAssetItem,
  SampleCaptureMode,
  SampleCategory,
  SampleCategoryFilter,
  SampleMatchConfig,
  SampleMatchPanelSpec,
  SamplePairCount,
  SamplePanelRatioPreset,
  SamplePosition,
} from '../types/sampleMatch';

const RAW_SAMPLE_MODULES = import.meta.glob<string>(
  '../assets/samples/**/*.{png,jpg,jpeg,webp,PNG,JPG,JPEG,WEBP}',
  { eager: true, import: 'default' },
);

export const SAMPLE_PANEL_ASPECT = 3 / 2;
export const MIN_SAMPLE_ASPECT = 0.62;
export const MAX_SAMPLE_ASPECT = 2.1;

export type SampleLiveLayoutPreference = 'auto' | 'side' | 'stack';
export type SampleLiveLayoutMode = 'side' | 'stack';

export function clampSamplePanelAspect(rawAspect: number | undefined): number {
  if (typeof rawAspect !== 'number' || !Number.isFinite(rawAspect) || rawAspect <= 0) {
    return SAMPLE_PANEL_ASPECT;
  }
  return Math.min(MAX_SAMPLE_ASPECT, Math.max(MIN_SAMPLE_ASPECT, rawAspect));
}

export const SAMPLE_PANEL_RATIO_OPTIONS: ReadonlyArray<{
  id: SamplePanelRatioPreset;
  label: string;
  ratio: number | null;
}> = [
  { id: 'auto', label: 'Auto', ratio: null },
  { id: '4:3', label: '4:3', ratio: 4 / 3 },
  { id: '1:1', label: '1:1', ratio: 1 },
  { id: '3:4', label: '3:4', ratio: 3 / 4 },
  { id: '16:9', label: '16:9', ratio: 16 / 9 },
];

export function resolveFixedSamplePanelAspect(panelRatio?: SamplePanelRatioPreset): number | null {
  const opt = SAMPLE_PANEL_RATIO_OPTIONS.find((item) => item.id === panelRatio);
  return opt?.ratio ? clampSamplePanelAspect(opt.ratio) : null;
}

export function resolvePairPanelAspect(
  naturalAspect: number | undefined,
  panelRatio?: SamplePanelRatioPreset,
): number {
  return resolveFixedSamplePanelAspect(panelRatio) ?? clampSamplePanelAspect(naturalAspect);
}

export function resolveLiveSampleLayout(
  aspect: number,
  preference: SampleLiveLayoutPreference = 'auto',
): SampleLiveLayoutMode {
  if (preference !== 'auto') return preference;
  return clampSamplePanelAspect(aspect) < 1.15 ? 'side' : 'stack';
}

export function computeLiveStackMaxWidthPx(aspect: number, framed: boolean): number {
  const safeAspect = clampSamplePanelAspect(aspect);
  const targetPanelHeight = framed ? 220 : 240;
  return Math.min(520, Math.max(256, Math.round(targetPanelHeight * safeAspect)));
}

export function computeLiveStageMaxWidthCss(
  liveLayout: SampleLiveLayoutMode,
  aspect: number,
  framed: boolean,
  hasMultiPair = false,
): string {
  const safeAspect = clampSamplePanelAspect(aspect);
  if (liveLayout === 'side') {
    const chromePx = (hasMultiPair ? 400 : 350) + (framed ? 36 : 0);
    const combinedAspect = (safeAspect * 2).toFixed(4);
    return `min(100%, var(--hb-live-side-max, 640px), calc(clamp(260px, 100dvh - ${chromePx}px, 480px) * ${combinedAspect}))`;
  }
  const chromePx = (hasMultiPair ? 410 : 360) + (framed ? 52 : 0);
  return `min(100%, 520px, max(256px, calc(clamp(215px, (100dvh - ${chromePx}px) / 2, 310px) * ${safeAspect.toFixed(4)})))`;
}

export const SAMPLE_CATEGORY_LABELS: Record<SampleCategoryFilter, string> = {
  all: 'All',
  solo: 'Solo',
  duo: 'Duo',
  trio: 'Trio',
  group: 'Group',
};

const CATEGORY_ORDER: Record<SampleCategory, number> = {
  solo: 0,
  duo: 1,
  trio: 2,
  group: 3,
};

export function getFilenameFromPath(filePath: string): string {
  const parts = filePath.split('/');
  return parts[parts.length - 1] ?? filePath;
}

export function extractSampleCategoryFromPath(filePath: string): SampleCategory {
  const match = filePath.match(/\/samples\/(solo|duo|trio|group)\//i);
  const raw = match?.[1]?.toLowerCase();
  if (raw === 'solo' || raw === 'duo' || raw === 'trio' || raw === 'group') return raw;
  return 'duo';
}

export function formatSampleLabelFromPath(filePath: string): string {
  const filename = getFilenameFromPath(filePath);
  const stem = filename.replace(/\.[^.]+$/, '');
  const words = stem.split(/[-_\s]+/).filter(Boolean);
  if (words.length === 0) return 'Sample';
  return words
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

export const BUILTIN_SAMPLE_ASSETS: readonly SampleAssetItem[] = Object.entries(RAW_SAMPLE_MODULES)
  .map(([filePath, url]) => {
    const filename = getFilenameFromPath(filePath);
    const category = extractSampleCategoryFromPath(filePath);
    return {
      id: `builtin-${category}-${filename.replace(/\.[^.]+$/, '')}`,
      filename,
      label: formatSampleLabelFromPath(filePath),
      category,
      url,
      isCustom: false,
    };
  })
  .sort((a, b) => CATEGORY_ORDER[a.category] - CATEGORY_ORDER[b.category] || a.filename.localeCompare(b.filename));

export function buildDefaultPairSampleIds(samples: readonly SampleAssetItem[], count = 3): string[] {
  if (samples.length === 0) return Array.from({ length: count }, () => '');
  return Array.from({ length: count }, (_, idx) => samples[idx % samples.length]!.id);
}

export function resolveSampleForPair(
  pairIndex: number,
  config: Pick<SampleMatchConfig, 'sampleId' | 'pairSampleIds'>,
  allSamples: readonly SampleAssetItem[],
): SampleAssetItem | null {
  if (allSamples.length === 0) return null;
  const targetId = config.pairSampleIds[pairIndex] ?? config.sampleId;
  return (
    allSamples.find((item) => item.id === targetId) ??
    allSamples[pairIndex % allSamples.length] ??
    allSamples[0] ??
    null
  );
}

export function filterSamplesByCategory(
  samples: readonly SampleAssetItem[],
  filter: SampleCategoryFilter,
): SampleAssetItem[] {
  if (filter === 'all') return [...samples];
  return samples.filter((item) => item.category === filter);
}

export function filterAndSearchSamples(
  samples: readonly SampleAssetItem[],
  filter: SampleCategoryFilter,
  query: string,
): SampleAssetItem[] {
  const byCategory = filterSamplesByCategory(samples, filter);
  const needle = query.trim().toLowerCase();
  if (!needle) return byCategory;
  return byCategory.filter(
    (item) => item.label.toLowerCase().includes(needle) || item.category.toLowerCase().includes(needle),
  );
}

export function pickRandomSampleId(
  samples: readonly SampleAssetItem[],
  currentId?: string,
  rand: () => number = Math.random,
): string | null {
  if (samples.length === 0) return null;
  if (samples.length === 1) return samples[0]!.id;
  const pool = currentId ? samples.filter((item) => item.id !== currentId) : samples;
  const candidates = pool.length > 0 ? pool : samples;
  const idx = Math.floor(rand() * candidates.length) % candidates.length;
  return candidates[idx]?.id ?? candidates[0]!.id;
}

export const DEFAULT_SAMPLE_MATCH_CONFIG: SampleMatchConfig = {
  sampleId: BUILTIN_SAMPLE_ASSETS[0]?.id ?? '',
  pairSampleIds: buildDefaultPairSampleIds(BUILTIN_SAMPLE_ASSETS, 3),
  samplePosition: 'top',
  outputLayout: 'stack',
  frameStyle: 'seamless',
  pairCount: 1,
  captureMode: 'auto',
  filterOnlyUser: true,
  cutStyle: 'none',
  cutStyleOnlyUser: false,
};

export function getUserSlotCountForSampleMatch(pairCount: SamplePairCount): number {
  return pairCount;
}

export function selectSampleCaptureTargets(
  userShots: ReadonlyArray<CapturedShot | null>,
  selectedUserSlot: number | null,
  userSlotCount: number,
  captureMode: SampleCaptureMode = 'auto',
): { targets: number[]; resetBeforeCapture: boolean } {
  if (userSlotCount <= 0) {
    return { targets: [], resetBeforeCapture: false };
  }
  if (selectedUserSlot !== null && selectedUserSlot >= 0 && selectedUserSlot < userSlotCount) {
    return { targets: [selectedUserSlot], resetBeforeCapture: false };
  }
  const empties: number[] = [];
  for (let idx = 0; idx < userSlotCount; idx += 1) {
    if ((userShots[idx] ?? null) === null) {
      empties.push(idx);
    }
  }
  if (empties.length > 0) {
    return {
      targets: captureMode === 'single' ? [empties[0]!] : empties,
      resetBeforeCapture: false,
    };
  }
  return {
    targets: captureMode === 'single'
      ? [0]
      : Array.from({ length: userSlotCount }, (_, idx) => idx),
    resetBeforeCapture: true,
  };
}

export function createCustomSampleAsset(
  file: Pick<File, 'name'>,
  dataUrl: string,
  category: SampleCategory = 'solo',
): SampleAssetItem {
  const id = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? `custom-${crypto.randomUUID()}`
    : `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const rawLabel = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim() || 'Custom Sample';
  return { id, filename: file.name, label: rawLabel.slice(0, 24), category, url: dataUrl, isCustom: true };
}

export function buildSampleMatchPanels(
  pairCount: SamplePairCount,
  samplePosition: SamplePosition,
): SampleMatchPanelSpec[] {
  const panels: SampleMatchPanelSpec[] = [];
  for (let pair = 0; pair < pairCount; pair += 1) {
    const pairTag = String(pair + 1).padStart(2, '0');
    const sampleSpec: SampleMatchPanelSpec = {
      panelIndex: panels.length,
      pairIndex: pair,
      role: 'sample',
      userShotIndex: -1,
      label: pairCount === 1 ? 'POSE' : `POSE ${pairTag}`,
    };
    const userSpec: SampleMatchPanelSpec = {
      panelIndex: panels.length + 1,
      pairIndex: pair,
      role: 'user',
      userShotIndex: pair,
      label: pairCount === 1 ? 'YOU' : `YOU ${pairTag}`,
    };
    if (samplePosition === 'top') {
      panels.push(sampleSpec, userSpec);
    } else {
      panels.push({ ...userSpec, panelIndex: panels.length }, { ...sampleSpec, panelIndex: panels.length + 1 });
    }
  }
  return panels;
}

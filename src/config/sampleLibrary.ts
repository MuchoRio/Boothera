import type {
  SampleAssetItem,
  SampleCategory,
  SampleCategoryFilter,
  SampleMatchConfig,
  SampleMatchPanelSpec,
  SamplePanelCount,
  SamplePosition,
} from '../types/sampleMatch';

const RAW_SAMPLE_MODULES = import.meta.glob<string>(
  '../assets/samples/**/*.{png,jpg,jpeg,webp,PNG,JPG,JPEG,WEBP}',
  { eager: true, import: 'default' },
);

export const SAMPLE_PANEL_ASPECT = 16 / 9;

export const SAMPLE_CATEGORY_LABELS: Record<SampleCategoryFilter, string> = {
  all: 'All',
  solo: 'Solo',
  duo: 'Duo',
  group: 'Group',
};

const CATEGORY_ORDER: Record<SampleCategory, number> = {
  solo: 0,
  duo: 1,
  group: 2,
};

export function getFilenameFromPath(filePath: string): string {
  const parts = filePath.split('/');
  return parts[parts.length - 1] ?? filePath;
}

export function extractSampleCategoryFromPath(filePath: string): SampleCategory {
  const match = filePath.match(/\/samples\/(solo|duo|group)\//i);
  const raw = match?.[1]?.toLowerCase();
  if (raw === 'solo' || raw === 'duo' || raw === 'group') return raw;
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

export function filterSamplesByCategory(
  samples: readonly SampleAssetItem[],
  filter: SampleCategoryFilter,
): SampleAssetItem[] {
  if (filter === 'all') return [...samples];
  return samples.filter((item) => item.category === filter);
}

export const DEFAULT_SAMPLE_MATCH_CONFIG: SampleMatchConfig = {
  sampleId: BUILTIN_SAMPLE_ASSETS[0]?.id ?? '',
  samplePosition: 'top',
  frameStyle: 'seamless',
  panelCount: 2,
  filterOnlyUser: true,
};

export function getUserSlotCountForSampleMatch(panelCount: SamplePanelCount): number {
  return Math.max(1, panelCount - 1);
}

export function buildSampleMatchPanels(
  panelCount: SamplePanelCount,
  samplePosition: SamplePosition,
): SampleMatchPanelSpec[] {
  const userSlots = getUserSlotCountForSampleMatch(panelCount);
  const panels: SampleMatchPanelSpec[] = [];

  if (samplePosition === 'top') {
    panels.push({ panelIndex: 0, role: 'sample', userShotIndex: -1, label: 'SAMPLE' });
    for (let u = 0; u < userSlots; u += 1) {
      panels.push({
        panelIndex: u + 1,
        role: 'user',
        userShotIndex: u,
        label: userSlots === 1 ? 'YOU' : `YOU ${String(u + 1).padStart(2, '0')}`,
      });
    }
    return panels;
  }

  for (let u = 0; u < userSlots; u += 1) {
    panels.push({
      panelIndex: u,
      role: 'user',
      userShotIndex: u,
      label: userSlots === 1 ? 'YOU' : `YOU ${String(u + 1).padStart(2, '0')}`,
    });
  }
  panels.push({ panelIndex: userSlots, role: 'sample', userShotIndex: -1, label: 'SAMPLE' });
  return panels;
}

export type SamplePosition = 'top' | 'bottom';

export type SampleFrameStyle = 'seamless' | 'framed';

export type SamplePanelCount = 2 | 3 | 4;

export type SampleCategory = 'solo' | 'duo' | 'group';

export type SampleCategoryFilter = 'all' | SampleCategory;

export interface SampleAssetItem {
  id: string;
  filename: string;
  label: string;
  category: SampleCategory;
  url: string;
  isCustom: boolean;
}

export interface SampleMatchConfig {
  sampleId: string;
  samplePosition: SamplePosition;
  frameStyle: SampleFrameStyle;
  panelCount: SamplePanelCount;
  filterOnlyUser: boolean;
}

export interface SampleMatchPanelSpec {
  panelIndex: number;
  role: 'sample' | 'user';
  userShotIndex: number;
  label: string;
}

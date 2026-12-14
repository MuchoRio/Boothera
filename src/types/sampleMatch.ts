import type { FrameOverlayId } from './booth';

export type SamplePosition = 'top' | 'bottom';

export type SampleOutputLayout = 'stack' | 'side';

export type SampleFrameStyle = 'seamless' | 'framed';

export type SamplePairCount = 1 | 2 | 3;

export type SampleCaptureMode = 'auto' | 'single';

export type SampleCategory = 'solo' | 'duo' | 'trio' | 'group';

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
  pairSampleIds: string[];
  samplePosition: SamplePosition;
  outputLayout: SampleOutputLayout;
  frameStyle: SampleFrameStyle;
  pairCount: SamplePairCount;
  captureMode: SampleCaptureMode;
  filterOnlyUser: boolean;
  cutStyle?: FrameOverlayId;
  cutStyleOnlyUser?: boolean;
}

export interface SampleMatchPanelSpec {
  panelIndex: number;
  pairIndex: number;
  role: 'sample' | 'user';
  userShotIndex: number;
  label: string;
}

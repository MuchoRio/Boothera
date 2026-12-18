import type { CaptureMode, FrameOverlayId } from './booth';

export type SamplePosition = 'top' | 'bottom';

export type SampleOutputLayout = 'stack' | 'side';

export type SampleFrameStyle = 'seamless' | 'framed';

export type SamplePairCount = 1 | 2 | 3;

export type SampleCaptureMode = CaptureMode;

export type SampleCategory = 'solo' | 'duo' | 'trio' | 'group';

export type SampleCategoryFilter = 'all' | SampleCategory;

export type SamplePanelRatioPreset = 'auto' | '4:3' | '1:1' | '3:4' | '16:9';

export type SamplePoseFit = 'fill' | 'fit';

export interface SampleAssetItem {
  id: string;
  filename: string;
  label: string;
  category: SampleCategory;
  url: string;
  originalUrl?: string;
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
  panelRatio?: SamplePanelRatioPreset;
  poseFit?: SamplePoseFit;
}

export interface SampleMatchPanelSpec {
  panelIndex: number;
  pairIndex: number;
  role: 'sample' | 'user';
  userShotIndex: number;
  label: string;
}

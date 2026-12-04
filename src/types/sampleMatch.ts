export type SamplePosition = 'top' | 'bottom';

export type SampleFrameStyle = 'seamless' | 'framed';

export type SamplePanelCount = 2 | 3 | 4;

export interface SampleAssetItem {
  id: string;
  filename: string;
  label: string;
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

import type { FilterPreset, FramePreset, LayoutPreset, TimerSeconds } from '../types/booth';
import { FILTER_PRESETS } from './filterPresets';

export { FILTER_PRESETS };

export const TIMER_OPTIONS: readonly TimerSeconds[] = [0, 3, 5, 10];

export const MAX_CAPTION_LENGTH = 36;
export const DEFAULT_CAPTION = 'BOOTHERA';

export const LAYOUT_PRESETS: readonly LayoutPreset[] = [
  {
    id: '1cut',
    label: '1-Cut Wide',
    shortLabel: '1-Cut',
    columns: 1,
    rows: 1,
    slotCount: 1,
    baseWidth: 960,
    paddingX: 0,
    paddingTop: 0,
    gap: 0,
    footerHeight: 0,
    slotAspect: 16 / 9,
    slotRadius: 0,
  },
  {
    id: '2cut',
    label: '2-Cut Strip',
    shortLabel: '2-Cut',
    columns: 1,
    rows: 2,
    slotCount: 2,
    baseWidth: 520,
    paddingX: 32,
    paddingTop: 32,
    gap: 20,
    footerHeight: 84,
    slotAspect: 4 / 3,
    slotRadius: 8,
  },
  {
    id: '3cut',
    label: '3-Cut Strip',
    shortLabel: '3-Cut',
    columns: 1,
    rows: 3,
    slotCount: 3,
    baseWidth: 520,
    paddingX: 32,
    paddingTop: 30,
    gap: 18,
    footerHeight: 82,
    slotAspect: 4 / 3,
    slotRadius: 8,
  },
  {
    id: '4cut',
    label: '4-Cut Classic',
    shortLabel: '4-Cut',
    columns: 1,
    rows: 4,
    slotCount: 4,
    baseWidth: 500,
    paddingX: 30,
    paddingTop: 28,
    gap: 16,
    footerHeight: 80,
    slotAspect: 4 / 3,
    slotRadius: 6,
  },
  {
    id: '6cut',
    label: '6-Cut Grid',
    shortLabel: '6-Cut',
    columns: 2,
    rows: 3,
    slotCount: 6,
    baseWidth: 760,
    paddingX: 32,
    paddingTop: 32,
    gap: 18,
    footerHeight: 86,
    slotAspect: 4 / 3,
    slotRadius: 8,
  },
  {
    id: 'story',
    label: 'IG Story',
    shortLabel: 'Story',
    columns: 1,
    rows: 2,
    slotCount: 2,
    baseWidth: 540,
    paddingX: 34,
    paddingTop: 92,
    gap: 28,
    footerHeight: 114,
    slotAspect: 1.30,
    slotRadius: 12,
  },
];

export const FRAME_PRESETS: readonly FramePreset[] = [
  {
    id: 'white',
    label: 'Studio White',
    bgColor: '#FFFFFF',
    inkColor: '#171615',
    mutedInkColor: '#5C5750',
    slotBgColor: '#ECE8E0',
    borderColor: '#DFDAD0',
  },
  {
    id: 'obsidian',
    label: 'Obsidian',
    bgColor: '#181716',
    inkColor: '#F4F1EA',
    mutedInkColor: '#A69F95',
    slotBgColor: '#262421',
    borderColor: '#36332E',
  },
  {
    id: 'cream',
    label: 'Cream Film',
    bgColor: '#F3ECE0',
    inkColor: '#1E1B18',
    mutedInkColor: '#59534B',
    slotBgColor: '#E3DAC9',
    borderColor: '#D6CCBA',
  },
  {
    id: 'blush',
    label: 'Blush Petal',
    bgColor: '#F7DFE3',
    inkColor: '#3D1C24',
    mutedInkColor: '#693642',
    slotBgColor: '#EAD0D5',
    borderColor: '#E2BCC4',
  },
  {
    id: 'sky',
    label: 'Sky Soda',
    bgColor: '#DFECF7',
    inkColor: '#162C40',
    mutedInkColor: '#385168',
    slotBgColor: '#CCDFEE',
    borderColor: '#BDCEE0',
  },
  {
    id: 'matcha',
    label: 'Matcha Milk',
    bgColor: '#E2ECD9',
    inkColor: '#1E2E17',
    mutedInkColor: '#43583A',
    slotBgColor: '#D0DEC4',
    borderColor: '#C1D1B3',
  },
];

export function getLayoutPreset(id: string): LayoutPreset {
  return (
    LAYOUT_PRESETS.find((item) => item.id === id) ??
    LAYOUT_PRESETS.find((item) => item.id === '4cut') ??
    LAYOUT_PRESETS[0]!
  );
}

export function getFilterPreset(id: string): FilterPreset {
  return FILTER_PRESETS.find((item) => item.id === id) ?? FILTER_PRESETS[1]!;
}

export function getFramePreset(id: string): FramePreset {
  return FRAME_PRESETS.find((item) => item.id === id) ?? FRAME_PRESETS[0]!;
}

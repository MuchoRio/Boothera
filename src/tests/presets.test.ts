import { describe, expect, it } from 'vitest';
import {
  FILTER_PRESETS,
  FRAME_PRESETS,
  LAYOUT_PRESETS,
  getFilterPreset,
  getFramePreset,
  getLayoutPreset,
} from '../config/presets';

const HEX_COLOR_RE = /^#[0-9A-Fa-f]{6}$/;

describe('presets', () => {
  it('defines 12 unique filters, 5 layouts, and 6 valid WCAG frames', () => {
    expect(LAYOUT_PRESETS).toHaveLength(5);
    expect(FILTER_PRESETS).toHaveLength(12);
    expect(FRAME_PRESETS).toHaveLength(6);

    expect(new Set(LAYOUT_PRESETS.map((p) => p.id)).size).toBe(LAYOUT_PRESETS.length);
    expect(new Set(FILTER_PRESETS.map((p) => p.id)).size).toBe(FILTER_PRESETS.length);
    expect(new Set(FRAME_PRESETS.map((p) => p.id)).size).toBe(FRAME_PRESETS.length);

    for (const frame of FRAME_PRESETS) {
      expect(frame.bgColor).toMatch(HEX_COLOR_RE);
      expect(frame.inkColor).toMatch(HEX_COLOR_RE);
      expect(frame.mutedInkColor).toMatch(HEX_COLOR_RE);
      expect(frame.slotBgColor).toMatch(HEX_COLOR_RE);
      expect(frame.borderColor).toMatch(HEX_COLOR_RE);
    }
  });

  it('falls back safely when resolving unknown preset IDs', () => {
    expect(getLayoutPreset('unknown').id).toBe('4cut');
    expect(getFilterPreset('unknown').id).toBe('seongsu');
    expect(getFramePreset('unknown').id).toBe('white');
  });
});

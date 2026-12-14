import { describe, expect, it } from 'vitest';
import {
  FILTER_PRESETS,
  FRAME_PRESETS,
  LAYOUT_PRESETS,
  getFilterPreset,
  getFramePreset,
  getLayoutPreset,
} from '../config/presets';
import { STUDIO_PALETTES } from '../hooks/useTheme';

const HEX_COLOR_RE = /^#[0-9A-Fa-f]{6}$/;

describe('presets', () => {
  it('defines 12 unique filters, 6 layouts including IG Story, 6 WCAG frames, and 4 studio palettes', () => {
    expect(LAYOUT_PRESETS).toHaveLength(6);
    expect(getLayoutPreset('story').id).toBe('story');
    expect(FILTER_PRESETS).toHaveLength(12);
    expect(FRAME_PRESETS).toHaveLength(6);
    expect(STUDIO_PALETTES).toHaveLength(4);

    expect(new Set(LAYOUT_PRESETS.map((p) => p.id)).size).toBe(LAYOUT_PRESETS.length);
    expect(new Set(FILTER_PRESETS.map((p) => p.id)).size).toBe(FILTER_PRESETS.length);
    expect(new Set(FRAME_PRESETS.map((p) => p.id)).size).toBe(FRAME_PRESETS.length);
    expect(new Set(STUDIO_PALETTES.map((p) => p.id)).size).toBe(STUDIO_PALETTES.length);

    for (const frame of FRAME_PRESETS) {
      expect(frame.bgColor).toMatch(HEX_COLOR_RE);
      expect(frame.inkColor).toMatch(HEX_COLOR_RE);
      expect(frame.mutedInkColor).toMatch(HEX_COLOR_RE);
      expect(frame.slotBgColor).toMatch(HEX_COLOR_RE);
      expect(frame.borderColor).toMatch(HEX_COLOR_RE);
    }

    for (const pal of STUDIO_PALETTES) {
      expect(pal.lightSwatch).toMatch(HEX_COLOR_RE);
      expect(pal.darkSwatch).toMatch(HEX_COLOR_RE);
    }
  });

  it('falls back safely when resolving unknown preset IDs', () => {
    expect(getLayoutPreset('unknown').id).toBe('4cut');
    expect(getFilterPreset('unknown').id).toBe('seongsu');
    expect(getFramePreset('unknown').id).toBe('white');
  });
});

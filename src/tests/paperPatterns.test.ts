import { describe, expect, it } from 'vitest';
import {
  DEFAULT_PAPER_BACKGROUND,
  PAPER_PATTERN_PRESETS,
  computeRelativeLuminance,
  deriveFrameColorsFromHex,
  isValidHexColor,
  resolveEffectiveFrame,
} from '../config/paperPatterns';
import { getFramePreset } from '../config/presets';

describe('paperPatterns', () => {
  it('defines 6 built-in studio paper patterns and validates hex colors', () => {
    expect(PAPER_PATTERN_PRESETS).toHaveLength(6);
    expect(PAPER_PATTERN_PRESETS.map((p) => p.id)).toEqual([
      'polka',
      'gingham',
      'checker',
      'stripes',
      'grid',
      'stars',
    ]);
    expect(isValidHexColor('#FFF8E7')).toBe(true);
    expect(isValidHexColor('not-a-color')).toBe(false);
  });

  it('derives WCAG high-contrast dark or light ink from any custom paper color', () => {
    const lightPaper = deriveFrameColorsFromHex('#FFF8E7');
    expect(computeRelativeLuminance(lightPaper.bgColor)).toBeGreaterThan(0.8);
    expect(lightPaper.inkColor).toBe('#171615');

    const darkPaper = deriveFrameColorsFromHex('#121318');
    expect(computeRelativeLuminance(darkPaper.bgColor)).toBeLessThan(0.05);
    expect(darkPaper.inkColor).toBe('#F4F1EA');
  });

  it('resolves preset, custom-color, pattern, and image paper modes cleanly', () => {
    const base = getFramePreset('white');
    expect(resolveEffectiveFrame(base, DEFAULT_PAPER_BACKGROUND).bgColor).toBe('#FFFFFF');

    const custom = resolveEffectiveFrame(base, {
      ...DEFAULT_PAPER_BACKGROUND,
      mode: 'custom-color',
      customColor: '#2A183B',
    });
    expect(custom.bgColor).toBe('#2A183B');
    expect(custom.inkColor).toBe('#F4F1EA');

    const pattern = resolveEffectiveFrame(base, {
      ...DEFAULT_PAPER_BACKGROUND,
      mode: 'pattern',
      customColor: '#FCE7F3',
      patternId: 'polka',
    });
    expect(pattern.bgColor).toBe('#FCE7F3');
    expect(pattern.inkColor).toBe('#171615');

    const imgBg = resolveEffectiveFrame(base, {
      ...DEFAULT_PAPER_BACKGROUND,
      mode: 'image',
      imageDataUrl: 'data:image/png;base64,iVBORw0KGgo=',
    });
    expect(imgBg.bgColor).toBe(base.bgColor);
  });
});

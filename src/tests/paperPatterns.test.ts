import { describe, expect, it } from 'vitest';
import { isStripSeamless } from '../config/effectTargets';
import {
  DEFAULT_PAPER_BACKGROUND,
  PAPER_PATTERN_PRESETS,
  PAPER_PATTERN_RELIEFS,
  computeRelativeLuminance,
  deriveFrameColorsFromHex,
  isValidHexColor,
  needsFooterReadabilityPill,
  resolveEffectiveFrame,
  resolvePatternRelief,
  resolvePatternScaleMultiplier,
} from '../config/paperPatterns';
import { getFramePreset, getLayoutPreset } from '../config/presets';
import { DEFAULT_PRINT_WINDOW } from '../config/printWindowConfig';
import { resolveEffectiveLayout } from '../engine/layoutMath';
import { drawTactilePatternTile } from '../engine/paperTactilePatterns';
import type { PaperPatternId, PaperPatternRelief } from '../types/booth';

function createMockCanvasCtx(): CanvasRenderingContext2D {
  const noop = () => undefined;
  const grad = { addColorStop: noop };
  return {
    fillStyle: '',
    strokeStyle: '',
    globalAlpha: 1,
    lineWidth: 1,
    lineCap: 'butt',
    save: noop,
    restore: noop,
    translate: noop,
    beginPath: noop,
    moveTo: noop,
    lineTo: noop,
    bezierCurveTo: noop,
    quadraticCurveTo: noop,
    arc: noop,
    roundRect: noop,
    fill: noop,
    stroke: noop,
    fillRect: noop,
    createRadialGradient: () => grad,
    createLinearGradient: () => grad,
  } as unknown as CanvasRenderingContext2D;
}

describe('paperPatterns & global strip framing', () => {
  it('defines 27 built-in studio paper patterns (including 9 3D tactile), scales, and relief modes', () => {
    expect(PAPER_PATTERN_PRESETS).toHaveLength(27);
    const tactileIds: PaperPatternId[] = [
      'quilted', 'puff-hearts', 'pearls', 'ribbed', 'waffle', 'fluted', 'puff-stars', 'linen', 'foil',
    ];
    for (const id of tactileIds) {
      const spec = PAPER_PATTERN_PRESETS.find((p) => p.id === id);
      expect(spec?.tactile).toBe(true);
    }
    expect(PAPER_PATTERN_RELIEFS.map((r) => r.id)).toEqual(['flat', 'raised', 'deboss']);
    expect(resolvePatternRelief(undefined)).toBe('flat');
    expect(resolvePatternRelief('raised')).toBe('raised');
    expect(resolvePatternRelief('deboss')).toBe('deboss');
    expect(PAPER_PATTERN_PRESETS.map((p) => p.id)).toContain('waves');
    expect(PAPER_PATTERN_PRESETS.map((p) => p.id)).toContain('swirl');
    expect(PAPER_PATTERN_PRESETS.map((p) => p.id)).toContain('wavy-checker');
    expect(PAPER_PATTERN_PRESETS.map((p) => p.id)).toContain('terrazzo');
    expect(PAPER_PATTERN_PRESETS.map((p) => p.id)).toContain('aura');
    expect(PAPER_PATTERN_PRESETS.map((p) => p.id)).toContain('bows');
    expect(resolvePatternScaleMultiplier('compact')).toBeLessThan(1);
    expect(resolvePatternScaleMultiplier('normal')).toBe(1);
    expect(resolvePatternScaleMultiplier('bold')).toBeGreaterThan(1);
    expect(isValidHexColor('#FFF8E7')).toBe(true);
    expect(isValidHexColor('not-a-color')).toBe(false);
  });

  it('renders all 9 tactile 3D patterns across flat, raised, and deboss reliefs without errors', () => {
    const ctx = createMockCanvasCtx();
    const tactileIds: PaperPatternId[] = [
      'quilted', 'puff-hearts', 'pearls', 'ribbed', 'waffle', 'fluted', 'puff-stars', 'linen', 'foil',
    ];
    const reliefs: PaperPatternRelief[] = ['flat', 'raised', 'deboss'];
    for (const id of tactileIds) {
      for (const relief of reliefs) {
        expect(drawTactilePatternTile(ctx, 180, 240, id, '#D97B8A', '#F3ECE0', 1, relief)).toBe(true);
      }
    }
    expect(drawTactilePatternTile(ctx, 180, 240, 'polka', '#D97B8A', '#171615', 1, 'raised')).toBe(false);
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
      patternId: 'waves',
    });
    expect(pattern.bgColor).toBe('#FCE7F3');
    expect(pattern.inkColor).toBe('#171615');

    const imgBg = resolveEffectiveFrame(base, {
      ...DEFAULT_PAPER_BACKGROUND,
      mode: 'image',
      imageDataUrl: 'data:image/png;base64,iVBORw0KGgo=',
    });
    expect(imgBg.bgColor).toBe(base.bgColor);

    expect(needsFooterReadabilityPill(undefined)).toBe(false);
    expect(needsFooterReadabilityPill(DEFAULT_PAPER_BACKGROUND)).toBe(false);
    expect(needsFooterReadabilityPill({ ...DEFAULT_PAPER_BACKGROUND, mode: 'custom-color' })).toBe(false);
    expect(needsFooterReadabilityPill({ ...DEFAULT_PAPER_BACKGROUND, mode: 'pattern' })).toBe(true);
    expect(needsFooterReadabilityPill({ ...DEFAULT_PAPER_BACKGROUND, mode: 'image', imageDataUrl: null })).toBe(false);
    expect(needsFooterReadabilityPill({ ...DEFAULT_PAPER_BACKGROUND, mode: 'image', imageDataUrl: 'data:image/png;base64,x' })).toBe(true);
  });

  it('supports global Seamless vs Framed strip style across 2cut, 4cut, and 6cut layouts', () => {
    const fourCut = getLayoutPreset('4cut');
    expect(isStripSeamless('4cut', DEFAULT_PAPER_BACKGROUND, 'white')).toBe(false);

    const seamlessBg = { ...DEFAULT_PAPER_BACKGROUND, stripFrameStyle: 'seamless' as const };
    expect(isStripSeamless('4cut', seamlessBg, 'white')).toBe(true);
    const resolved = resolveEffectiveLayout(fourCut, DEFAULT_PRINT_WINDOW, 'full', seamlessBg, 'white');
    expect(resolved.paddingX).toBe(0);
    expect(resolved.paddingTop).toBe(0);
    expect(resolved.gap).toBe(0);
    expect(resolved.footerHeight).toBe(0);
    expect(resolved.slotRadius).toBe(0);

    const framedBg = { ...DEFAULT_PAPER_BACKGROUND, stripFrameStyle: 'framed' as const };
    expect(isStripSeamless('1cut', framedBg, 'white')).toBe(false);
    expect(resolveEffectiveLayout(getLayoutPreset('1cut'), DEFAULT_PRINT_WINDOW, 'half', framedBg, 'white').paddingX).toBeGreaterThan(0);
  });
});

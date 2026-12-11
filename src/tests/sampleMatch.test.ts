import { describe, expect, it } from 'vitest';
import { FEATURE_FLAGS } from '../config/featureFlags';
import { DEFAULT_CAPTION } from '../config/presets';
import {
  BUILTIN_SAMPLE_ASSETS,
  DEFAULT_SAMPLE_MATCH_CONFIG,
  MAX_SAMPLE_ASPECT,
  MIN_SAMPLE_ASPECT,
  SAMPLE_PANEL_ASPECT,
  buildSampleMatchPanels,
  clampSamplePanelAspect,
  computeLiveStackMaxWidthPx,
  extractSampleCategoryFromPath,
  filterSamplesByCategory,
  formatSampleLabelFromPath,
  getUserSlotCountForSampleMatch,
  resolveLiveSampleLayout,
  resolveSampleForPair,
  selectSampleCaptureTargets,
} from '../config/sampleLibrary';
import { computeSampleMatchGeometry } from '../engine/sampleMatchRenderer';

describe('sampleMatch', () => {
  it('auto-loads all 12 built-in samples across Solo, Duo, and Group categories', () => {
    expect(extractSampleCategoryFromPath('../assets/samples/solo/monkey-idea-point.jpg')).toBe('solo');
    expect(extractSampleCategoryFromPath('../assets/samples/duo/monkey-wink-shock.jpg')).toBe('duo');
    expect(extractSampleCategoryFromPath('../assets/samples/group/monkey-squad-huddle.jpg')).toBe('group');
    expect(extractSampleCategoryFromPath('../assets/samples/root-fallback.jpg')).toBe('duo');

    expect(formatSampleLabelFromPath('../assets/samples/duo/cat-gasp-think.jpg')).toBe('Cat Gasp Think');
    expect(BUILTIN_SAMPLE_ASSETS.length).toBeGreaterThanOrEqual(24);
    expect(filterSamplesByCategory(BUILTIN_SAMPLE_ASSETS, 'solo').length).toBeGreaterThanOrEqual(3);
    expect(filterSamplesByCategory(BUILTIN_SAMPLE_ASSETS, 'duo').length).toBeGreaterThanOrEqual(17);
    expect(filterSamplesByCategory(BUILTIN_SAMPLE_ASSETS, 'group').length).toBeGreaterThanOrEqual(4);

    const names = new Set(BUILTIN_SAMPLE_ASSETS.map((s) => s.filename));
    expect(names.has('monkey-spiky-hair.jpg')).toBe(true);
    expect(names.has('cat-gasp-think.jpg')).toBe(true);
    expect(names.has('marmot-nudge-stare.jpg')).toBe(true);
    expect(names.has('monkey-squad-huddle.jpg')).toBe(true);
    expect(names.has('kitten-derp-peace.jpg')).toBe(true);
    expect(names.has('dog-clingy-hug.jpg')).toBe(true);
    expect(names.has('cat-earphone-share.jpg')).toBe(true);
    expect(names.has('hamster-peace-trio.jpg')).toBe(true);
  });

  it('builds consistent Top/Bottom paired rows for 1, 2, and 3 pairs', () => {
    expect(buildSampleMatchPanels(1, 'top').map((p) => `${p.role}:${p.userShotIndex}`)).toEqual(['sample:-1', 'user:0']);
    expect(buildSampleMatchPanels(1, 'bottom').map((p) => `${p.role}:${p.userShotIndex}`)).toEqual(['user:0', 'sample:-1']);

    expect(buildSampleMatchPanels(2, 'top').map((p) => `${p.role}:${p.pairIndex}:${p.userShotIndex}`)).toEqual([
      'sample:0:-1',
      'user:0:0',
      'sample:1:-1',
      'user:1:1',
    ]);
    expect(buildSampleMatchPanels(2, 'bottom').map((p) => `${p.role}:${p.pairIndex}:${p.userShotIndex}`)).toEqual([
      'user:0:0',
      'sample:0:-1',
      'user:1:1',
      'sample:1:-1',
    ]);

    expect(buildSampleMatchPanels(3, 'top')).toHaveLength(6);
    expect(getUserSlotCountForSampleMatch(3)).toBe(3);
  });

  it('resolves distinct samples per pair independently', () => {
    const first = resolveSampleForPair(0, DEFAULT_SAMPLE_MATCH_CONFIG, BUILTIN_SAMPLE_ASSETS);
    const second = resolveSampleForPair(1, DEFAULT_SAMPLE_MATCH_CONFIG, BUILTIN_SAMPLE_ASSETS);
    expect(first?.id).toBeTruthy();
    expect(second?.id).toBeTruthy();
    expect(second?.id).not.toBe(first?.id);
  });

  it('computes edge-to-edge seamless vs grouped framed geometry for 2 pairs', () => {
    const seamless = computeSampleMatchGeometry({
      ...DEFAULT_SAMPLE_MATCH_CONFIG,
      frameStyle: 'seamless',
      pairCount: 2,
    });
    expect(seamless.paddingX).toBe(0);
    expect(seamless.footerHeight).toBe(0);
    expect(seamless.panels).toHaveLength(4);
    expect(seamless.height).toBe(seamless.panels[0]!.height * 4);

    const framed = computeSampleMatchGeometry({
      ...DEFAULT_SAMPLE_MATCH_CONFIG,
      frameStyle: 'framed',
      pairCount: 2,
    });
    expect(framed.paddingX).toBeGreaterThan(0);
    expect(framed.footerHeight).toBeGreaterThan(0);
    const intraGap = framed.panels[1]!.y - (framed.panels[0]!.y + framed.panels[0]!.height);
    const interPairGap = framed.panels[2]!.y - (framed.panels[1]!.y + framed.panels[1]!.height);
    expect(intraGap).toBeGreaterThan(0);
    expect(interPairGap).toBeGreaterThan(intraGap);
  });

  it('clamps sample aspect ratios and sizes portrait vs wide pairs dynamically', () => {
    expect(clampSamplePanelAspect(undefined)).toBe(SAMPLE_PANEL_ASPECT);
    expect(clampSamplePanelAspect(0.3)).toBe(MIN_SAMPLE_ASPECT);
    expect(clampSamplePanelAspect(3.5)).toBe(MAX_SAMPLE_ASPECT);
    expect(clampSamplePanelAspect(0.75)).toBe(0.75);

    const geom = computeSampleMatchGeometry(
      { ...DEFAULT_SAMPLE_MATCH_CONFIG, frameStyle: 'seamless', pairCount: 2 },
      1,
      [0.7, 1.8],
    );
    expect(geom.panels[0]!.height).toBeGreaterThan(geom.panels[0]!.width);
    expect(geom.panels[1]!.height).toBe(geom.panels[0]!.height);
    expect(geom.panels[2]!.height).toBeLessThan(geom.panels[2]!.width);
    expect(geom.panels[3]!.height).toBe(geom.panels[2]!.height);
  });

  it('chooses zero-scroll side-by-side layout for portrait/square samples and compact stack widths for wides', () => {
    expect(resolveLiveSampleLayout(0.66, 'auto')).toBe('side');
    expect(resolveLiveSampleLayout(0.84, 'auto')).toBe('side');
    expect(resolveLiveSampleLayout(1.0, 'auto')).toBe('side');
    expect(resolveLiveSampleLayout(1.66, 'auto')).toBe('stack');
    expect(resolveLiveSampleLayout(1.98, 'auto')).toBe('stack');
    expect(resolveLiveSampleLayout(1.8, 'side')).toBe('side');
    expect(resolveLiveSampleLayout(0.7, 'stack')).toBe('stack');

    const portraitW = computeLiveStackMaxWidthPx(0.7, false);
    const wideW = computeLiveStackMaxWidthPx(1.8, false);
    expect(portraitW).toBeGreaterThanOrEqual(150);
    expect(portraitW).toBeLessThan(wideW);
    expect(wideW).toBeLessThanOrEqual(380);
  });

  it('defaults to focused Sample Match mode with Solo Frame and Split L | R hidden via feature flag', () => {
    expect(FEATURE_FLAGS.showClassicStripModes).toBe(false);
    expect(DEFAULT_CAPTION).toBe('BOOTHERA');
  });

  it('selects targeted, empty-first, or full-reset sample capture targets accurately', () => {
    const dummyShot = { id: 'x', dataUrl: 'data:image/png;base64,x', source: 'camera' as const, capturedAt: 1 };

    expect(selectSampleCaptureTargets([null, dummyShot, null], 1, 3)).toEqual({
      targets: [1],
      resetBeforeCapture: false,
    });
    expect(selectSampleCaptureTargets([dummyShot, null, null], null, 3)).toEqual({
      targets: [1, 2],
      resetBeforeCapture: false,
    });
    expect(selectSampleCaptureTargets([null, null], null, 2)).toEqual({
      targets: [0, 1],
      resetBeforeCapture: false,
    });
    expect(selectSampleCaptureTargets([dummyShot, dummyShot], null, 2)).toEqual({
      targets: [0, 1],
      resetBeforeCapture: true,
    });
  });
});

import { describe, expect, it } from 'vitest';
import { FEATURE_FLAGS } from '../config/featureFlags';
import { DEFAULT_CAPTION, TIMER_OPTIONS } from '../config/presets';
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
  filterAndSearchSamples,
  filterSamplesByCategory,
  formatSampleLabelFromPath,
  getUserSlotCountForSampleMatch,
  pickRandomSampleId,
  resolveLiveSampleLayout,
  resolveSampleForPair,
  selectSampleCaptureTargets,
} from '../config/sampleLibrary';
import { computeSampleMatchGeometry } from '../engine/sampleMatchRenderer';

describe('sampleMatch', () => {
  it('auto-loads all built-in samples across Solo, Duo, Trio, and Group categories', () => {
    expect(extractSampleCategoryFromPath('../assets/samples/solo/monkey-idea-point.jpg')).toBe('solo');
    expect(extractSampleCategoryFromPath('../assets/samples/duo/monkey-wink-shock.jpg')).toBe('duo');
    expect(extractSampleCategoryFromPath('../assets/samples/trio/shiba-selfie-trio.jpg')).toBe('trio');
    expect(extractSampleCategoryFromPath('../assets/samples/group/monkey-squad-huddle.jpg')).toBe('group');
    expect(extractSampleCategoryFromPath('../assets/samples/root-fallback.jpg')).toBe('duo');

    expect(formatSampleLabelFromPath('../assets/samples/duo/cat-gasp-think.jpg')).toBe('Cat Gasp Think');
    expect(BUILTIN_SAMPLE_ASSETS.length).toBeGreaterThanOrEqual(89);
    expect(filterSamplesByCategory(BUILTIN_SAMPLE_ASSETS, 'solo').length).toBeGreaterThanOrEqual(37);
    expect(filterSamplesByCategory(BUILTIN_SAMPLE_ASSETS, 'duo').length).toBeGreaterThanOrEqual(33);
    expect(filterSamplesByCategory(BUILTIN_SAMPLE_ASSETS, 'trio').length).toBeGreaterThanOrEqual(12);
    expect(filterSamplesByCategory(BUILTIN_SAMPLE_ASSETS, 'group').length).toBeGreaterThanOrEqual(7);

    const names = new Set(BUILTIN_SAMPLE_ASSETS.map((s) => s.filename));
    expect(names.has('monkey-spiky-hair.jpg')).toBe(true);
    expect(names.has('cat-gasp-think.jpg')).toBe(true);
    expect(names.has('marmot-nudge-stare.jpg')).toBe(true);
    expect(names.has('monkey-squad-huddle.jpg')).toBe(true);
    expect(names.has('kitten-derp-peace.jpg')).toBe(true);
    expect(names.has('dog-clingy-hug.jpg')).toBe(true);
    expect(names.has('cat-earphone-share.jpg')).toBe(true);
    expect(names.has('hamster-peace-trio.jpg')).toBe(true);
    expect(names.has('kitten-white-peace-blep.jpg')).toBe(true);
    expect(names.has('monkey-earphone-shaka.jpg')).toBe(true);
    expect(names.has('husky-cat-grumpy-glare.jpg')).toBe(true);
    expect(names.has('samoyed-cat-blep-hug.jpg')).toBe(true);
    expect(names.has('shiba-selfie-trio.jpg')).toBe(true);
    expect(names.has('cat-sunglasses-trio.jpg')).toBe(true);
    expect(names.has('cat-scarf-trio.jpg')).toBe(true);
    expect(names.has('bears-heart-trio.jpg')).toBe(true);
    expect(names.has('monkey-pink-bow-blep.jpg')).toBe(true);
    expect(names.has('chihuahua-croc-hat.jpg')).toBe(true);
    expect(names.has('cat-lion-bunny-duo.jpg')).toBe(true);
    expect(names.has('kitten-kiss-marks-duo.jpg')).toBe(true);
    expect(names.has('kitten-paw-heart.jpg')).toBe(true);
    expect(names.has('kitten-red-rose.jpg')).toBe(true);
    expect(names.has('cat-pink-helmet-shades.jpg')).toBe(true);
    expect(names.has('cat-cheek-kiss-duo.jpg')).toBe(true);
    expect(names.has('kitten-glasses-duo.jpg')).toBe(true);
    expect(names.has('cat-squad-sunglasses-group.jpg')).toBe(true);
    expect(names.has('shiba-squad-stack-group.jpg')).toBe(true);
    expect(names.has('kitten-blep-wink-group.jpg')).toBe(true);
    expect(names.has('puppy-huddle-smile-group.jpg')).toBe(true);
    expect(names.has('monkey-goofy-selfie-group.jpg')).toBe(true);
    expect(names.has('hamster-squad-row-group.jpg')).toBe(true);
    expect(names.has('cat-pixel-shades-cap.jpg')).toBe(true);
    expect(names.has('cat-cool-hoodie-thumbsup.jpg')).toBe(true);
    expect(names.has('kitten-black-hoodie-blep.jpg')).toBe(true);
    expect(names.has('duckling-red-cap-tilt.jpg')).toBe(true);
    expect(names.has('hamster-shock-gasp.jpg')).toBe(true);
    expect(names.has('kitten-smug-smirk.jpg')).toBe(true);
    expect(names.has('kitten-pink-lips-pout.jpg')).toBe(true);
    expect(names.has('cat-white-startled-gasp.jpg')).toBe(true);
    expect(names.has('cat-white-pout-stare.jpg')).toBe(true);
    expect(names.has('cat-sly-smirk.jpg')).toBe(true);
    expect(names.has('cat-flower-head-smile.jpg')).toBe(true);
    expect(names.has('cat-orange-deadpan-stare.jpg')).toBe(true);
    expect(names.has('cat-white-angry-glare.jpg')).toBe(true);
    expect(names.has('cat-orange-sweater-smile.jpg')).toBe(true);
    expect(names.has('cat-white-anger-vein.jpg')).toBe(true);
  });

  it('filters poses by category + search query and picks distinct random poses', () => {
    const hoodieSolo = filterAndSearchSamples(BUILTIN_SAMPLE_ASSETS, 'solo', 'HOODIE');
    expect(hoodieSolo.some((s) => s.filename === 'cat-cool-hoodie-thumbsup.jpg')).toBe(true);
    expect(hoodieSolo.every((s) => s.category === 'solo')).toBe(true);
    expect(filterAndSearchSamples(BUILTIN_SAMPLE_ASSETS, 'all', '   ').length).toBe(BUILTIN_SAMPLE_ASSETS.length);

    expect(pickRandomSampleId([], 'x')).toBeNull();
    expect(pickRandomSampleId([BUILTIN_SAMPLE_ASSETS[0]!], BUILTIN_SAMPLE_ASSETS[0]!.id)).toBe(BUILTIN_SAMPLE_ASSETS[0]!.id);
    const two = BUILTIN_SAMPLE_ASSETS.slice(0, 2);
    expect(pickRandomSampleId(two, two[0]!.id, () => 0)).toBe(two[1]!.id);
  });

  it('builds consistent Top/Bottom paired rows for 1, 2, and 3 pairs', () => {
    expect(buildSampleMatchPanels(1, 'top').map((p) => `${p.role}:${p.userShotIndex}`)).toEqual(['sample:-1', 'user:0']);
    expect(buildSampleMatchPanels(1, 'top').map((p) => p.label)).toEqual(['POSE', 'YOU']);
    expect(buildSampleMatchPanels(1, 'bottom').map((p) => `${p.role}:${p.userShotIndex}`)).toEqual(['user:0', 'sample:-1']);

    const twoPairPanels = buildSampleMatchPanels(2, 'top');
    expect(twoPairPanels.map((p) => `${p.role}:${p.pairIndex}:${p.userShotIndex}`)).toEqual([
      'sample:0:-1',
      'user:0:0',
      'sample:1:-1',
      'user:1:1',
    ]);
    expect(twoPairPanels.map((p) => p.label)).toEqual(['POSE 01', 'YOU 01', 'POSE 02', 'YOU 02']);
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

  it('enables Free Strip and Split L | R classic modes alongside Pose Match via feature flag', () => {
    expect(FEATURE_FLAGS.showClassicStripModes).toBe(true);
    expect(DEFAULT_CAPTION).toBe('BOOTHERA');
    expect(TIMER_OPTIONS).toEqual([0, 3, 5, 10]);
    expect(DEFAULT_SAMPLE_MATCH_CONFIG.captureMode).toBe('auto');
  });

  it('selects targeted, empty-first, 1-by-1, or full-reset sample capture targets accurately', () => {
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

    expect(selectSampleCaptureTargets([null, null, null], null, 3, 'single')).toEqual({
      targets: [0],
      resetBeforeCapture: false,
    });
    expect(selectSampleCaptureTargets([dummyShot, null, null], null, 3, 'single')).toEqual({
      targets: [1],
      resetBeforeCapture: false,
    });
    expect(selectSampleCaptureTargets([dummyShot, dummyShot], null, 2, 'single')).toEqual({
      targets: [0],
      resetBeforeCapture: true,
    });
    expect(selectSampleCaptureTargets([dummyShot, null, null], 0, 3, 'single')).toEqual({
      targets: [0],
      resetBeforeCapture: false,
    });
    expect(selectSampleCaptureTargets([dummyShot, dummyShot, dummyShot], 1, 3, 'auto')).toEqual({
      targets: [1],
      resetBeforeCapture: false,
    });
    expect(selectSampleCaptureTargets([dummyShot, dummyShot, dummyShot], 2, 3, 'single')).toEqual({
      targets: [2],
      resetBeforeCapture: false,
    });
  });

  it('computes Side-by-Side (2x1, 2x2, 2x3) seamless and framed geometries cleanly', () => {
    const seamless1 = computeSampleMatchGeometry({
      ...DEFAULT_SAMPLE_MATCH_CONFIG,
      outputLayout: 'side',
      frameStyle: 'seamless',
      pairCount: 1,
    });
    expect(seamless1.width).toBe(960);
    expect(seamless1.paddingX).toBe(0);
    expect(seamless1.footerHeight).toBe(0);
    expect(seamless1.panels).toHaveLength(2);
    const [p0, p1] = seamless1.panels;
    expect(p0!.role).toBe('sample');
    expect(p1!.role).toBe('user');
    expect(p0!.y).toBe(p1!.y);
    expect(p0!.height).toBe(p1!.height);
    expect(p0!.x + p0!.width).toBe(p1!.x);
    expect(p0!.width + p1!.width).toBe(960);

    const framed2 = computeSampleMatchGeometry({
      ...DEFAULT_SAMPLE_MATCH_CONFIG,
      outputLayout: 'side',
      frameStyle: 'framed',
      samplePosition: 'bottom',
      pairCount: 2,
    });
    expect(framed2.panels).toHaveLength(4);
    expect(framed2.footerHeight).toBeGreaterThan(0);
    const [r0L, r0R, r1L] = framed2.panels;
    expect(r0L!.role).toBe('user');
    expect(r0R!.role).toBe('sample');
    expect(r0R!.x - (r0L!.x + r0L!.width)).toBeGreaterThan(0);
    expect(r1L!.y - (r0L!.y + r0L!.height)).toBeGreaterThan(0);

    const seamless3 = computeSampleMatchGeometry({
      ...DEFAULT_SAMPLE_MATCH_CONFIG,
      outputLayout: 'side',
      frameStyle: 'seamless',
      pairCount: 3,
    });
    expect(seamless3.panels).toHaveLength(6);
    expect(seamless3.panels[4]!.y).toBe(seamless3.panels[5]!.y);
  });
});

import { describe, expect, it } from 'vitest';
import { FEATURE_FLAGS } from '../config/featureFlags';
import { DEFAULT_CAPTION, TIMER_OPTIONS } from '../config/presets';
import {
  BUILTIN_SAMPLE_ASSETS,
  DEFAULT_SAMPLE_MATCH_CONFIG,
  MAX_SAMPLE_ASPECT,
  MIN_SAMPLE_ASPECT,
  SAMPLE_PANEL_ASPECT,
  SAMPLE_PANEL_RATIO_OPTIONS,
  buildSampleMatchPanels,
  clampSamplePanelAspect,
  computeLiveStackMaxWidthPx,
  computeLiveStageMaxWidthCss,
  extractSampleCategoryFromPath,
  filterAndSearchSamples,
  filterSamplesByCategory,
  formatSampleLabelFromPath,
  getUserSlotCountForSampleMatch,
  pickRandomSampleId,
  resolveFixedSamplePanelAspect,
  resolveLiveSampleLayout,
  resolvePairPanelAspect,
  resolveSampleForPair,
  selectSampleCaptureTargets,
} from '../config/sampleLibrary';
import {
  SAMPLE_POSE_PACKS,
  applyPosePackToPairIds,
  resolveSamplePosePackIds,
  shuffleAllPairSampleIds,
} from '../config/samplePosePacks';
import { computeSampleMatchGeometry } from '../engine/sampleMatchRenderer';
import { removeCustomSampleFromPairs } from '../hooks/useSampleAssets';

describe('sampleMatch', () => {
  it('auto-loads all built-in samples across Solo, Duo, Trio, and Group categories', () => {
    expect(extractSampleCategoryFromPath('../assets/samples/solo/monkey-idea-point.jpg')).toBe('solo');
    expect(extractSampleCategoryFromPath('../assets/samples/duo/monkey-wink-shock.jpg')).toBe('duo');
    expect(extractSampleCategoryFromPath('../assets/samples/trio/shiba-selfie-trio.jpg')).toBe('trio');
    expect(extractSampleCategoryFromPath('../assets/samples/group/monkey-squad-huddle.jpg')).toBe('group');
    expect(extractSampleCategoryFromPath('../assets/samples/root-fallback.jpg')).toBe('duo');

    expect(formatSampleLabelFromPath('../assets/samples/duo/cat-gasp-think.jpg')).toBe('Cat Gasp Think');
    expect(BUILTIN_SAMPLE_ASSETS.length).toBeGreaterThanOrEqual(170);
    expect(filterSamplesByCategory(BUILTIN_SAMPLE_ASSETS, 'solo').length).toBeGreaterThanOrEqual(96);
    expect(filterSamplesByCategory(BUILTIN_SAMPLE_ASSETS, 'duo').length).toBeGreaterThanOrEqual(51);
    expect(filterSamplesByCategory(BUILTIN_SAMPLE_ASSETS, 'trio').length).toBeGreaterThanOrEqual(16);
    expect(filterSamplesByCategory(BUILTIN_SAMPLE_ASSETS, 'group').length).toBeGreaterThanOrEqual(7);

    const names = new Set(BUILTIN_SAMPLE_ASSETS.map((s) => s.filename));
    const requiredNames = [
      'monkey-spiky-hair.jpg', 'cat-gasp-think.jpg', 'marmot-nudge-stare.jpg', 'monkey-squad-huddle.jpg',
      'kitten-derp-peace.jpg', 'dog-clingy-hug.jpg', 'cat-earphone-share.jpg', 'hamster-peace-trio.jpg',
      'kitten-white-peace-blep.jpg', 'monkey-earphone-shaka.jpg', 'husky-cat-grumpy-glare.jpg', 'samoyed-cat-blep-hug.jpg',
      'shiba-selfie-trio.jpg', 'cat-sunglasses-trio.jpg', 'cat-scarf-trio.jpg', 'bears-heart-trio.jpg',
      'monkey-pink-bow-blep.jpg', 'chihuahua-croc-hat.jpg', 'cat-lion-bunny-duo.jpg', 'kitten-kiss-marks-duo.jpg',
      'kitten-paw-heart.jpg', 'kitten-red-rose.jpg', 'cat-pink-helmet-shades.jpg', 'cat-cheek-kiss-duo.jpg',
      'kitten-glasses-duo.jpg', 'cat-squad-sunglasses-group.jpg', 'shiba-squad-stack-group.jpg', 'kitten-blep-wink-group.jpg',
      'puppy-huddle-smile-group.jpg', 'monkey-goofy-selfie-group.jpg', 'hamster-squad-row-group.jpg',
      'cat-pixel-shades-cap.jpg', 'cat-cool-hoodie-thumbsup.jpg', 'kitten-black-hoodie-blep.jpg', 'duckling-red-cap-tilt.jpg',
      'hamster-shock-gasp.jpg', 'kitten-smug-smirk.jpg', 'kitten-pink-lips-pout.jpg', 'cat-white-startled-gasp.jpg',
      'cat-white-pout-stare.jpg', 'cat-sly-smirk.jpg', 'cat-flower-head-smile.jpg', 'cat-orange-deadpan-stare.jpg',
      'cat-white-angry-glare.jpg', 'cat-orange-sweater-smile.jpg', 'cat-white-anger-vein.jpg',
      'cat-round-glasses-point.jpg', 'cat-white-tilt-blep.jpg', 'cat-cream-big-yawn.jpg', 'cat-flash-squint-blep.jpg',
      'kitten-scheming-smirk.jpg', 'cat-white-chaotic-scream.jpg', 'mouse-black-hoodie-smile.jpg', 'cat-orange-grey-hoodie.jpg',
      'monkey-toothbrush-bedhead.jpg', 'monkey-gym-mirror-selfie.jpg', 'monkey-grey-hoodie-chill.jpg',
      'monkey-suit-tie-peace.jpg', 'monkey-sleepy-selfie.jpg', 'monkey-sideeye-pink-shirt.jpg',
      'cat-head-lean-duo.jpg', 'cat-dramatic-confront-duo.jpg', 'cat-wall-pin-duo.jpg', 'cat-paw-shake-duo.jpg',
      'cat-head-pat-duo.jpg', 'cat-deadpan-kiss-duo.jpg', 'cat-tuxedo-hug-kiss-duo.jpg', 'cat-golden-stack-duo.jpg',
      'cat-plush-hoodie-duo.jpg', 'kitten-blep-wink-duo.jpg', 'kitten-chin-rest-duo.jpg', 'cat-whisper-gossip-duo.jpg',
      'monkey-rock-mirror-selfie.jpg', 'monkey-spa-mask-headband.jpg', 'monkey-bowlcut-stare.jpg', 'kitten-chin-paws-tilt.jpg',
      'cat-squint-happy-blep.jpg', 'cat-golden-bigeyes-blep.jpg', 'cat-closeup-nose-blep.jpg', 'monkey-pot-bonk-duo.jpg',
      'monkey-cozy-nap-duo.jpg', 'monkey-chihuahua-plush-trio.jpg', 'cat-paws-up-bed-trio.jpg', 'kitten-spoon-cuddle-trio.jpg',
      'cat-blue-portrait-blep.jpg', 'cat-polite-smile.jpg', 'cat-cafe-chin-rest.jpg', 'kitten-cheeky-grin.jpg',
      'cat-white-hijab-sit.jpg', 'cat-sheikh-shades.jpg', 'cat-mukena-trio.jpg', 'cat-sheikh-niqab-duo.jpg',
      'cat-black-niqab-stare.jpg', 'cat-orange-niqab-peek.jpg', 'kitten-pink-hijab-bow.jpg', 'cat-keffiyeh-profile.jpg',
      'kitten-glasses-plaid-scarf.jpg', 'kitten-black-hoodie-cool.jpg', 'cat-bandana-shades-lick.jpg',
      'cat-pink-hoodie-glasses.jpg', 'kitten-navy-cap-wink-blep.jpg', 'cat-pink-bonnet-lipgloss.jpg', 'monkey-pink-bow-mask-pout.jpg',
      'monkey-clips-matcha-blep.jpg', 'monkey-sheet-mask-peace.jpg', 'chihuahua-cap-smug-smile.jpg', 'duckling-purple-stare.jpg',
      'monkey-shower-deadpan.jpg', 'monkey-pillow-chill.jpg', 'monkey-closed-smile-selfie.jpg', 'monkey-bed-phone-scroll.jpg',
      'monkey-bed-sad-sit.jpg', 'cat-cheek-cuddle-duo.jpg', 'cat-hoodie-heart-smile-duo.jpg',
      'cat-sleepy-snuggle-duo.jpg', 'cat-bucket-hat-shades.jpg', 'cat-blue-hoodie-squint.jpg', 'cat-black-bag-mask.jpg',
      'cat-ghost-sheet-blep.jpg', 'cat-black-earphone-vibe.jpg', 'cat-strawberry-head-stare.jpg', 'cat-frog-hat-squint.jpg',
      'cat-oval-shades-selfie.jpg', 'cat-frog-hoodie-squint.jpg', 'cat-durag-diamond-chain.jpg', 'cat-paper-bag-mask.jpg',
      'dog-ski-mask-blep-duo.jpg', 'cat-bee-hat-smug.jpg',
    ];
    for (const filename of requiredNames) {
      expect(names.has(filename)).toBe(true);
    }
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
    expect(twoPairPanels.map((p) => `${p.role}:${p.pairIndex}:${p.userShotIndex}`)).toEqual(['sample:0:-1', 'user:0:0', 'sample:1:-1', 'user:1:1']);
    expect(twoPairPanels.map((p) => p.label)).toEqual(['POSE 01', 'YOU 01', 'POSE 02', 'YOU 02']);
    expect(buildSampleMatchPanels(2, 'bottom').map((p) => `${p.role}:${p.pairIndex}:${p.userShotIndex}`)).toEqual(['user:0:0', 'sample:0:-1', 'user:1:1', 'sample:1:-1']);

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
    const seamless = computeSampleMatchGeometry({ ...DEFAULT_SAMPLE_MATCH_CONFIG, frameStyle: 'seamless', pairCount: 2 });
    expect(seamless.paddingX).toBe(0);
    expect(seamless.footerHeight).toBe(0);
    expect(seamless.panels).toHaveLength(4);
    expect(seamless.height).toBe(seamless.panels[0]!.height * 4);

    const framed = computeSampleMatchGeometry({ ...DEFAULT_SAMPLE_MATCH_CONFIG, frameStyle: 'framed', pairCount: 2 });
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
    expect(portraitW).toBeGreaterThanOrEqual(256);
    expect(portraitW).toBeLessThan(wideW);
    expect(wideW).toBeLessThanOrEqual(520);

    const sideCss = computeLiveStageMaxWidthCss('side', 1.0, false);
    expect(sideCss).toContain('min(100%, var(--hb-live-side-max, 640px),');
    expect(sideCss).toContain('100dvh - 350px');
    expect(sideCss).toContain('* 2.0000');

    const sideMultiFramedCss = computeLiveStageMaxWidthCss('side', 1.0, true, true);
    expect(sideMultiFramedCss).toContain('100dvh - 436px');

    const stackCss = computeLiveStageMaxWidthCss('stack', 1.5, false);
    expect(stackCss).toContain('min(100%, 520px, max(256px,');
    expect(stackCss).toContain('100dvh - 360px');
    expect(stackCss).toContain('* 1.5000');

    const clampedStackCss = computeLiveStageMaxWidthCss('stack', 5.0, true, true);
    expect(clampedStackCss).toContain('100dvh - 462px');
    expect(clampedStackCss).toContain(`* ${MAX_SAMPLE_ASPECT.toFixed(4)}`);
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

  it('resolves all 9 curated Pose Packs cleanly and shuffles distinct pairs', () => {
    expect(SAMPLE_POSE_PACKS).toHaveLength(9);
    for (const pack of SAMPLE_POSE_PACKS) {
      const ids = resolveSamplePosePackIds(pack, BUILTIN_SAMPLE_ASSETS);
      expect(ids).toHaveLength(3);
      expect(new Set(ids).size).toBe(3);
    }

    const catsPack = SAMPLE_POSE_PACKS.find((p) => p.id === 'chaotic-cats')!;
    const firstApply = applyPosePackToPairIds(catsPack, BUILTIN_SAMPLE_ASSETS, ['', '', ''], 1);
    const secondApply = applyPosePackToPairIds(catsPack, BUILTIN_SAMPLE_ASSETS, firstApply, 1);
    expect(secondApply[0]).not.toBe(firstApply[0]);

    const threePairApply = applyPosePackToPairIds(catsPack, BUILTIN_SAMPLE_ASSETS, ['', '', ''], 3);
    expect(threePairApply).toHaveLength(3);
    expect(new Set(threePairApply).size).toBe(3);

    const shuffled = shuffleAllPairSampleIds(BUILTIN_SAMPLE_ASSETS, 3, threePairApply, () => 0.25);
    expect(shuffled).toHaveLength(3);
    expect(new Set(shuffled).size).toBe(3);
  });

  it('locks uniform panel aspect ratios across mixed-size multi-pair poses when panelRatio is fixed', () => {
    expect(SAMPLE_PANEL_RATIO_OPTIONS.map((o) => o.id)).toEqual(['auto', '4:3', '1:1', '3:4', '16:9']);
    expect(resolveFixedSamplePanelAspect(undefined)).toBeNull();
    expect(resolveFixedSamplePanelAspect('auto')).toBeNull();
    expect(resolveFixedSamplePanelAspect('4:3')).toBeCloseTo(4 / 3, 4);
    expect(resolveFixedSamplePanelAspect('1:1')).toBe(1);
    expect(resolveFixedSamplePanelAspect('3:4')).toBeCloseTo(0.75, 4);
    expect(resolveFixedSamplePanelAspect('16:9')).toBeCloseTo(16 / 9, 4);

    expect(resolvePairPanelAspect(0.65, 'auto')).toBeCloseTo(0.65, 4);
    expect(resolvePairPanelAspect(0.65, '1:1')).toBe(1);

    const mixedAspects = [0.56, 1.78, 1.0];
    const lockedStack = computeSampleMatchGeometry(
      { ...DEFAULT_SAMPLE_MATCH_CONFIG, pairCount: 3, outputLayout: 'stack', panelRatio: '1:1' },
      1,
      mixedAspects,
    );
    expect(lockedStack.panels).toHaveLength(6);
    expect(new Set(lockedStack.panels.map((p) => `${p.width}x${p.height}`)).size).toBe(1);

    const lockedSide = computeSampleMatchGeometry(
      { ...DEFAULT_SAMPLE_MATCH_CONFIG, pairCount: 3, outputLayout: 'side', panelRatio: '4:3' },
      1,
      mixedAspects,
    );
    expect(new Set(lockedSide.panels.map((p) => p.height)).size).toBe(1);
    expect(lockedSide.panels[0]!.width / lockedSide.panels[0]!.height).toBeCloseTo(4 / 3, 1);

    expect(
      removeCustomSampleFromPairs(['custom-1', 'builtin-duo-cat', 'custom-1'], 'custom-1', 'builtin-solo-default'),
    ).toEqual(['builtin-solo-default', 'builtin-duo-cat', 'builtin-solo-default']);
  });
});

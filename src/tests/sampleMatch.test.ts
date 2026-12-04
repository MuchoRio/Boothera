import { describe, expect, it } from 'vitest';
import {
  BUILTIN_SAMPLE_ASSETS,
  DEFAULT_SAMPLE_MATCH_CONFIG,
  buildSampleMatchPanels,
  extractSampleCategoryFromPath,
  filterSamplesByCategory,
  formatSampleLabelFromPath,
  getUserSlotCountForSampleMatch,
} from '../config/sampleLibrary';
import { computeSampleMatchGeometry } from '../engine/sampleMatchRenderer';

describe('sampleMatch', () => {
  it('auto-loads solo and duo monkey samples from categorized subfolders', () => {
    expect(extractSampleCategoryFromPath('../assets/samples/solo/monkey-idea-point.jpg')).toBe('solo');
    expect(extractSampleCategoryFromPath('../assets/samples/duo/monkey-wink-shock.jpg')).toBe('duo');
    expect(extractSampleCategoryFromPath('../assets/samples/group/squad-jump.jpg')).toBe('group');
    expect(extractSampleCategoryFromPath('../assets/samples/root-fallback.jpg')).toBe('duo');

    expect(formatSampleLabelFromPath('../assets/samples/solo/monkey-idea-point.jpg')).toBe('Monkey Idea Point');
    expect(BUILTIN_SAMPLE_ASSETS.length).toBeGreaterThanOrEqual(3);

    const soloMonkey = BUILTIN_SAMPLE_ASSETS.find((item) => item.filename === 'monkey-idea-point.jpg');
    expect(soloMonkey?.category).toBe('solo');
    expect(soloMonkey?.label).toBe('Monkey Idea Point');

    const duoMonkey = BUILTIN_SAMPLE_ASSETS.find((item) => item.filename === 'monkey-wink-shock.jpg');
    expect(duoMonkey?.category).toBe('duo');
    expect(duoMonkey?.label).toBe('Monkey Wink Shock');

    const groupMonkey = BUILTIN_SAMPLE_ASSETS.find((item) => item.filename === 'monkey-squad-huddle.jpg');
    expect(groupMonkey?.category).toBe('group');
    expect(groupMonkey?.label).toBe('Monkey Squad Huddle');

    expect(filterSamplesByCategory(BUILTIN_SAMPLE_ASSETS, 'solo').every((i) => i.category === 'solo')).toBe(true);
    expect(filterSamplesByCategory(BUILTIN_SAMPLE_ASSETS, 'duo').every((i) => i.category === 'duo')).toBe(true);
    expect(filterSamplesByCategory(BUILTIN_SAMPLE_ASSETS, 'group').length).toBeGreaterThanOrEqual(1);
    expect(filterSamplesByCategory(BUILTIN_SAMPLE_ASSETS, 'group').every((i) => i.category === 'group')).toBe(true);
    expect(DEFAULT_SAMPLE_MATCH_CONFIG.sampleId).toBe(BUILTIN_SAMPLE_ASSETS[0]?.id);
  });

  it('orders sample and user panels accurately for both top and bottom positions', () => {
    expect(buildSampleMatchPanels(2, 'top')).toEqual([
      { panelIndex: 0, role: 'sample', userShotIndex: -1, label: 'SAMPLE' },
      { panelIndex: 1, role: 'user', userShotIndex: 0, label: 'YOU' },
    ]);
    expect(buildSampleMatchPanels(2, 'bottom')).toEqual([
      { panelIndex: 0, role: 'user', userShotIndex: 0, label: 'YOU' },
      { panelIndex: 1, role: 'sample', userShotIndex: -1, label: 'SAMPLE' },
    ]);
  });

  it('supports multi-panel stacks (3 and 4 cuts) and swaps positions cleanly', () => {
    expect(getUserSlotCountForSampleMatch(3)).toBe(2);
    expect(getUserSlotCountForSampleMatch(4)).toBe(3);

    const top3 = buildSampleMatchPanels(3, 'bottom');
    expect(top3.map((p) => `${p.role}:${p.userShotIndex}`)).toEqual(['user:0', 'user:1', 'sample:-1']);

    const top4 = buildSampleMatchPanels(4, 'top');
    expect(top4.map((p) => `${p.role}:${p.userShotIndex}`)).toEqual(['sample:-1', 'user:0', 'user:1', 'user:2']);
  });

  it('computes edge-to-edge seamless vs padded framed geometry', () => {
    const seamless = computeSampleMatchGeometry({
      ...DEFAULT_SAMPLE_MATCH_CONFIG,
      frameStyle: 'seamless',
      panelCount: 2,
    });
    expect(seamless.paddingX).toBe(0);
    expect(seamless.footerHeight).toBe(0);
    expect(seamless.panelRadius).toBe(0);
    expect(seamless.panels[0]?.x).toBe(0);
    expect(seamless.panels[0]?.y).toBe(0);
    expect(seamless.panels[1]?.y).toBe(seamless.panels[0]!.height);
    expect(seamless.height).toBe(seamless.panels[0]!.height * 2);

    const framed = computeSampleMatchGeometry({
      ...DEFAULT_SAMPLE_MATCH_CONFIG,
      frameStyle: 'framed',
      panelCount: 2,
    });
    expect(framed.paddingX).toBeGreaterThan(0);
    expect(framed.footerHeight).toBeGreaterThan(0);
    expect(framed.panelRadius).toBeGreaterThan(0);
    expect(framed.panels[1]!.y).toBeGreaterThan(framed.panels[0]!.y + framed.panels[0]!.height);
  });
});

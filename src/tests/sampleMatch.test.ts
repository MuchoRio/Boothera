import { describe, expect, it } from 'vitest';
import {
  BUILTIN_SAMPLE_ASSETS,
  DEFAULT_SAMPLE_MATCH_CONFIG,
  buildSampleMatchPanels,
  formatSampleLabelFromPath,
  getUserSlotCountForSampleMatch,
} from '../config/sampleLibrary';
import { computeSampleMatchGeometry } from '../engine/sampleMatchRenderer';

describe('sampleMatch', () => {
  it('auto-loads monkey-wink-shock.jpg from src/assets/samples and formats labels cleanly', () => {
    expect(formatSampleLabelFromPath('../assets/samples/monkey-wink-shock.jpg')).toBe('Monkey Wink Shock');
    expect(BUILTIN_SAMPLE_ASSETS.length).toBeGreaterThanOrEqual(1);
    const monkey = BUILTIN_SAMPLE_ASSETS.find((item) => item.filename === 'monkey-wink-shock.jpg');
    expect(monkey).toBeDefined();
    expect(monkey?.label).toBe('Monkey Wink Shock');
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

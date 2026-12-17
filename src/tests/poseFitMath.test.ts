import { describe, expect, it } from 'vitest';
import { DEFAULT_SAMPLE_MATCH_CONFIG } from '../config/sampleLibrary';
import { computeContainDrawRect, hitTestSamplePanelAtPoint, isPoseFitContainActive } from '../engine/poseFitMath';
import { computeSampleMatchGeometry } from '../engine/sampleMatchRenderer';

describe('poseFitMath', () => {
  it('activates contain-with-blur only when poseFit is fit AND panelRatio is fixed', () => {
    expect(isPoseFitContainActive({})).toBe(false);
    expect(isPoseFitContainActive({ panelRatio: '1:1' })).toBe(false);
    expect(isPoseFitContainActive({ panelRatio: '1:1', poseFit: 'fill' })).toBe(false);
    expect(isPoseFitContainActive({ panelRatio: 'auto', poseFit: 'fit' })).toBe(false);
    expect(isPoseFitContainActive({ panelRatio: undefined, poseFit: 'fit' })).toBe(false);
    expect(isPoseFitContainActive({ panelRatio: '1:1', poseFit: 'fit' })).toBe(true);
    expect(isPoseFitContainActive({ panelRatio: '4:3', poseFit: 'fit' })).toBe(true);
    expect(isPoseFitContainActive({ panelRatio: '3:4', poseFit: 'fit' })).toBe(true);
    expect(isPoseFitContainActive({ panelRatio: '16:9', poseFit: 'fit' })).toBe(true);
  });

  it('computes centered uncropped contain rectangles across portrait, wide, exact, and zero dims', () => {
    const portraitInSquare = computeContainDrawRect(900, 1600, 20, 30, 400, 400);
    expect(portraitInSquare.height).toBe(400);
    expect(portraitInSquare.width).toBe(225);
    expect(portraitInSquare.x).toBe(107.5);
    expect(portraitInSquare.y).toBe(30);

    const wideInSquare = computeContainDrawRect(1600, 900, 0, 0, 400, 400);
    expect(wideInSquare.width).toBe(400);
    expect(wideInSquare.height).toBe(225);
    expect(wideInSquare.x).toBe(0);
    expect(wideInSquare.y).toBe(87.5);

    expect(computeContainDrawRect(800, 800, 10, 20, 400, 400)).toEqual({
      x: 10,
      y: 20,
      width: 400,
      height: 400,
    });

    expect(computeContainDrawRect(0, 0, 12, 24, 300, 300)).toEqual({
      x: 12,
      y: 24,
      width: 300,
      height: 300,
    });
  });

  it('hit-tests only sample (pose) panels across side/stack and left/right layouts', () => {
    const geomSideTop = computeSampleMatchGeometry({
      ...DEFAULT_SAMPLE_MATCH_CONFIG,
      outputLayout: 'side',
      frameStyle: 'framed',
      samplePosition: 'top',
      pairCount: 3,
      panelRatio: '1:1',
    });

    const pose02 = geomSideTop.panels.find((p) => p.role === 'sample' && p.pairIndex === 1)!;
    const you02 = geomSideTop.panels.find((p) => p.role === 'user' && p.pairIndex === 1)!;

    const hitPose02 = hitTestSamplePanelAtPoint(
      (pose02.x + pose02.width / 2) / geomSideTop.width,
      (pose02.y + pose02.height / 2) / geomSideTop.height,
      geomSideTop,
    );
    expect(hitPose02?.role).toBe('sample');
    expect(hitPose02?.pairIndex).toBe(1);

    const hitYou02 = hitTestSamplePanelAtPoint(
      (you02.x + you02.width / 2) / geomSideTop.width,
      (you02.y + you02.height / 2) / geomSideTop.height,
      geomSideTop,
    );
    expect(hitYou02).toBeNull();

    expect(hitTestSamplePanelAtPoint(0.5, (geomSideTop.footerY + 20) / geomSideTop.height, geomSideTop)).toBeNull();
    expect(hitTestSamplePanelAtPoint(-0.1, 0.5, geomSideTop)).toBeNull();
    expect(hitTestSamplePanelAtPoint(1.2, 0.5, geomSideTop)).toBeNull();

    const geomSwapped = computeSampleMatchGeometry({
      ...DEFAULT_SAMPLE_MATCH_CONFIG,
      outputLayout: 'side',
      frameStyle: 'framed',
      samplePosition: 'bottom',
      pairCount: 2,
      panelRatio: '1:1',
    });
    const swappedPose01 = geomSwapped.panels.find((p) => p.role === 'sample' && p.pairIndex === 0)!;
    const swappedYou01 = geomSwapped.panels.find((p) => p.role === 'user' && p.pairIndex === 0)!;
    expect(
      hitTestSamplePanelAtPoint(
        (swappedPose01.x + swappedPose01.width / 2) / geomSwapped.width,
        (swappedPose01.y + swappedPose01.height / 2) / geomSwapped.height,
        geomSwapped,
      )?.pairIndex,
    ).toBe(0);
    expect(
      hitTestSamplePanelAtPoint(
        (swappedYou01.x + swappedYou01.width / 2) / geomSwapped.width,
        (swappedYou01.y + swappedYou01.height / 2) / geomSwapped.height,
        geomSwapped,
      ),
    ).toBeNull();
  });
});

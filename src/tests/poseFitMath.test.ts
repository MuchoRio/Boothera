import { describe, expect, it } from 'vitest';
import { DEFAULT_SAMPLE_MATCH_CONFIG } from '../config/sampleLibrary';
import { computeOverlayOuterAspect, getCutOverlayContentRect, getCutOverlayInsets } from '../engine/cutDecorations';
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

  it('computes solid-border Cut Style insets and keeps Auto/Fit inner windows proportional & symmetrical', () => {
    expect(getCutOverlayInsets(400, 400, 'none')).toEqual({ top: 0, right: 0, bottom: 0, left: 0 });
    const polaroidIns = getCutOverlayInsets(400, 400, 'polaroid', 1);
    expect(polaroidIns).toEqual({ top: 10, right: 10, bottom: 34, left: 10 });
    const bevelIns = getCutOverlayInsets(400, 400, 'bevel', 1);
    expect(bevelIns.top).toBeCloseTo(14.4, 5);
    expect(bevelIns.left).toBeCloseTo(14.4, 5);
    expect(bevelIns.right).toBe(bevelIns.top);
    expect(bevelIns.bottom).toBe(bevelIns.top);
    expect(getCutOverlayInsets(400, 400, 'contact', 1)).toEqual({ top: 27, right: 0, bottom: 27, left: 0 });

    const autoPolaroidGeom = computeSampleMatchGeometry(
      { ...DEFAULT_SAMPLE_MATCH_CONFIG, outputLayout: 'side', cutStyle: 'polaroid', cutStyleOnlyUser: false, panelRatio: 'auto' },
      1,
      [1.0],
    );
    const posePanel = autoPolaroidGeom.panels[0]!;
    const polaroidInner = getCutOverlayContentRect(posePanel, 'polaroid', 1);
    expect(polaroidInner.width / polaroidInner.height).toBeCloseTo(1.0, 2);

    const userOnlyGeom = computeSampleMatchGeometry(
      { ...DEFAULT_SAMPLE_MATCH_CONFIG, outputLayout: 'side', cutStyle: 'polaroid', cutStyleOnlyUser: true, panelRatio: 'auto' },
      1,
      [1.0],
    );
    expect(userOnlyGeom.panels[0]!.width / userOnlyGeom.panels[0]!.height).toBeCloseTo(1.0, 2);

    for (const targetAspect of [1.0, 4 / 3]) {
      const outerAspect = computeOverlayOuterAspect(targetAspect, 'contact');
      const outerW = 480;
      const outerH = Math.round(outerW / outerAspect);
      const inner = getCutOverlayContentRect({ x: 0, y: 0, width: outerW, height: outerH }, 'contact', 1);
      expect(inner.width / inner.height).toBeCloseTo(targetAspect, 2);
    }

    const panel3x4 = { x: 20, y: 20, width: 420, height: 560 };
    const content3x4 = getCutOverlayContentRect(panel3x4, 'polaroid', 1);
    const fit = computeContainDrawRect(1000, 1000, content3x4.x, content3x4.y, content3x4.width, content3x4.height);
    const topBlur = fit.y - content3x4.y;
    const bottomBlur = content3x4.y + content3x4.height - (fit.y + fit.height);
    expect(topBlur).toBeGreaterThan(20);
    expect(Math.abs(topBlur - bottomBlur)).toBeLessThan(0.001);
  });
});

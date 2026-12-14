import { describe, expect, it, vi } from 'vitest';
import {
  filterFrameGalleryTemplates,
  FRAME_GALLERY_TEMPLATES,
  getFrameGalleryTemplate,
  getTemplateCutShape,
} from '../config/frameGallery';
import { getFramePreset, getFilterPreset, getLayoutPreset } from '../config/presets';
import { DEFAULT_PAPER_BACKGROUND } from '../config/paperPatterns';
import { drawFrameTemplateBackdrop, drawFrameTemplateForeground, renderFrameTemplatePreview } from '../engine/frameGalleryArt';
import { resolveFrameAnchors } from '../engine/frameArtMotifs';
import { traceCutShapePath } from '../engine/frameShapes';
import { computeStripGeometry } from '../engine/layoutMath';
import { renderSampleMatchCanvas } from '../engine/sampleMatchRenderer';
import type { CutShapeId } from '../types/booth';
import type { SampleMatchConfig } from '../types/sampleMatch';

function createMockContext2D(): CanvasRenderingContext2D {
  const grad = { addColorStop: vi.fn() };
  return {
    fillStyle: '#000',
    strokeStyle: '#000',
    lineWidth: 1,
    font: '',
    textAlign: 'left',
    textBaseline: 'top',
    save: vi.fn(),
    restore: vi.fn(),
    clearRect: vi.fn(),
    fillRect: vi.fn(),
    strokeRect: vi.fn(),
    beginPath: vi.fn(),
    closePath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    arc: vi.fn(),
    arcTo: vi.fn(),
    bezierCurveTo: vi.fn(),
    quadraticCurveTo: vi.fn(),
    ellipse: vi.fn(),
    roundRect: vi.fn(),
    clip: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    fillText: vi.fn(),
    strokeText: vi.fn(),
    measureText: vi.fn(() => ({ width: 40 })),
    setLineDash: vi.fn(),
    createLinearGradient: vi.fn(() => grad),
  } as unknown as CanvasRenderingContext2D;
}

describe('frameGallery', () => {
  it('registers all 24 unique templates across categories and sizes', () => {
    expect(FRAME_GALLERY_TEMPLATES).toHaveLength(24);
    expect(new Set(FRAME_GALLERY_TEMPLATES.map((t) => t.id)).size).toBe(24);
    expect(getFrameGalleryTemplate('all-hearts')?.cutShapes).toEqual(['heart', 'heart', 'heart', 'heart']);
    expect(getFrameGalleryTemplate('froggy-pond')?.cutShapes).toEqual(['clover', 'clover', 'clover', 'clover']);
    expect(getTemplateCutShape(getFrameGalleryTemplate('cloudy-story'), 1)).toBe('heart');
    expect(getTemplateCutShape(getFrameGalleryTemplate('starlight-tarot'), 1)).toBe('diamond');
    expect(getFrameGalleryTemplate('missing-id')).toBeNull();
  });

  it('filters templates cleanly by category, size, decor style, and combined filters', () => {
    expect(filterFrameGalleryTemplates('all', 'all')).toHaveLength(24);
    expect(filterFrameGalleryTemplates('all', 'all', 'photo-hug')).toHaveLength(15);
    expect(filterFrameGalleryTemplates('all', 'all', 'clean-edge')).toHaveLength(9);
    expect(filterFrameGalleryTemplates('couple', 'all').map((t) => t.id)).toEqual([
      'sweetheart-mix', 'all-hearts', 'strawberry-cream',
    ]);
    expect(filterFrameGalleryTemplates('all', 'story').map((t) => t.id)).toEqual([
      'cloudy-story', 'duckling-splash', 'kpop-photocard',
    ]);
    expect(filterFrameGalleryTemplates('music', 'story').map((t) => t.id)).toEqual(['kpop-photocard']);
    expect(filterFrameGalleryTemplates('birthday', 'story')).toHaveLength(0);
  });

  it('traces all 10 cutout shapes cleanly without throwing', () => {
    const shapes: readonly CutShapeId[] = [
      'rect', 'arch', 'pill', 'ticket', 'heart', 'scallop', 'star', 'oval', 'clover', 'diamond',
    ];
    for (const shape of shapes) {
      const ctx = createMockContext2D();
      expect(() => traceCutShapePath(ctx, 10, 20, 200, 150, 8, shape)).not.toThrow();
      expect(ctx.beginPath).toHaveBeenCalledTimes(1);
      expect(ctx.closePath).toHaveBeenCalledTimes(1);
    }
  });

  it('renders backdrop, foreground, empty and sample previews across all 24 templates cleanly', () => {
    const ctx = createMockContext2D();
    const fakeCanvas = { width: 0, height: 0, getContext: () => ctx } as unknown as HTMLCanvasElement;
    const compute = (l: ReturnType<typeof getLayoutPreset>, s: number) => computeStripGeometry(l, s, 'full');

    for (const tpl of FRAME_GALLERY_TEMPLATES) {
      const geo = compute(getLayoutPreset(tpl.layoutId), 1);
      expect(() => drawFrameTemplateBackdrop(ctx, tpl, geo)).not.toThrow();
      expect(() => drawFrameTemplateForeground(ctx, tpl, { ...geo, slotRects: geo.cuts }, false)).not.toThrow();
      expect(() => renderFrameTemplatePreview(fakeCanvas, tpl, 'empty', 0.5, compute)).not.toThrow();
      expect(() => renderFrameTemplatePreview(fakeCanvas, tpl, 'sample', 0.5, compute)).not.toThrow();
    }
  });

  it('renders illustrated gallery frames inside Pose Match canvas renderer', async () => {
    const ctx = createMockContext2D();
    const fakeCanvas = { width: 0, height: 0, getContext: () => ctx } as unknown as HTMLCanvasElement;
    const config: SampleMatchConfig = {
      sampleId: 'sample-1', pairSampleIds: ['sample-1', 'sample-2'],
      samplePosition: 'top', outputLayout: 'stack', frameStyle: 'framed',
      pairCount: 2, captureMode: 'auto', filterOnlyUser: false,
    };
    await expect(renderSampleMatchCanvas(fakeCanvas, {
      config, pairSampleUrls: [null, null], userShots: [null, null],
      filter: getFilterPreset('original'), frame: getFramePreset('white'),
      paperBackground: { ...DEFAULT_PAPER_BACKGROUND, mode: 'custom-color', customColor: '#171A30', frameTemplateId: 'starlight-tarot' },
      grainLevel: 'off', vignette: false, ledDateStamp: false, caption: 'STARLIGHT 01', showDateStamp: true,
    })).resolves.toBeUndefined();
  });

  it('resolves layout anchors cleanly for 4-cut vertical, Pose Match Side, and empty slots', () => {
    const compute = (l: ReturnType<typeof getLayoutPreset>, s: number) => computeStripGeometry(l, s, 'full');
    const stripGeo = compute(getLayoutPreset('4cut'), 1);
    const stripAnchors = resolveFrameAnchors({ ...stripGeo, slotRects: stripGeo.cuts });
    expect(stripAnchors.isSideBySide).toBe(false);
    expect(stripAnchors.gap01Y).not.toBeNull();
    expect(stripAnchors.midGapX).toBeNull();

    const sideAnchors = resolveFrameAnchors({
      width: 960,
      height: 540,
      footerY: 462,
      footerHeight: 78,
      slotRects: [
        { x: 28, y: 28, width: 442, height: 420 },
        { x: 490, y: 28, width: 442, height: 420 },
      ],
    });
    expect(sideAnchors.isSideBySide).toBe(true);
    expect(sideAnchors.gap01Y).toBeNull();
    expect(sideAnchors.midGapX).toBe(480);

    const emptyAnchors = resolveFrameAnchors({ width: 500, height: 760, footerY: 680, footerHeight: 80 });
    expect(emptyAnchors.slots).toHaveLength(1);
    expect(Number.isFinite(emptyAnchors.u)).toBe(true);

    const ctx = createMockContext2D();
    for (const tpl of FRAME_GALLERY_TEMPLATES) {
      expect(() =>
        drawFrameTemplateForeground(ctx, tpl, {
          width: 960,
          height: 540,
          footerY: 462,
          footerHeight: 78,
          slotRects: [
            { x: 28, y: 28, width: 442, height: 420 },
            { x: 490, y: 28, width: 442, height: 420 },
          ],
        }),
      ).not.toThrow();
    }
  });
});

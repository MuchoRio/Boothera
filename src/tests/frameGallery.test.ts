import { describe, expect, it, vi } from 'vitest';
import {
  filterFrameGalleryTemplates,
  FRAME_GALLERY_TEMPLATES,
  getFrameGalleryTemplate,
  getTemplateCutShape,
} from '../config/frameGallery';
import { getFramePreset, getFilterPreset, getLayoutPreset } from '../config/presets';
import { DEFAULT_PAPER_BACKGROUND } from '../config/paperPatterns';
import { drawFrameSlotChromeBeforeCut, drawFrameTemplateBackdrop, drawFrameTemplateForeground, renderFrameTemplatePreview } from '../engine/frameGalleryArt';
import { shouldRenderAmbientBackdrop } from '../engine/frameArtOsCollage';
import { resolveFrameAnchors } from '../engine/frameArtMotifs';
import { traceCutShapePath } from '../engine/frameShapes';
import { computeStripGeometry } from '../engine/layoutMath';
import { renderPhotoStrip } from '../engine/canvasRenderer';
import { DEFAULT_MOOD_LIGHT } from '../engine/moodLightRenderer';
import { DEFAULT_PRINT_WINDOW } from '../engine/printWindowRenderer';
import { renderSampleMatchCanvas } from '../engine/sampleMatchRenderer';
import type { CutShapeId, StripRenderOptions } from '../types/booth';
import type { SampleMatchConfig } from '../types/sampleMatch';

function createMockContext2D(): CanvasRenderingContext2D {
  const grad = { addColorStop: vi.fn() };
  return {
    fillStyle: '#000',
    strokeStyle: '#000',
    lineWidth: 1,
    filter: 'none',
    shadowColor: 'transparent',
    shadowBlur: 0,
    shadowOffsetY: 0,
    font: '',
    textAlign: 'left',
    textBaseline: 'top',
    save: vi.fn(),
    restore: vi.fn(),
    clearRect: vi.fn(),
    fillRect: vi.fn(),
    strokeRect: vi.fn(),
    rect: vi.fn(),
    drawImage: vi.fn(),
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
    scale: vi.fn(),
    fillText: vi.fn(),
    strokeText: vi.fn(),
    measureText: vi.fn(() => ({ width: 40 })),
    setLineDash: vi.fn(),
    createLinearGradient: vi.fn(() => grad),
    createRadialGradient: vi.fn(() => grad),
  } as unknown as CanvasRenderingContext2D;
}

describe('frameGallery', () => {
  it('registers all 30 unique templates across categories and sizes', () => {
    expect(FRAME_GALLERY_TEMPLATES).toHaveLength(30);
    expect(new Set(FRAME_GALLERY_TEMPLATES.map((t) => t.id)).size).toBe(30);
    expect(getFrameGalleryTemplate('all-hearts')?.cutShapes).toEqual(['heart', 'heart', 'heart', 'heart']);
    expect(getFrameGalleryTemplate('froggy-pond')?.cutShapes).toEqual(['clover', 'clover', 'clover', 'clover']);
    expect(getTemplateCutShape(getFrameGalleryTemplate('cloudy-story'), 1)).toBe('heart');
    expect(getTemplateCutShape(getFrameGalleryTemplate('starlight-tarot'), 1)).toBe('diamond');
    expect(getFrameGalleryTemplate('macos-ig-collage')?.ambientPhotoBackdrop).toBe(true);
    expect(getFrameGalleryTemplate('missing-id')).toBeNull();
  });

  it('filters templates cleanly by category, size, decor style, and combined filters', () => {
    expect(filterFrameGalleryTemplates('all', 'all')).toHaveLength(30);
    expect(filterFrameGalleryTemplates('all', 'all', 'photo-hug')).toHaveLength(21);
    expect(filterFrameGalleryTemplates('all', 'all', 'clean-edge')).toHaveLength(9);
    expect(filterFrameGalleryTemplates('digital', 'all')).toHaveLength(6);
    expect(filterFrameGalleryTemplates('couple', 'all').map((t) => t.id)).toEqual([
      'sweetheart-mix', 'all-hearts', 'strawberry-cream',
    ]);
    expect(filterFrameGalleryTemplates('all', 'story').map((t) => t.id)).toEqual([
      'macos-ig-collage', 'ios-lockscreen-story', 'imessage-scrapbook', 'music-player-story',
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

  it('renders backdrop, foreground, empty and sample previews across all 30 templates cleanly', () => {
    const ctx = createMockContext2D();
    const fakeCanvas = { width: 0, height: 0, getContext: () => ctx } as unknown as HTMLCanvasElement;
    const compute = (l: ReturnType<typeof getLayoutPreset>, s: number, cs?: Parameters<typeof computeStripGeometry>[3]) =>
      computeStripGeometry(l, s, 'full', cs);

    for (const tpl of FRAME_GALLERY_TEMPLATES) {
      const geo = compute(getLayoutPreset(tpl.layoutId), 1, tpl.collageSlots);
      expect(() => drawFrameTemplateBackdrop(ctx, tpl, geo)).not.toThrow();
      geo.cuts.forEach((c, idx) => expect(() => drawFrameSlotChromeBeforeCut(ctx, tpl, c, idx, geo)).not.toThrow());
      expect(() => drawFrameTemplateForeground(ctx, tpl, { ...geo, slotRects: geo.cuts }, false, tpl.defaultCaption)).not.toThrow();
      expect(() => renderFrameTemplatePreview(fakeCanvas, tpl, 'empty', 0.5, compute)).not.toThrow();
      expect(() => renderFrameTemplatePreview(fakeCanvas, tpl, 'sample', 0.5, compute)).not.toThrow();
    }
  });

  it('computes overlapping asymmetric collage geometry cleanly in full and split-half modes', () => {
    const safari = getFrameGalleryTemplate('macos-ig-collage')!;
    const storyLayout = getLayoutPreset(safari.layoutId);
    const fullGeo = computeStripGeometry(storyLayout, 1, 'full', safari.collageSlots);
    expect(fullGeo.cuts).toHaveLength(2);
    expect(fullGeo.cuts[1]!.x).toBeGreaterThan(fullGeo.cuts[0]!.x);
    expect(fullGeo.cuts[1]!.y).toBeLessThan(fullGeo.cuts[0]!.y + fullGeo.cuts[0]!.height);

    const halfGeo = computeStripGeometry(storyLayout, 1, 'half', safari.collageSlots);
    expect(halfGeo.slots).toHaveLength(4);
    expect(halfGeo.slots[0]!.side).toBe('left');
    expect(halfGeo.slots[1]!.side).toBe('right');

    const ctx = createMockContext2D();
    const fakeHero = { naturalWidth: 1200, naturalHeight: 900 } as HTMLImageElement;
    expect(() => drawFrameTemplateBackdrop(ctx, safari, fullGeo, fakeHero)).not.toThrow();
    expect(ctx.drawImage).toHaveBeenCalled();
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

    const fakeHero = { naturalWidth: 1200, naturalHeight: 900 } as HTMLImageElement;
    const digitalTpls = filterFrameGalleryTemplates('digital', 'all');
    const layoutIds: ReadonlyArray<ReturnType<typeof getLayoutPreset>['id']> = ['1cut', '2cut', '3cut', '4cut', '6cut', 'story'];
    for (const tpl of digitalTpls) {
      for (const lId of layoutIds) {
        const g = computeStripGeometry(getLayoutPreset(lId), 1, 'full', lId === tpl.layoutId ? tpl.collageSlots : undefined);
        expect(() => drawFrameTemplateBackdrop(ctx, tpl, g, fakeHero)).not.toThrow();
        g.cuts.forEach((c, idx) => expect(() => drawFrameSlotChromeBeforeCut(ctx, tpl, c, idx, { ...g, slotRects: g.cuts }, tpl.defaultCaption)).not.toThrow());
        expect(() => drawFrameTemplateForeground(ctx, tpl, { ...g, slotRects: g.cuts }, false, tpl.defaultCaption)).not.toThrow();
      }
    }
  });

  it('respects user paper background overrides over Digital OS ambient backdrop', () => {
    const chatTpl = getFrameGalleryTemplate('imessage-scrapbook')!;
    const defaultPaper = { ...DEFAULT_PAPER_BACKGROUND, mode: 'custom-color' as const, customColor: chatTpl.bgColor };
    expect(shouldRenderAmbientBackdrop(chatTpl, defaultPaper)).toBe(true);

    const wafflePaper = { ...defaultPaper, mode: 'pattern' as const, patternId: 'waffle' as const };
    const presetPaper = { ...defaultPaper, mode: 'preset' as const };
    const imagePaper = { ...defaultPaper, mode: 'image' as const, imageDataUrl: 'data:image/png;base64,abc' };
    const customBase = { ...defaultPaper, customColor: '#123456' };

    expect(shouldRenderAmbientBackdrop(chatTpl, wafflePaper)).toBe(false);
    expect(shouldRenderAmbientBackdrop(chatTpl, presetPaper)).toBe(false);
    expect(shouldRenderAmbientBackdrop(chatTpl, imagePaper)).toBe(false);
    expect(shouldRenderAmbientBackdrop(chatTpl, customBase)).toBe(false);

    const ctx = createMockContext2D();
    const g = computeStripGeometry(getLayoutPreset(chatTpl.layoutId), 1, 'full', chatTpl.collageSlots);
    drawFrameTemplateBackdrop(ctx, chatTpl, g, { naturalWidth: 800, naturalHeight: 600 } as HTMLImageElement, wafflePaper);
    expect(ctx.drawImage).not.toHaveBeenCalled();
  });

  it('skips template foreground and stickers cleanly in renderPhotoStrip when skipForeground is true', async () => {
    const baseOptions: StripRenderOptions = {
      layout: getLayoutPreset('4cut'),
      splitMode: 'full',
      filter: getFilterPreset('original'),
      frame: getFramePreset('cream'),
      paperBackground: { ...DEFAULT_PAPER_BACKGROUND, frameTemplateId: 'toasty' },
      frameOverlay: 'none',
      bakePoseOverlay: false,
      effects: {
        vignette: false,
        grainLevel: 'off',
        ledDateStamp: false,
        printWindow: DEFAULT_PRINT_WINDOW,
        moodLight: DEFAULT_MOOD_LIGHT,
      },
      stickers: [{ id: 's1', content: 'STAR-TAG', xPct: 0.5, yPct: 0.5, size: 20, rotation: 0, outlined: false }],
      caption: 'TOASTY DAY',
      showDateStamp: false,
      scale: 1,
    };

    const fullCtx = createMockContext2D();
    await renderPhotoStrip({ width: 0, height: 0, getContext: () => fullCtx } as unknown as HTMLCanvasElement, [], baseOptions);
    const fullTexts = vi.mocked(fullCtx.fillText).mock.calls.map((c) => c[0]);
    expect(fullTexts).toContain('sweet day');
    expect(fullTexts).toContain('STAR-TAG');

    const slotCtx = createMockContext2D();
    await renderPhotoStrip(
      { width: 0, height: 0, getContext: () => slotCtx } as unknown as HTMLCanvasElement,
      [],
      { ...baseOptions, skipForeground: true },
    );
    const slotTexts = vi.mocked(slotCtx.fillText).mock.calls.map((c) => c[0]);
    expect(slotTexts).not.toContain('sweet day');
    expect(slotTexts).not.toContain('STAR-TAG');
  });
});

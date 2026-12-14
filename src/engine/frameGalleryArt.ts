import { getTemplateCutShape, type FrameGalleryTemplate } from '../config/frameGallery';
import { getLayoutPreset } from '../config/presets';
import type { StripGeometry } from '../types/booth';
import { traceCutShapePath } from './frameShapes';
import { drawBaseTemplateBackdrop, drawBaseTemplateForeground } from './frameGalleryArtBase';
import {
  drawExtraTemplateBackdrop,
  drawExtraTemplateForeground,
  type FrameArtMetrics,
} from './frameGalleryArtExtra';
import { drawSamplePortrait } from './frameGalleryPrimitives';

export type { FrameArtMetrics, SlotRectBox } from './frameGalleryArtExtra';

/** Draws all background textures behind the photo slots for the selected template. */
export function drawFrameTemplateBackdrop(
  ctx: CanvasRenderingContext2D,
  template: FrameGalleryTemplate,
  geometry: FrameArtMetrics,
): void {
  drawBaseTemplateBackdrop(ctx, template, geometry);
  drawExtraTemplateBackdrop(ctx, template, geometry);
}

/** Draws cohesive single-scene foreground illustrations across the strip, gaps, and footer. */
export function drawFrameTemplateForeground(
  ctx: CanvasRenderingContext2D,
  template: FrameGalleryTemplate,
  geometry: FrameArtMetrics,
  omitFooterLabel = false,
): void {
  drawBaseTemplateForeground(ctx, template, geometry, omitFooterLabel);
  drawExtraTemplateForeground(ctx, template, geometry, omitFooterLabel);
}

/** Renders a full preview canvas (with sample portraits or empty slots) for gallery cards/modals. */
export function renderFrameTemplatePreview(
  canvas: HTMLCanvasElement,
  template: FrameGalleryTemplate,
  mode: 'empty' | 'sample',
  geometryScale = 0.5,
  geometryCompute: (layout: ReturnType<typeof getLayoutPreset>, scale: number) => StripGeometry,
): void {
  const layout = getLayoutPreset(template.layoutId);
  const geometry = geometryCompute(layout, geometryScale);
  if (canvas.width !== geometry.width) canvas.width = geometry.width;
  if (canvas.height !== geometry.height) canvas.height = geometry.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, geometry.width, geometry.height);
  ctx.fillStyle = template.bgColor;
  ctx.fillRect(0, 0, geometry.width, geometry.height);
  drawFrameTemplateBackdrop(ctx, template, geometry);

  geometry.cuts.forEach((cut, idx) => {
    const shape = getTemplateCutShape(template, idx) ?? 'rect';
    ctx.save();
    traceCutShapePath(ctx, cut.x, cut.y, cut.width, cut.height, cut.radius, shape);
    ctx.clip();
    if (mode === 'sample') {
      drawSamplePortrait(ctx, cut.x, cut.y, cut.width, cut.height, idx);
    } else {
      ctx.fillStyle = template.slotBgColor;
      ctx.fillRect(cut.x, cut.y, cut.width, cut.height);
    }
    ctx.restore();

    ctx.save();
    traceCutShapePath(ctx, cut.x, cut.y, cut.width, cut.height, cut.radius, shape);
    ctx.strokeStyle = template.slotBorderColor;
    ctx.lineWidth = Math.max(1.2, 2 * geometryScale);
    ctx.stroke();
    ctx.restore();
  });

  drawFrameTemplateForeground(ctx, template, { ...geometry, slotRects: geometry.cuts });
}

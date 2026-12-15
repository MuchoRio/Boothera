import { useEffect, useRef } from 'react';
import type { FrameGalleryTemplate } from '../config/frameGallery';
import { drawFrameTemplateBackdrop, drawFrameTemplateForeground } from '../engine/frameGalleryArt';
import type { FrameArtMetrics, SlotRectBox } from '../engine/frameGalleryArtExtra';
import type { PaperBackgroundConfig } from '../types/booth';

interface LiveFrameTemplateOverlayProps {
  template: FrameGalleryTemplate;
  layer: 'backdrop' | 'foreground';
  referenceWidth: number;
  paperBackground?: PaperBackgroundConfig;
  footerUnits?: number;
  omitFooterLabel?: boolean;
  caption?: string;
  zIndexClass?: string;
}

function measureSlotBoxes(canvas: HTMLCanvasElement, dpr: number): SlotRectBox[] {
  const parent = canvas.parentElement;
  if (!parent) return [];
  const hostRect = canvas.getBoundingClientRect();
  if (hostRect.width <= 0 || hostRect.height <= 0) return [];
  const nodes = parent.querySelectorAll<HTMLElement>('[data-live-slot="true"]');
  const boxes: SlotRectBox[] = [];
  nodes.forEach((node) => {
    const r = node.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      boxes.push({
        x: (r.left - hostRect.left) * dpr,
        y: (r.top - hostRect.top) * dpr,
        width: r.width * dpr,
        height: r.height * dpr,
      });
    }
  });
  return boxes;
}

/**
 * Draws the active Frame Gallery template backdrop or foreground illustration layer
 * over live Pose Match containers so characters, paws, and motifs stay anchored to photo rims.
 */
export function LiveFrameTemplateOverlay({
  template,
  layer,
  referenceWidth,
  paperBackground,
  footerUnits = 78,
  omitFooterLabel = false,
  caption,
  zIndexClass = 'z-0',
}: LiveFrameTemplateOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const paint = () => {
      const rect = canvas.getBoundingClientRect();
      const rectW = rect.width > 0 ? rect.width : 360;
      const rectH = rect.height > 0 ? rect.height : 520;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const targetW = Math.max(1, Math.round(rectW * dpr));
      const targetH = Math.max(1, Math.round(rectH * dpr));
      if (canvas.width !== targetW) canvas.width = targetW;
      if (canvas.height !== targetH) canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const footerHeight = Math.round(footerUnits * (targetW / referenceWidth));
      const metrics: FrameArtMetrics = {
        width: targetW,
        height: targetH,
        footerHeight,
        footerY: targetH - footerHeight,
        slotRects: layer === 'foreground' ? measureSlotBoxes(canvas, dpr) : undefined,
      };
      ctx.clearRect(0, 0, targetW, targetH);
      if (layer === 'backdrop') drawFrameTemplateBackdrop(ctx, template, metrics, null, paperBackground);
      else drawFrameTemplateForeground(ctx, template, metrics, omitFooterLabel, caption);
    };

    const rafId = window.requestAnimationFrame(paint);
    if (typeof ResizeObserver === 'undefined') return () => window.cancelAnimationFrame(rafId);
    const observer = new ResizeObserver(paint);
    observer.observe(canvas);
    canvas.parentElement?.querySelectorAll<HTMLElement>('[data-live-slot="true"]').forEach((n) => observer.observe(n));
    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [caption, footerUnits, layer, omitFooterLabel, paperBackground, referenceWidth, template]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${zIndexClass}`}
    />
  );
}

import { useEffect, useRef } from 'react';
import type { FrameGalleryTemplate } from '../config/frameGallery';
import {
  drawFrameTemplateBackdrop,
  drawFrameTemplateForeground,
} from '../engine/frameGalleryArt';
import type { FrameArtMetrics } from '../engine/frameGalleryArtExtra';

interface LiveFrameTemplateOverlayProps {
  template: FrameGalleryTemplate;
  layer: 'backdrop' | 'foreground';
  referenceWidth: number;
  footerUnits?: number;
  omitFooterLabel?: boolean;
  zIndexClass?: string;
}

/**
 * Draws the active Frame Gallery template backdrop or foreground illustration layer
 * over live Pose Match containers so characters and motifs remain visible before capture.
 */
export function LiveFrameTemplateOverlay({
  template,
  layer,
  referenceWidth,
  footerUnits = 78,
  omitFooterLabel = false,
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
      };
      ctx.clearRect(0, 0, targetW, targetH);
      if (layer === 'backdrop') {
        drawFrameTemplateBackdrop(ctx, template, metrics);
      } else {
        drawFrameTemplateForeground(ctx, template, metrics, omitFooterLabel);
      }
    };

    paint();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(paint);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [footerUnits, layer, omitFooterLabel, referenceWidth, template]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${zIndexClass}`}
    />
  );
}

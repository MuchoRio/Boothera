import { useEffect, useRef } from 'react';
import { drawPaperBackground } from '../engine/paperRenderer';
import type { FramePreset, PaperBackgroundConfig } from '../types/booth';

interface LivePaperBackdropProps {
  frame: FramePreset;
  paperBackground?: PaperBackgroundConfig;
  referenceWidth?: number;
  fixedScale?: number;
}

/**
 * Renders live pattern or imported paper backgrounds behind live viewfinders
 * using the same canvas tile engine as the final exported strip.
 */
export function LivePaperBackdrop({
  frame,
  paperBackground,
  referenceWidth = 720,
  fixedScale,
}: LivePaperBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || paperBackground?.mode !== 'pattern') return;

    const paint = () => {
      const rect = canvas.getBoundingClientRect();
      const rectW = rect.width > 0 ? rect.width : 320;
      const rectH = rect.height > 0 ? rect.height : 420;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const targetW = Math.max(1, Math.round(rectW * dpr));
      const targetH = Math.max(1, Math.round(rectH * dpr));
      if (canvas.width !== targetW) canvas.width = targetW;
      if (canvas.height !== targetH) canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const drawScale = (fixedScale ?? Math.max(0.35, rectW / referenceWidth)) * dpr;
      ctx.clearRect(0, 0, targetW, targetH);
      drawPaperBackground(ctx, targetW, targetH, frame, paperBackground, null, drawScale);
    };

    paint();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(paint);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [fixedScale, frame, paperBackground, referenceWidth]);

  if (!paperBackground || paperBackground.mode === 'preset' || paperBackground.mode === 'custom-color') {
    return null;
  }

  if (paperBackground.mode === 'image' && paperBackground.imageDataUrl) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `url(${paperBackground.imageDataUrl})`,
          backgroundSize: paperBackground.imageFit === 'tile' ? '96px auto' : 'cover',
          backgroundRepeat: paperBackground.imageFit === 'tile' ? 'repeat' : 'no-repeat',
          backgroundPosition: 'center',
        }}
      />
    );
  }

  if (paperBackground.mode === 'pattern') {
    return (
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
    );
  }

  return null;
}

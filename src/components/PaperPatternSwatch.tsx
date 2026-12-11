import { useEffect, useRef } from 'react';
import { drawPaperBackground } from '../engine/paperRenderer';
import type { PaperPatternId, PaperPatternScale } from '../types/booth';

interface PaperPatternSwatchProps {
  patternId: PaperPatternId;
  baseColor: string;
  patternColor: string;
  patternScale?: PaperPatternScale;
}

export function PaperPatternSwatch({
  patternId,
  baseColor,
  patternColor,
  patternScale = 'normal',
}: PaperPatternSwatchProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const frame = {
      id: 'white' as const,
      label: 'Swatch',
      bgColor: baseColor || '#F3ECE0',
      inkColor: '#171615',
      mutedInkColor: '#4F4A43',
      slotBgColor: '#E8E0D5',
      borderColor: '#D6CEC2',
    };
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawPaperBackground(
      ctx,
      canvas.width,
      canvas.height,
      frame,
      {
        mode: 'pattern',
        customColor: baseColor,
        patternId,
        patternColor,
        patternScale,
        imageDataUrl: null,
        imageFit: 'cover',
      },
      null,
      0.55,
    );
  }, [baseColor, patternColor, patternId, patternScale]);

  return (
    <canvas
      ref={canvasRef}
      width={72}
      height={44}
      aria-hidden="true"
      className="h-7 w-full rounded-[6px] border"
      style={{ borderColor: 'var(--hb-border)' }}
    />
  );
}

import { useEffect, useRef, useState } from 'react';
import type { FrameGalleryTemplate } from '../config/frameGallery';
import { drawFrameTemplateForeground } from '../engine/frameGalleryArt';
import { clampCaption } from '../engine/layoutMath';
import { drawStickers } from '../engine/stickerRenderer';
import type { StripGeometry, StripSticker } from '../types/booth';

interface SlotLiveForegroundCanvasProps {
  geometry: StripGeometry;
  activeTemplate: FrameGalleryTemplate | null;
  customFrameOverlayUrl?: string | null;
  isSeamless: boolean;
  caption: string;
  stickers: ReadonlyArray<StripSticker>;
}

/**
 * Renders illustrated frame foreground art, custom PNG overlays, and stickers
 * strictly above the live `<video>` slot overlay during Classic Slot Live View.
 */
export function SlotLiveForegroundCanvas({
  geometry,
  activeTemplate,
  customFrameOverlayUrl,
  isSeamless,
  caption,
  stickers,
}: SlotLiveForegroundCanvasProps) {
  const artCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const stickerCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [fontsReadyTick, setFontsReadyTick] = useState(0);

  const resolvedCustomUrl = !isSeamless ? (customFrameOverlayUrl ?? null) : null;

  useEffect(() => {
    let active = true;
    document.fonts?.ready.then(() => { if (active) setFontsReadyTick((n) => n + 1); }).catch(() => undefined);
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const canvas = artCanvasRef.current;
    if (!canvas || !activeTemplate) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, geometry.width, geometry.height);
    const normalizedCap = clampCaption(caption);
    const skipDefaultFooter =
      Boolean(activeTemplate.ambientPhotoBackdrop) ||
      normalizedCap === activeTemplate.defaultCaption ||
      normalizedCap === 'BOOTHERA';
    drawFrameTemplateForeground(ctx, activeTemplate, { ...geometry, slotRects: geometry.cuts }, !skipDefaultFooter, normalizedCap);
  }, [activeTemplate, caption, fontsReadyTick, geometry]);

  useEffect(() => {
    const canvas = stickerCanvasRef.current;
    if (!canvas || stickers.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, geometry.width, geometry.height);
    drawStickers(ctx, stickers, geometry.width, geometry.height, 1, null);
  }, [fontsReadyTick, geometry.height, geometry.width, stickers]);

  if (!activeTemplate && !resolvedCustomUrl && stickers.length === 0) return null;

  return (
    <>
      {activeTemplate && (
        <canvas
          ref={artCanvasRef}
          width={geometry.width}
          height={geometry.height}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[15] h-full w-full"
        />
      )}
      {resolvedCustomUrl && (
        <img
          src={resolvedCustomUrl}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[16] h-full w-full object-fill"
        />
      )}
      {stickers.length > 0 && (
        <canvas
          ref={stickerCanvasRef}
          width={geometry.width}
          height={geometry.height}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[17] h-full w-full"
        />
      )}
    </>
  );
}

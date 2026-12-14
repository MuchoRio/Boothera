import { useEffect, useRef, useState } from 'react';
import { getCutShapeForIndex } from '../config/frameOverlays';
import { DEFAULT_CAPTION, FILTER_PRESETS, LAYOUT_PRESETS } from '../config/presets';
import { drawCutOverlayDecorations } from '../engine/cutDecorations';
import { traceCutShapePath } from '../engine/frameShapes';
import { DEFAULT_MOOD_LIGHT } from '../engine/moodLightRenderer';
import { drawPaperBackground } from '../engine/paperRenderer';
import { DEFAULT_PRINT_WINDOW } from '../engine/printWindowRenderer';
import type {
  CutShapeId,
  FrameOverlayId,
  FramePreset,
  PaperBackgroundConfig,
  SplitMode,
  StripCutGroup,
  StripRenderOptions,
} from '../types/booth';

interface CutStyleLiveCanvasProps {
  width: number;
  height: number;
  cut: StripCutGroup;
  frameOverlay: FrameOverlayId;
  splitMode: SplitMode;
  frame: FramePreset;
  paperBackground: PaperBackgroundConfig;
  cutPoseIds: ReadonlyArray<string>;
  drawPoses?: boolean;
  maskColor?: string;
  forcedCutShape?: CutShapeId | null;
  forcedBorderColor?: string | null;
}

export function CutStyleLiveCanvas({
  width,
  height,
  cut,
  frameOverlay,
  splitMode,
  frame,
  paperBackground,
  cutPoseIds,
  drawPoses = true,
  maskColor,
  forcedCutShape,
  forcedBorderColor,
}: CutStyleLiveCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [loadedBgImg, setLoadedBgImg] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    const url = paperBackground.mode === 'image' ? paperBackground.imageDataUrl : null;
    if (!url) {
      setLoadedBgImg(null);
      return;
    }
    let active = true;
    const img = new Image();
    img.onload = () => { if (active) setLoadedBgImg(img); };
    img.onerror = () => { if (active) setLoadedBgImg(null); };
    img.src = url;
    return () => { active = false; };
  }, [paperBackground.imageDataUrl, paperBackground.mode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);
    const hasForcedShape = Boolean(forcedCutShape && forcedCutShape !== 'rect');
    if (frameOverlay === 'none' && !hasForcedShape) return;

    const cutShape = forcedCutShape ?? getCutShapeForIndex(cut.cutIndex, frameOverlay);
    if (cutShape !== 'rect') {
      ctx.save();
      ctx.beginPath();
      ctx.rect(cut.x - 1, cut.y - 1, cut.width + 2, cut.height + 2);
      ctx.clip();
      if (maskColor) {
        ctx.fillStyle = maskColor;
        ctx.fillRect(cut.x - 1, cut.y - 1, cut.width + 2, cut.height + 2);
      } else {
        drawPaperBackground(ctx, width, height, frame, paperBackground, loadedBgImg, 1);
      }
      ctx.restore();

      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      traceCutShapePath(ctx, cut.x, cut.y, cut.width, cut.height, cut.radius, cutShape);
      ctx.fill();
      ctx.restore();
    }

    const isPoseMode = frameOverlay === 'poses' || frameOverlay === 'solo-guides';
    if (frameOverlay !== 'none' && (drawPoses || !isPoseMode)) {
      const renderOptions: StripRenderOptions = {
        layout: LAYOUT_PRESETS[0]!,
        splitMode,
        filter: FILTER_PRESETS[0]!,
        frame,
        paperBackground,
        frameOverlay,
        cutPoseIds,
        bakePoseOverlay: drawPoses,
        effects: {
          vignette: false,
          grainLevel: 'off',
          ledDateStamp: false,
          printWindow: DEFAULT_PRINT_WINDOW,
          moodLight: DEFAULT_MOOD_LIGHT,
        },
        stickers: [],
        caption: DEFAULT_CAPTION,
        showDateStamp: false,
        scale: 1,
      };
      ctx.save();
      traceCutShapePath(ctx, cut.x, cut.y, cut.width, cut.height, cut.radius, cutShape);
      ctx.clip();
      drawCutOverlayDecorations(ctx, cut, renderOptions, 1, true);
      ctx.restore();
    }

    if (cutShape !== 'rect') {
      ctx.save();
      traceCutShapePath(ctx, cut.x, cut.y, cut.width, cut.height, cut.radius, cutShape);
      ctx.strokeStyle = forcedBorderColor ?? frame.borderColor;
      ctx.lineWidth = forcedBorderColor ? 1.8 : 1;
      ctx.stroke();
      ctx.restore();
    }
  }, [
    cut, cutPoseIds, drawPoses, forcedBorderColor, forcedCutShape, frame, frameOverlay,
    height, loadedBgImg, maskColor, paperBackground, splitMode, width,
  ]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 h-full w-full"
    />
  );
}

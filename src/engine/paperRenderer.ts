import {
  computeRelativeLuminance,
  needsFooterReadabilityPill,
  resolvePatternRelief,
  resolvePatternScaleMultiplier,
} from '../config/paperPatterns';
import type { FramePreset, PaperBackgroundConfig } from '../types/booth';
import { computeCoverCropRect } from './layoutMath';
import { drawArtisticPatternTile } from './paperArtisticPatterns';
import { drawTactilePatternTile } from './paperTactilePatterns';

function drawFlatVectorPattern(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  paperBg: PaperBackgroundConfig,
  accent: string,
  effectiveScale: number,
): void {
  const step = Math.round(28 * effectiveScale);
  ctx.save();
  ctx.fillStyle = accent;
  ctx.strokeStyle = accent;

  if (drawArtisticPatternTile(ctx, width, height, paperBg.patternId, accent, effectiveScale)) {
    ctx.restore();
    return;
  }

  if (paperBg.patternId === 'polka') {
    const r = Math.max(2, 4.2 * effectiveScale);
    ctx.globalAlpha = 0.72;
    for (let row = 0; row * step < height + step; row += 1) {
      const offsetX = row % 2 === 1 ? step * 0.5 : 0;
      for (let col = -1; col * step < width + step; col += 1) {
        ctx.beginPath();
        ctx.arc(col * step + offsetX, row * step + step * 0.5, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (paperBg.patternId === 'checker') {
    const half = step / 2;
    ctx.globalAlpha = 0.24;
    for (let y = 0; y < height; y += half) {
      for (let x = 0; x < width; x += half) {
        const odd = (Math.floor(x / half) + Math.floor(y / half)) % 2 === 0;
        if (odd) ctx.fillRect(x, y, half, half);
      }
    }
  } else if (paperBg.patternId === 'gingham') {
    const band = Math.round(18 * effectiveScale);
    ctx.globalAlpha = 0.16;
    for (let x = 0; x < width; x += band * 2) ctx.fillRect(x, 0, band, height);
    for (let y = 0; y < height; y += band * 2) ctx.fillRect(0, y, width, band);
  } else if (paperBg.patternId === 'stripes') {
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = Math.max(1.5, 2.5 * effectiveScale);
    const gap = Math.round(16 * effectiveScale);
    for (let x = 0; x < width; x += gap) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
  } else if (paperBg.patternId === 'grid') {
    ctx.globalAlpha = 0.25;
    ctx.lineWidth = Math.max(1, 1.2 * effectiveScale);
    const gap = Math.round(22 * effectiveScale);
    for (let x = 0; x < width; x += gap) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
    }
    for (let y = 0; y < height; y += gap) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
    }
  } else if (paperBg.patternId === 'stars') {
    ctx.globalAlpha = 0.72;
    const arm = 4.5 * effectiveScale;
    const gap = Math.round(34 * effectiveScale);
    ctx.lineWidth = Math.max(1.2, 1.6 * effectiveScale);
    ctx.lineCap = 'round';
    for (let row = 0; row * gap < height + gap; row += 1) {
      const shift = row % 2 === 1 ? gap * 0.5 : 0;
      for (let col = 0; col * gap < width + gap; col += 1) {
        const sx = col * gap + shift + gap * 0.35;
        const sy = row * gap + gap * 0.45;
        ctx.beginPath();
        ctx.moveTo(sx - arm, sy); ctx.lineTo(sx + arm, sy);
        ctx.moveTo(sx, sy - arm); ctx.lineTo(sx, sy + arm);
        ctx.moveTo(sx - arm * 0.55, sy - arm * 0.55); ctx.lineTo(sx + arm * 0.55, sy + arm * 0.55);
        ctx.moveTo(sx + arm * 0.55, sy - arm * 0.55); ctx.lineTo(sx - arm * 0.55, sy + arm * 0.55);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

function drawPatternTile(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  baseColor: string,
  paperBg: PaperBackgroundConfig,
  scale: number,
): void {
  const effectiveScale = scale * resolvePatternScaleMultiplier(paperBg.patternScale);
  const accent = paperBg.patternColor || '#D97B8A';
  const relief = resolvePatternRelief(paperBg.patternRelief);

  if (drawTactilePatternTile(ctx, width, height, paperBg.patternId, accent, baseColor, effectiveScale, relief)) {
    return;
  }

  if (relief === 'flat') {
    drawFlatVectorPattern(ctx, width, height, paperBg, accent, effectiveScale);
    return;
  }

  const isLightBase = computeRelativeLuminance(baseColor) > 0.34;
  const shadowColor = isLightBase ? 'rgba(15, 12, 10, 0.30)' : 'rgba(0, 0, 0, 0.56)';
  const highlightColor = isLightBase ? 'rgba(255, 255, 255, 0.82)' : 'rgba(255, 255, 255, 0.34)';
  const d = Math.max(1.1, 1.55 * effectiveScale);

  const drawPass = (dx: number, dy: number, color: string) => {
    ctx.save();
    ctx.translate(dx, dy);
    drawFlatVectorPattern(ctx, width, height, paperBg, color, effectiveScale);
    ctx.restore();
  };

  if (relief === 'raised') {
    drawPass(d, d * 1.25, shadowColor);
    drawPass(-d * 0.75, -d * 0.75, highlightColor);
    drawPass(0, 0, accent);
    return;
  }

  drawPass(d * 0.85, d * 0.85, highlightColor);
  drawPass(-d * 0.85, -d * 0.85, shadowColor);
  drawPass(0, 0, accent);
}

export function drawPaperBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  frame: FramePreset,
  paperBg: PaperBackgroundConfig | undefined,
  bgImg: HTMLImageElement | null,
  scale: number,
): void {
  ctx.fillStyle = frame.bgColor;
  ctx.fillRect(0, 0, width, height);

  if (paperBg?.mode === 'pattern') {
    drawPatternTile(ctx, width, height, frame.bgColor, paperBg, scale);
    return;
  }

  if (paperBg?.mode === 'image' && bgImg && bgImg.naturalWidth > 0 && bgImg.naturalHeight > 0) {
    ctx.save();
    if (paperBg.imageFit === 'tile') {
      const tileW = Math.max(64, Math.round(180 * scale));
      const tileH = Math.max(64, Math.round((tileW * bgImg.naturalHeight) / bgImg.naturalWidth));
      const tileCanvas = document.createElement('canvas');
      tileCanvas.width = tileW;
      tileCanvas.height = tileH;
      const tCtx = tileCanvas.getContext('2d');
      if (tCtx) {
        tCtx.drawImage(bgImg, 0, 0, tileW, tileH);
        const pat = ctx.createPattern(tileCanvas, 'repeat');
        if (pat) {
          ctx.fillStyle = pat;
          ctx.fillRect(0, 0, width, height);
        }
      }
    } else {
      const crop = computeCoverCropRect(bgImg.naturalWidth, bgImg.naturalHeight, width / height);
      ctx.drawImage(bgImg, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, width, height);
    }
    ctx.restore();
  }
}

export function drawFooterReadabilityPill(
  ctx: CanvasRenderingContext2D,
  width: number,
  footerY: number,
  footerHeight: number,
  frame: FramePreset,
  paperBg: PaperBackgroundConfig | undefined,
  scale: number,
): void {
  if (!needsFooterReadabilityPill(paperBg)) return;

  const isDarkInk = computeRelativeLuminance(frame.inkColor) < 0.35;
  const pillW = Math.min(width - 28 * scale, Math.max(176 * scale, width * 0.56));
  const pillH = Math.max(36 * scale, footerHeight * 0.72);
  const pillX = (width - pillW) / 2;
  const pillY = footerY + (footerHeight - pillH) / 2;

  ctx.save();
  ctx.fillStyle = isDarkInk ? 'rgba(255, 255, 255, 0.88)' : 'rgba(22, 20, 19, 0.84)';
  ctx.strokeStyle = isDarkInk ? 'rgba(23, 22, 21, 0.14)' : 'rgba(255, 255, 255, 0.18)';
  ctx.lineWidth = Math.max(1, scale);
  ctx.beginPath();
  ctx.roundRect(pillX, pillY, pillW, pillH, pillH / 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

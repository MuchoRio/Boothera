import { isPlainTagText } from '../config/stickers';
import { drawVectorSticker, getVectorStickerId, isVectorSticker } from './vectorStickers';
import type { StripSticker } from '../types/booth';

const EMOJI_FONT_STACK =
  '"Apple Color Emoji", "Plus Jakarta Sans", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';

export function drawStickers(
  ctx: CanvasRenderingContext2D,
  stickers: ReadonlyArray<StripSticker>,
  width: number,
  height: number,
  scale: number,
  selectedStickerId?: string | null,
): void {
  for (const stk of stickers) {
    const px = stk.xPct * width;
    const py = stk.yPct * height;
    const fontSize = stk.size * scale;
    const isTag = isPlainTagText(stk.content);

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate((stk.rotation * Math.PI) / 180);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    let boxW = fontSize;
    let boxH = fontSize;

    if (isVectorSticker(stk.content)) {
      drawVectorSticker(ctx, getVectorStickerId(stk.content), fontSize, stk.outlined);
      boxW = fontSize * 1.1;
      boxH = fontSize * 1.1;
    } else if (isTag) {
      const tagFontSize = Math.max(12, Math.round(fontSize * 0.48));
      ctx.font = `700 ${tagFontSize}px "Plus Jakarta Sans", -apple-system, sans-serif`;
      const textW = ctx.measureText(stk.content).width;
      const pillW = textW + 18 * scale;
      const pillH = tagFontSize + 12 * scale;
      boxW = pillW;
      boxH = pillH;

      ctx.save();
      ctx.shadowColor = 'rgba(23, 22, 21, 0.2)';
      ctx.shadowBlur = 6 * scale;
      ctx.shadowOffsetY = 2 * scale;
      ctx.fillStyle = stk.outlined ? '#FFFFFF' : '#171615';
      ctx.beginPath();
      ctx.roundRect(-pillW / 2, -pillH / 2, pillW, pillH, pillH / 2);
      ctx.fill();
      ctx.restore();

      if (stk.outlined) {
        ctx.strokeStyle = '#E6E1D8';
        ctx.lineWidth = Math.max(1, scale);
        ctx.beginPath();
        ctx.roundRect(-pillW / 2, -pillH / 2, pillW, pillH, pillH / 2);
        ctx.stroke();
      }

      ctx.fillStyle = stk.outlined ? '#171615' : '#FFFFFF';
      ctx.fillText(stk.content, 0, 1 * scale);
    } else {
      ctx.font = `600 ${fontSize}px ${EMOJI_FONT_STACK}`;
      boxW = Math.max(fontSize, ctx.measureText(stk.content).width);

      if (stk.outlined) {
        ctx.save();
        ctx.shadowColor = 'rgba(23, 22, 21, 0.24)';
        ctx.shadowBlur = 6 * scale;
        ctx.shadowOffsetY = 2 * scale;
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = Math.max(5, Math.round(fontSize * 0.18));
        ctx.strokeText(stk.content, 0, 0);
        ctx.restore();
      }
      ctx.fillStyle = '#171615';
      ctx.fillText(stk.content, 0, 0);
    }

    if (selectedStickerId && stk.id === selectedStickerId) {
      const pad = 8 * scale;
      ctx.strokeStyle = '#B83828';
      ctx.lineWidth = Math.max(1.5, 1.5 * scale);
      ctx.setLineDash([4 * scale, 3 * scale]);
      ctx.strokeRect(-boxW / 2 - pad, -boxH / 2 - pad, boxW + pad * 2, boxH + pad * 2);
    }
    ctx.restore();
  }
}

export function hitTestSticker(
  stickers: ReadonlyArray<StripSticker>,
  normX: number,
  normY: number,
  canvasWidth: number,
  canvasHeight: number,
): StripSticker | null {
  const px = normX * canvasWidth;
  const py = normY * canvasHeight;
  for (let i = stickers.length - 1; i >= 0; i -= 1) {
    const stk = stickers[i];
    if (!stk) continue;
    const sx = stk.xPct * canvasWidth;
    const sy = stk.yPct * canvasHeight;
    const halfBox = Math.max(24, stk.size * 0.72);
    if (Math.abs(px - sx) <= halfBox && Math.abs(py - sy) <= halfBox) {
      return stk;
    }
  }
  return null;
}

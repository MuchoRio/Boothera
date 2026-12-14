import { computeRelativeLuminance } from '../config/paperPatterns';
import type { PaperPatternId, PaperPatternRelief } from '../types/booth';

interface ReliefTone {
  hi: string;
  lo: string;
  shadow: string;
  gloss: string;
  invert: boolean;
  boost: number;
}

function buildReliefTone(baseColor: string, relief: PaperPatternRelief): ReliefTone {
  const isLight = computeRelativeLuminance(baseColor) > 0.34;
  const invert = relief === 'deboss';
  const boost = relief === 'raised' ? 1.3 : 1;
  const hiAlpha = isLight ? Math.min(0.95, 0.72 * boost) : Math.min(0.45, 0.24 * boost);
  const loAlpha = isLight ? Math.min(0.42, 0.16 * boost) : Math.min(0.75, 0.42 * boost);
  const lightCol = `rgba(255, 255, 255, ${hiAlpha.toFixed(2)})`;
  const darkCol = `rgba(18, 14, 12, ${loAlpha.toFixed(2)})`;
  return {
    hi: invert ? darkCol : lightCol,
    lo: invert ? lightCol : darkCol,
    shadow: isLight ? 'rgba(18, 14, 12, 0.28)' : 'rgba(0, 0, 0, 0.54)',
    gloss: `rgba(255, 255, 255, ${invert ? 0.32 : 0.88})`,
    invert,
    boost,
  };
}

function pathHeart(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number): void {
  ctx.beginPath();
  ctx.moveTo(cx, cy + size * 0.44);
  ctx.bezierCurveTo(cx - size * 0.92, cy - size * 0.1, cx - size * 0.5, cy - size * 0.8, cx, cy - size * 0.24);
  ctx.bezierCurveTo(cx + size * 0.5, cy - size * 0.8, cx + size * 0.92, cy - size * 0.1, cx, cy + size * 0.44);
}

function pathFourStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number): void {
  ctx.beginPath();
  ctx.moveTo(cx, cy - size);
  ctx.quadraticCurveTo(cx, cy, cx + size, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy + size);
  ctx.quadraticCurveTo(cx, cy, cx - size, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy - size);
}

function drawSphereBead(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, accent: string, tone: ReliefTone): void {
  const off = tone.invert ? -r * 0.18 : r * 0.22;
  ctx.save();
  ctx.fillStyle = tone.shadow;
  ctx.beginPath(); ctx.arc(cx + off, cy + off * 1.15, r * 1.02, 0, Math.PI * 2); ctx.fill();
  const hx = cx + (tone.invert ? r * 0.28 : -r * 0.32);
  const hy = cy + (tone.invert ? r * 0.28 : -r * 0.32);
  const grad = ctx.createRadialGradient(hx, hy, r * 0.08, cx, cy, r * 1.06);
  grad.addColorStop(0, tone.gloss); grad.addColorStop(0.38, accent); grad.addColorStop(1, tone.lo);
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function forEachStaggeredCell(
  width: number, height: number, step: number, rowStep: number,
  offsetX: number, offsetY: number, cb: (cx: number, cy: number) => void,
): void {
  for (let row = 0; row * rowStep < height + step; row += 1) {
    const shiftX = row % 2 === 1 ? step * 0.5 : 0;
    for (let col = -1; col * step < width + step; col += 1) {
      cb(col * step + shiftX + offsetX, row * rowStep + offsetY);
    }
  }
}

function drawGlossyStar(
  ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number,
  d: number, accent: string, tone: ReliefTone, glossRatio: number, shadowDy = d,
): void {
  ctx.fillStyle = tone.shadow;
  pathFourStar(ctx, cx + d, cy + shadowDy, size); ctx.fill();
  ctx.fillStyle = accent;
  pathFourStar(ctx, cx, cy, size); ctx.fill();
  ctx.fillStyle = tone.gloss;
  pathFourStar(ctx, cx - d * glossRatio, cy - d * glossRatio, size * glossRatio); ctx.fill();
}

export function drawTactilePatternTile(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  patternId: PaperPatternId,
  accent: string,
  baseColor: string,
  scale: number,
  relief: PaperPatternRelief,
): boolean {
  const tone = buildReliefTone(baseColor, relief);
  ctx.save();

  if (patternId === 'quilted') {
    const step = Math.max(22, Math.round(38 * scale));
    const maxDim = Math.max(width, height) + step * 2;
    ctx.lineCap = 'round';
    for (let d = -height - step; d < maxDim; d += step) {
      const lines: Array<[number, number, number, number]> = [
        [d, 0, d + height, height],
        [d + height, 0, d, height],
      ];
      for (const [x1, y1, x2, y2] of lines) {
        ctx.strokeStyle = tone.lo;
        ctx.lineWidth = Math.max(1.8, 3.2 * scale);
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();

        ctx.strokeStyle = tone.hi;
        ctx.lineWidth = Math.max(0.9, 1.3 * scale);
        ctx.beginPath(); ctx.moveTo(x1 - 1.4 * scale, y1 - 1.4 * scale); ctx.lineTo(x2 - 1.4 * scale, y2 - 1.4 * scale); ctx.stroke();
      }
    }
    const r = Math.max(2.2, 3.4 * scale);
    forEachStaggeredCell(width, height, step, step * 0.5, 0, 0, (cx, cy) => {
      drawSphereBead(ctx, cx, cy, r, accent, tone);
    });
    ctx.restore();
    return true;
  }

  if (patternId === 'puff-hearts') {
    const step = Math.round(36 * scale);
    const size = 8.4 * scale;
    const d = (tone.invert ? -1 : 1) * Math.max(1.2, 1.8 * scale * tone.boost);
    forEachStaggeredCell(width, height, step, step, step * 0.45, step * 0.5, (cx, cy) => {
      ctx.fillStyle = tone.shadow;
      pathHeart(ctx, cx + d, cy + d * 1.2, size); ctx.fill();
      ctx.fillStyle = accent;
      pathHeart(ctx, cx, cy, size); ctx.fill();
      ctx.strokeStyle = tone.gloss;
      ctx.lineWidth = Math.max(1.1, 1.7 * scale);
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(cx - size * 0.3, cy - size * 0.16, size * 0.24, Math.PI * 0.95, Math.PI * 1.65); ctx.stroke();
    });
    ctx.restore();
    return true;
  }

  if (patternId === 'pearls') {
    const step = Math.round(28 * scale);
    const r = Math.max(3, 5.8 * scale);
    forEachStaggeredCell(width, height, step, step, step * 0.4, step * 0.5, (cx, cy) => {
      drawSphereBead(ctx, cx, cy, r, accent, tone);
    });
    ctx.restore();
    return true;
  }

  if (patternId === 'ribbed') {
    const ribW = Math.max(8, Math.round(14 * scale));
    const grad = ctx.createLinearGradient(0, 0, ribW, 0);
    grad.addColorStop(0, tone.lo);
    grad.addColorStop(0.28, tone.hi);
    grad.addColorStop(0.55, accent);
    grad.addColorStop(1, tone.lo);
    ctx.globalAlpha = 0.46;
    for (let x = 0; x < width; x += ribW) {
      ctx.save();
      ctx.translate(x, 0);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, ribW, height);
      ctx.restore();
    }
    ctx.restore();
    return true;
  }

  if (patternId === 'waffle') {
    const cell = Math.max(16, Math.round(26 * scale));
    const gap = Math.max(3, Math.round(4.5 * scale));
    const box = cell - gap;
    const rad = Math.max(2, 4 * scale);
    const d = (tone.invert ? -1 : 1) * Math.max(1, 1.5 * scale * tone.boost);
    for (let y = 0; y < height + cell; y += cell) {
      for (let x = 0; x < width + cell; x += cell) {
        ctx.fillStyle = tone.lo;
        ctx.beginPath(); ctx.roundRect(x + d, y + d, box, box, rad); ctx.fill();

        ctx.fillStyle = tone.hi;
        ctx.beginPath(); ctx.roundRect(x - d * 0.65, y - d * 0.65, box, box, rad); ctx.fill();

        ctx.globalAlpha = 0.24;
        ctx.fillStyle = accent;
        ctx.beginPath(); ctx.roundRect(x, y, box, box, rad); ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
    ctx.restore();
    return true;
  }

  if (patternId === 'fluted') {
    const r = Math.max(12, Math.round(20 * scale));
    const d = (tone.invert ? -1 : 1) * Math.max(1, 1.6 * scale * tone.boost);
    for (let row = 0; row * r < height + r * 2; row += 1) {
      const shift = row % 2 === 1 ? r : 0;
      for (let col = -1; col * (r * 2) < width + r * 3; col += 1) {
        const cx = col * r * 2 + shift;
        const cy = row * r;
        ctx.strokeStyle = tone.lo;
        ctx.lineWidth = Math.max(1.6, 2.6 * scale);
        ctx.beginPath(); ctx.arc(cx + d, cy + d, r, 0, Math.PI); ctx.stroke();

        ctx.strokeStyle = tone.hi;
        ctx.lineWidth = Math.max(1.2, 2.0 * scale);
        ctx.beginPath(); ctx.arc(cx - d * 0.5, cy - d * 0.5, r, 0, Math.PI); ctx.stroke();

        ctx.globalAlpha = 0.42;
        ctx.strokeStyle = accent;
        ctx.lineWidth = Math.max(1.2, 1.8 * scale);
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI); ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }
    ctx.restore();
    return true;
  }

  if (patternId === 'puff-stars') {
    const step = Math.round(38 * scale);
    const d = (tone.invert ? -1 : 1) * Math.max(1.2, 1.8 * scale * tone.boost);
    forEachStaggeredCell(width, height, step, step, step * 0.45, step * 0.5, (cx, cy) => {
      drawGlossyStar(ctx, cx, cy, 8.8 * scale, d, accent, tone, 0.42, d * 1.2);
    });
    ctx.restore();
    return true;
  }

  if (patternId === 'linen') {
    const step = Math.max(6, Math.round(9 * scale));
    ctx.lineWidth = Math.max(0.8, 1.1 * scale);
    for (let y = 0; y < height; y += step) {
      ctx.strokeStyle = y % (step * 2) === 0 ? tone.hi : tone.lo;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
    }
    for (let x = 0; x < width; x += step) {
      ctx.strokeStyle = x % (step * 2) === 0 ? tone.hi : tone.lo;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
    }
    ctx.globalAlpha = 0.14;
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
    return true;
  }

  if (patternId === 'foil') {
    const sheen = ctx.createLinearGradient(0, 0, width, height);
    sheen.addColorStop(0, tone.hi);
    sheen.addColorStop(0.32, 'rgba(0,0,0,0)');
    sheen.addColorStop(0.54, tone.hi);
    sheen.addColorStop(0.78, 'rgba(0,0,0,0)');
    sheen.addColorStop(1, tone.lo);
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, width, height);

    const step = Math.round(40 * scale);
    const d = (tone.invert ? -1 : 1) * Math.max(1, 1.4 * scale * tone.boost);
    forEachStaggeredCell(width, height, step, step, step * 0.45, step * 0.5, (cx, cy) => {
      drawGlossyStar(ctx, cx, cy, 6.2 * scale, d, accent, tone, 0.38);
    });
    ctx.restore();
    return true;
  }

  ctx.restore();
  return false;
}

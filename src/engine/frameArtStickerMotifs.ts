import { ART_INK } from './frameArtCharacters';
import { strokeMotifCfg } from './frameArtMotifs';
import { fillDot } from './frameGalleryPrimitives';
import { traceCutShapePath } from './frameShapes';

/** Draws a patterned diagonal washi tape strip taped cleanly onto a photo corner. */
export function drawWashiTapeStrip(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  len: number,
  angle: number,
  fill = 'rgba(244, 182, 194, 0.9)',
  stripeColor = 'rgba(255, 255, 255, 0.45)',
): void {
  const h = len * 0.3;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.fillStyle = fill;
  ctx.strokeStyle = 'rgba(61, 39, 30, 0.3)';
  ctx.lineWidth = Math.max(1, len * 0.025);
  ctx.fillRect(-len / 2, -h / 2, len, h);
  ctx.strokeRect(-len / 2, -h / 2, len, h);
  ctx.fillStyle = stripeColor;
  for (let x = -len * 0.4; x < len * 0.42; x += len * 0.16) {
    ctx.fillRect(x, -h / 2, len * 0.06, h);
  }
  ctx.restore();
}

/** Draws a puffy outlined 5-point Y2K sticker star with shine glint. */
export function drawStickerStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  fill = '#FBBF24',
  stroke = ART_INK,
): void {
  ctx.save();
  strokeMotifCfg(ctx, r, stroke);
  ctx.fillStyle = fill;
  traceCutShapePath(ctx, cx - r, cy - r, r * 2, r * 2, 0, 'star');
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  fillDot(ctx, cx - r * 0.18, cy - r * 0.24, r * 0.12);
  ctx.restore();
}

/** Draws a 4-point sparkle burst surrounded by twin micro sparkle dots. */
export function drawSparkleBurst(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, fill = '#F6E08D'): void {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.quadraticCurveTo(cx + r * 0.14, cy - r * 0.14, cx + r, cy);
  ctx.quadraticCurveTo(cx + r * 0.14, cy + r * 0.14, cx, cy + r);
  ctx.quadraticCurveTo(cx - r * 0.14, cy + r * 0.14, cx - r, cy);
  ctx.quadraticCurveTo(cx - r * 0.14, cy - r * 0.14, cx, cy - r);
  ctx.fill();
  fillDot(ctx, cx + r * 0.72, cy - r * 0.64, r * 0.16);
  fillDot(ctx, cx - r * 0.68, cy + r * 0.62, r * 0.12);
  ctx.restore();
}

/** Draws glossy soap bubbles with crisp white specular arcs. */
export function drawBubbleSet(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  const bubbles: ReadonlyArray<readonly [number, number, number]> = [[0, 0, 0.44], [0.58, -0.36, 0.26], [-0.46, -0.42, 0.2]];
  ctx.save();
  for (const [dx, dy, rad] of bubbles) {
    const bx = cx + dx * r;
    const by = cy + dy * r;
    const br = rad * r;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.9)';
    ctx.lineWidth = Math.max(1.2, r * 0.065);
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    fillDot(ctx, bx - br * 0.34, by - br * 0.34, br * 0.2);
  }
  ctx.restore();
}

/** Draws a detailed vinyl record with concentric grooves and colored center label. */
export function drawVinylDisc(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, labelColor = '#D97B8A'): void {
  ctx.save();
  ctx.fillStyle = '#1E1B18';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = Math.max(1, r * 0.05);
  for (const frac of [0.8, 0.62] as const) {
    ctx.beginPath();
    ctx.arc(cx, cy, r * frac, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = labelColor;
  fillDot(ctx, cx, cy, r * 0.36);
  ctx.fillStyle = '#FAF8F4';
  fillDot(ctx, cx, cy, r * 0.11);
  ctx.restore();
}

/** Draws a retro cassette deck badge with twin reels and tape window. */
export function drawCassetteDeck(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  ctx.save();
  strokeMotifCfg(ctx, r, '#F8D477');
  ctx.fillStyle = '#2B213A';
  ctx.beginPath();
  ctx.roundRect(cx - r * 1.15, cy - r * 0.66, r * 2.3, r * 1.32, r * 0.18);
  ctx.fill();
  ctx.stroke();
  for (const dir of [-1, 1] as const) {
    ctx.fillStyle = '#F8D477';
    ctx.beginPath();
    ctx.arc(cx + dir * r * 0.5, cy, r * 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2B213A';
    fillDot(ctx, cx + dir * r * 0.5, cy, r * 0.09);
  }
  ctx.restore();
}

/** Draws crisp handwritten/display text with a soft opaque halo for gap legibility. */
export function drawGapScript(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  fontSize: number,
  color: string,
  haloColor = 'rgba(255, 252, 248, 0.92)',
): void {
  ctx.save();
  ctx.font = `italic 700 ${Math.round(fontSize)}px "Caveat", cursive, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(2.5, fontSize * 0.28);
  ctx.strokeStyle = haloColor;
  ctx.strokeText(text, cx, cy);
  ctx.fillStyle = color;
  ctx.fillText(text, cx, cy);
  ctx.restore();
}

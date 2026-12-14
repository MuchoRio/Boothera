import {
  ART_INK,
  drawCheeks,
  drawChubbyBody,
  drawGlossyEyes,
  drawPeekPaws,
  drawPointedEars,
  drawWMouth,
  setupMascotStroke,
  type MascotMode,
} from './frameArtCharacters';
import { fillDot } from './frameGalleryPrimitives';

/** Draws a chubby white bunny with tall pink-lined ears and rosy cheeks. */
export function drawOutlinedBunny(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  mode: MascotMode = 'full',
): void {
  ctx.save();
  setupMascotStroke(ctx, r);
  if (mode === 'full') drawChubbyBody(ctx, cx, cy, r, '#FFFDF9', '#FCE7F3');

  for (const dir of [-1, 1] as const) {
    ctx.save();
    ctx.translate(cx + dir * r * 0.32, cy - r * 0.66);
    ctx.rotate(dir * 0.14);
    ctx.fillStyle = '#FFFDF9';
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.19, r * 0.46, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#F7B8CC';
    ctx.beginPath();
    ctx.ellipse(0, r * 0.04, r * 0.09, r * 0.29, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.fillStyle = '#FFFDF9';
  ctx.beginPath();
  ctx.ellipse(cx, cy, r * 0.74, r * 0.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  drawCheeks(ctx, cx, cy, r, '#F9A8D4');
  drawGlossyEyes(ctx, cx, cy, r);
  ctx.fillStyle = '#F472B6';
  fillDot(ctx, cx, cy + r * 0.08, r * 0.065);
  drawWMouth(ctx, cx, cy + r * 0.14, r);
  if (mode === 'peek') drawPeekPaws(ctx, cx, cy, r, '#FFFDF9', '#FCE7F3');
  ctx.restore();
}

/** Draws a cheerful outlined frog mascot with domed glossy eyes and big smile. */
export function drawOutlinedFrog(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  mode: MascotMode = 'full',
): void {
  ctx.save();
  setupMascotStroke(ctx, r);
  if (mode === 'full') drawChubbyBody(ctx, cx, cy, r, '#74B96E', '#DCFCE7');

  for (const dir of [-1, 1] as const) {
    ctx.fillStyle = '#74B96E';
    ctx.beginPath();
    ctx.arc(cx + dir * r * 0.4, cy - r * 0.44, r * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    fillDot(ctx, cx + dir * r * 0.4, cy - r * 0.44, r * 0.14);
    ctx.fillStyle = ART_INK;
    fillDot(ctx, cx + dir * r * 0.4, cy - r * 0.44, r * 0.08);
  }

  ctx.fillStyle = '#74B96E';
  ctx.beginPath();
  ctx.ellipse(cx, cy, r * 0.78, r * 0.56, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  drawCheeks(ctx, cx, cy - r * 0.05, r);
  ctx.strokeStyle = ART_INK;
  ctx.lineWidth = Math.max(1.4, r * 0.07);
  ctx.beginPath();
  ctx.arc(cx, cy - r * 0.02, r * 0.3, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  if (mode === 'peek') {
    setupMascotStroke(ctx, r);
    drawPeekPaws(ctx, cx, cy, r, '#74B96E', '#DCFCE7');
  }
  ctx.restore();
}

/** Draws a golden shiba inu mascot with cream eyebrows, puffy muzzle, and paws. */
export function drawOutlinedShiba(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  mode: MascotMode = 'full',
): void {
  ctx.save();
  setupMascotStroke(ctx, r);
  if (mode === 'full') drawChubbyBody(ctx, cx, cy, r, '#D98F47', '#FFF6E8');
  drawPointedEars(ctx, cx, cy, r, '#D98F47', '#FFF6E8');

  ctx.fillStyle = '#D98F47';
  ctx.beginPath();
  ctx.ellipse(cx, cy, r * 0.78, r * 0.64, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FFF6E8';
  ctx.beginPath();
  ctx.ellipse(cx, cy + r * 0.22, r * 0.62, r * 0.38, 0, 0, Math.PI * 2);
  ctx.fill();
  for (const dir of [-1, 1] as const) {
    ctx.beginPath();
    ctx.ellipse(cx + dir * r * 0.24, cy - r * 0.24, r * 0.1, r * 0.06, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  drawCheeks(ctx, cx, cy + r * 0.04, r);
  drawGlossyEyes(ctx, cx, cy, r, ART_INK, 0.28, -0.05);
  ctx.fillStyle = ART_INK;
  fillDot(ctx, cx, cy + r * 0.09, r * 0.085);
  drawWMouth(ctx, cx, cy + r * 0.16, r);
  if (mode === 'peek') drawPeekPaws(ctx, cx, cy, r, '#D98F47', '#FFF6E8');
  ctx.restore();
}

/** Draws a sunny yellow outlined duckling with head tuft and orange beak. */
export function drawOutlinedDuck(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  mode: MascotMode = 'full',
): void {
  ctx.save();
  setupMascotStroke(ctx, r);
  if (mode === 'full') drawChubbyBody(ctx, cx, cy, r, '#FCD34D', '#FEF3C7');

  ctx.fillStyle = '#FCD34D';
  ctx.beginPath();
  ctx.ellipse(cx, cy - r * 0.68, r * 0.14, r * 0.22, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(cx, cy, r * 0.74, r * 0.64, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  drawCheeks(ctx, cx, cy, r);
  drawGlossyEyes(ctx, cx, cy, r, ART_INK, 0.3, -0.06);
  ctx.fillStyle = '#F97316';
  ctx.beginPath();
  ctx.ellipse(cx, cy + r * 0.12, r * 0.24, r * 0.13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  if (mode === 'peek') drawPeekPaws(ctx, cx, cy, r, '#FCD34D', '#FEF3C7');
  ctx.restore();
}

/** Draws a chunky outlined panda with black ears, eye patches, glints, and paws. */
export function drawOutlinedPanda(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  mode: MascotMode = 'full',
): void {
  ctx.save();
  setupMascotStroke(ctx, r);
  if (mode === 'full') drawChubbyBody(ctx, cx, cy, r, '#262322', '#FFFDF8');

  for (const dir of [-1, 1] as const) {
    ctx.fillStyle = '#262322';
    ctx.beginPath();
    ctx.arc(cx + dir * r * 0.55, cy - r * 0.52, r * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = '#FFFDF8';
  ctx.beginPath();
  ctx.ellipse(cx, cy, r * 0.78, r * 0.66, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  for (const dir of [-1, 1] as const) {
    ctx.fillStyle = '#262322';
    ctx.beginPath();
    ctx.ellipse(cx + dir * r * 0.3, cy - r * 0.04, r * 0.2, r * 0.16, dir * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    fillDot(ctx, cx + dir * r * 0.28, cy - r * 0.05, r * 0.065);
  }
  drawCheeks(ctx, cx, cy + r * 0.04, r);
  ctx.fillStyle = '#262322';
  fillDot(ctx, cx, cy + r * 0.12, r * 0.08);
  drawWMouth(ctx, cx, cy + r * 0.18, r);
  if (mode === 'peek') drawPeekPaws(ctx, cx, cy, r, '#262322', '#FFFDF8');
  ctx.restore();
}

import { fillDot } from './frameGalleryPrimitives';

export const ART_INK = '#3D271E';
export type MascotMode = 'peek' | 'full';

/** Configures rounded cartoon ink outline thickness proportional to mascot radius. */
export function setupMascotStroke(ctx: CanvasRenderingContext2D, r: number, color = ART_INK): number {
  const lw = Math.max(1.5, r * 0.088);
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  return lw;
}

/** Draws two outlined oval paws gripping the rim of a slot or body. */
export function drawPeekPaws(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  fur: string,
  pad: string,
): void {
  for (const dir of [-1, 1] as const) {
    const px = cx + dir * r * 0.46;
    const py = cy + r * 0.56;
    ctx.fillStyle = fur;
    ctx.beginPath();
    ctx.ellipse(px, py, r * 0.22, r * 0.16, dir * 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = pad;
    fillDot(ctx, px, py + r * 0.02, r * 0.075);
  }
}

/** Draws a chubby seated torso with tummy patch and foreground paws. */
export function drawChubbyBody(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  fur: string,
  belly: string,
): void {
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.ellipse(cx, cy + r * 0.72, r * 0.58, r * 0.46, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = belly;
  ctx.beginPath();
  ctx.ellipse(cx, cy + r * 0.76, r * 0.32, r * 0.26, 0, 0, Math.PI * 2);
  ctx.fill();
  drawPeekPaws(ctx, cx, cy + r * 0.18, r * 0.9, fur, belly);
}

/** Draws twin glossy eyes with crisp white highlight catchlights. */
export function drawGlossyEyes(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  eyeColor = '#251B16',
  dx = 0.28,
  dy = -0.04,
): void {
  for (const dir of [-1, 1] as const) {
    const ex = cx + dir * r * dx;
    const ey = cy + r * dy;
    ctx.fillStyle = eyeColor;
    fillDot(ctx, ex, ey, r * 0.105);
    ctx.fillStyle = '#FFFFFF';
    fillDot(ctx, ex - r * 0.032, ey - r * 0.036, r * 0.036);
  }
}

/** Draws a cute curved "w" mascot mouth. */
export function drawWMouth(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color = ART_INK): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.3, r * 0.068);
  ctx.beginPath();
  ctx.arc(cx - r * 0.085, cy, r * 0.085, 0.15, Math.PI - 0.1);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx + r * 0.085, cy, r * 0.085, 0.1, Math.PI - 0.15);
  ctx.stroke();
}

/** Draws twin rosy oval cheek blushes. */
export function drawCheeks(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color = 'rgba(244, 132, 152, 0.72)',
): void {
  ctx.fillStyle = color;
  for (const dir of [-1, 1] as const) {
    ctx.beginPath();
    ctx.ellipse(cx + dir * r * 0.44, cy + r * 0.16, r * 0.13, r * 0.085, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Draws pointed triangular ears (used by kitty and shiba mascots). */
export function drawPointedEars(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  fur: string,
  innerColor?: string,
): void {
  for (const dir of [-1, 1] as const) {
    ctx.fillStyle = fur;
    ctx.beginPath();
    ctx.moveTo(cx + dir * r * 0.64, cy - r * 0.16);
    ctx.lineTo(cx + dir * r * 0.72, cy - r * 0.88);
    ctx.lineTo(cx + dir * r * 0.18, cy - r * 0.56);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (innerColor) {
      ctx.fillStyle = innerColor;
      ctx.beginPath();
      ctx.moveTo(cx + dir * r * 0.56, cy - r * 0.28);
      ctx.lineTo(cx + dir * r * 0.62, cy - r * 0.7);
      ctx.lineTo(cx + dir * r * 0.28, cy - r * 0.48);
      ctx.closePath();
      ctx.fill();
    }
  }
}

/** Draws a chubby outlined teddy bear mascot in either full-body or peeking mode. */
export function drawOutlinedBear(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  fur = '#C98A55',
  mode: MascotMode = 'full',
): void {
  ctx.save();
  setupMascotStroke(ctx, r);
  if (mode === 'full') drawChubbyBody(ctx, cx, cy, r, fur, '#F9E6CE');

  for (const dir of [-1, 1] as const) {
    const ex = cx + dir * r * 0.56;
    const ey = cy - r * 0.54;
    ctx.fillStyle = fur;
    ctx.beginPath();
    ctx.arc(ex, ey, r * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#F7DFC2';
    fillDot(ctx, ex, ey, r * 0.12);
  }

  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.ellipse(cx, cy, r * 0.76, r * 0.65, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FBF0DF';
  ctx.beginPath();
  ctx.ellipse(cx, cy + r * 0.15, r * 0.27, r * 0.21, 0, 0, Math.PI * 2);
  ctx.fill();
  drawCheeks(ctx, cx, cy, r);
  drawGlossyEyes(ctx, cx, cy, r);
  ctx.fillStyle = ART_INK;
  ctx.beginPath();
  ctx.ellipse(cx, cy + r * 0.08, r * 0.085, r * 0.06, 0, 0, Math.PI * 2);
  ctx.fill();
  drawWMouth(ctx, cx, cy + r * 0.15, r);

  if (mode === 'peek') {
    setupMascotStroke(ctx, r);
    drawPeekPaws(ctx, cx, cy, r, fur, '#F9E6CE');
  }
  ctx.restore();
}

/** Draws an expressive dark/pastel kitty with glossy eyes, inner ears, optional bow, and paws. */
export function drawOutlinedKitty(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  fur = '#262222',
  withBow = false,
  mode: MascotMode = 'full',
): void {
  const isDark = fur === '#262222' || fur === '#242020' || fur === '#232020';
  const strokeInk = isDark ? '#181414' : ART_INK;
  ctx.save();
  setupMascotStroke(ctx, r, strokeInk);
  if (mode === 'full') drawChubbyBody(ctx, cx, cy, r, fur, '#F9C4D2');
  drawPointedEars(ctx, cx, cy, r, fur, '#F6A5BA');

  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.ellipse(cx, cy, r * 0.76, r * 0.63, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  drawCheeks(ctx, cx, cy, r, '#F48FB1');
  drawGlossyEyes(ctx, cx, cy, r, isDark ? '#FFF8EE' : '#251B16');
  ctx.fillStyle = '#F48FB1';
  ctx.beginPath();
  ctx.ellipse(cx, cy + r * 0.1, r * 0.07, r * 0.05, 0, 0, Math.PI * 2);
  ctx.fill();
  drawWMouth(ctx, cx, cy + r * 0.16, r, isDark ? '#F9C4D2' : ART_INK);

  if (withBow) {
    const bx = cx - r * 0.46;
    const by = cy - r * 0.52;
    setupMascotStroke(ctx, r * 0.72, ART_INK);
    ctx.fillStyle = '#F472B6';
    for (const dir of [-1, 1] as const) {
      ctx.beginPath();
      ctx.ellipse(bx + dir * r * 0.17, by, r * 0.18, r * 0.12, dir * -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    fillDot(ctx, bx, by, r * 0.08);
  }
  if (mode === 'peek') {
    setupMascotStroke(ctx, r, strokeInk);
    drawPeekPaws(ctx, cx, cy, r, fur, '#F9C4D2');
  }
  ctx.restore();
}

/** Draws a puffy outlined butter-toast mascot with melting butter pat and waving arms. */
export function drawOutlinedToast(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  waving = true,
): void {
  ctx.save();
  setupMascotStroke(ctx, r);
  if (waving) {
    for (const dir of [-1, 1] as const) {
      ctx.beginPath();
      ctx.moveTo(cx + dir * r * 0.66, cy + r * 0.12);
      ctx.quadraticCurveTo(cx + dir * r * 0.94, cy - r * 0.12, cx + dir * r * 0.88, cy - r * 0.28);
      ctx.stroke();
      ctx.fillStyle = '#C68246';
      fillDot(ctx, cx + dir * r * 0.88, cy - r * 0.28, r * 0.09);
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#C68246';
  ctx.beginPath(); ctx.roundRect(cx - r * 0.74, cy - r * 0.36, r * 1.48, r * 1.02, r * 0.22); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(cx, cy - r * 0.34, r * 0.82, r * 0.36, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FBF0DC';
  ctx.beginPath(); ctx.roundRect(cx - r * 0.56, cy - r * 0.24, r * 1.12, r * 0.78, r * 0.15); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx, cy - r * 0.3, r * 0.64, r * 0.24, 0, 0, Math.PI * 2); ctx.fill();

  ctx.save();
  ctx.translate(cx + r * 0.08, cy - r * 0.52);
  ctx.rotate(-0.18);
  ctx.fillStyle = '#FFE066';
  ctx.beginPath(); ctx.roundRect(-r * 0.22, -r * 0.14, r * 0.44, r * 0.28, r * 0.06); ctx.fill(); ctx.stroke();
  ctx.restore();

  drawCheeks(ctx, cx, cy, r, 'rgba(239, 126, 134, 0.72)');
  drawGlossyEyes(ctx, cx, cy, r, ART_INK, 0.24, 0.0);
  drawWMouth(ctx, cx, cy + r * 0.14, r);
  ctx.restore();
}

import { clampBlurIntensity, isBlurActive, type BlurEffectConfig } from '../config/blurEffect';

export interface BlurRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface BlurSourceRect {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

const SHAKE_TAP_STEPS = 11;
const ZOOM_TAP_STEPS = 11;
const SPIN_TAP_STEPS = 11;
const SOFT_FALLBACK_TAPS: ReadonlyArray<readonly [number, number]> = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
  [-0.72, -0.72],
  [0.72, -0.72],
  [-0.72, 0.72],
  [0.72, 0.72],
];

function buildNormalizedWeights(count: number, centerBias: number): number[] {
  const mid = (count - 1) / 2;
  const raw: number[] = [];
  let sum = 0;
  for (let i = 0; i < count; i += 1) {
    const dist = mid > 0 ? Math.abs(i - mid) / mid : 0;
    const w = Math.exp(-dist * dist * centerBias);
    raw.push(w);
    sum += w;
  }
  return raw.map((w) => w / Math.max(1e-6, sum));
}

function drawShakedMotionBlur(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  src: BlurSourceRect,
  dst: BlurRect,
  filterCss: string,
  t: number,
): void {
  const minSide = Math.max(1, Math.min(dst.width, dst.height));
  const maxTravel = minSide * (0.012 + t * 0.056);
  // Slight -11 deg handheld camera-shake angle mirrors candid chaotic meme motion
  const angleRad = (-11 * Math.PI) / 180;
  const dirX = Math.cos(angleRad);
  const dirY = Math.sin(angleRad);
  const padX = Math.ceil(Math.abs(maxTravel * dirX) + minSide * 0.015);
  const padY = Math.ceil(Math.abs(maxTravel * dirY) + minSide * 0.015);
  const drawW = dst.width + padX * 2;
  const drawH = dst.height + padY * 2;
  const baseX = dst.x - padX;
  const baseY = dst.y - padY;

  const microBlur = Math.max(0.4, minSide * (0.002 + t * 0.006));
  const tapFilter = filterCss && filterCss !== 'none' ? `${filterCss} blur(${microBlur.toFixed(1)}px)` : `blur(${microBlur.toFixed(1)}px)`;
  const weights = buildNormalizedWeights(SHAKE_TAP_STEPS, 1.35);

  ctx.save();
  ctx.beginPath();
  ctx.rect(dst.x, dst.y, dst.width, dst.height);
  ctx.clip();
  ctx.filter = tapFilter;

  // Base opaque pass prevents background bleed-through before directional streak taps
  ctx.globalAlpha = 1;
  ctx.drawImage(img, src.sx, src.sy, src.sw, src.sh, baseX, baseY, drawW, drawH);

  const mid = (SHAKE_TAP_STEPS - 1) / 2;
  let accumAlpha = 0.22;
  for (let i = 0; i < SHAKE_TAP_STEPS; i += 1) {
    const norm = (i - mid) / mid;
    const jitterY = Math.sin(i * 2.1) * minSide * 0.0035 * t;
    const dx = norm * maxTravel * dirX;
    const dy = norm * maxTravel * dirY + jitterY;
    const w = weights[i] ?? 0.09;
    accumAlpha += w;
    ctx.globalAlpha = Math.min(1, w / Math.max(0.18, accumAlpha));
    ctx.drawImage(img, src.sx, src.sy, src.sw, src.sh, baseX + dx, baseY + dy, drawW, drawH);
  }
  ctx.restore();
}

function drawZoomPanicBlur(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  src: BlurSourceRect,
  dst: BlurRect,
  filterCss: string,
  t: number,
): void {
  const minSide = Math.max(1, Math.min(dst.width, dst.height));
  const maxExtraScale = 0.045 + t * 0.23;
  const microBlur = Math.max(0.3, minSide * (0.0015 + t * 0.0045));
  const tapFilter = filterCss && filterCss !== 'none' ? `${filterCss} blur(${microBlur.toFixed(1)}px)` : `blur(${microBlur.toFixed(1)}px)`;

  ctx.save();
  ctx.beginPath();
  ctx.rect(dst.x, dst.y, dst.width, dst.height);
  ctx.clip();
  ctx.filter = tapFilter;

  const cx = dst.x + dst.width / 2;
  const cy = dst.y + dst.height / 2;
  const baseScale = 1 + 0.015 + t * 0.025;

  // Draw innermost base frame first, then layer radially expanding speed-zoom taps
  for (let i = 0; i < ZOOM_TAP_STEPS; i += 1) {
    const frac = i / (ZOOM_TAP_STEPS - 1);
    const scale = baseScale + frac * maxExtraScale;
    const w = dst.width * scale;
    const h = dst.height * scale;
    // Tiny organic handheld tilt jitter prevents sterile synthetic concentric rings
    const jitterX = Math.cos(i * 1.7) * minSide * 0.003 * t * frac;
    const jitterY = Math.sin(i * 2.3) * minSide * 0.003 * t * frac;
    ctx.globalAlpha = i === 0 ? 1 : (1 - frac * 0.42) / (i + 1.15);
    ctx.drawImage(img, src.sx, src.sy, src.sw, src.sh, cx - w / 2 + jitterX, cy - h / 2 + jitterY, w, h);
  }
  ctx.restore();
}

function drawSpinDizzyBlur(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  src: BlurSourceRect,
  dst: BlurRect,
  filterCss: string,
  t: number,
): void {
  const minSide = Math.max(1, Math.min(dst.width, dst.height));
  const maxAngleRad = ((2.2 + t * 9.8) * Math.PI) / 180;
  // Scale slightly above diagonal rotation bound so rotated corners never expose dark gaps
  const safeScale = 1 + Math.sin(maxAngleRad) * (Math.max(dst.width, dst.height) / minSide) + 0.03;
  const drawW = dst.width * safeScale;
  const drawH = dst.height * safeScale;
  const microBlur = Math.max(0.3, minSide * (0.0015 + t * 0.0045));
  const tapFilter = filterCss && filterCss !== 'none' ? `${filterCss} blur(${microBlur.toFixed(1)}px)` : `blur(${microBlur.toFixed(1)}px)`;
  const weights = buildNormalizedWeights(SPIN_TAP_STEPS, 1.3);

  ctx.save();
  ctx.beginPath();
  ctx.rect(dst.x, dst.y, dst.width, dst.height);
  ctx.clip();
  ctx.translate(dst.x + dst.width / 2, dst.y + dst.height / 2);
  ctx.filter = tapFilter;

  ctx.globalAlpha = 1;
  ctx.drawImage(img, src.sx, src.sy, src.sw, src.sh, -drawW / 2, -drawH / 2, drawW, drawH);

  const mid = (SPIN_TAP_STEPS - 1) / 2;
  let accumAlpha = 0.24;
  for (let i = 0; i < SPIN_TAP_STEPS; i += 1) {
    const norm = (i - mid) / mid;
    const angle = norm * maxAngleRad;
    const w = weights[i] ?? 0.09;
    accumAlpha += w;
    ctx.save();
    ctx.rotate(angle);
    ctx.globalAlpha = Math.min(1, w / Math.max(0.18, accumAlpha));
    ctx.drawImage(img, src.sx, src.sy, src.sw, src.sh, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();
  }
  ctx.restore();
}

function drawSoftOpticalBlur(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  src: BlurSourceRect,
  dst: BlurRect,
  filterCss: string,
  t: number,
): void {
  const minSide = Math.max(1, Math.min(dst.width, dst.height));
  const blurPx = Math.max(1, minSide * (0.004 + t * 0.022));
  const pad = Math.ceil(blurPx * 2.2);
  const combinedFilter =
    filterCss && filterCss !== 'none' ? `${filterCss} blur(${blurPx.toFixed(1)}px)` : `blur(${blurPx.toFixed(1)}px)`;

  ctx.save();
  ctx.beginPath();
  ctx.rect(dst.x, dst.y, dst.width, dst.height);
  ctx.clip();
  ctx.filter = combinedFilter;
  ctx.drawImage(img, src.sx, src.sy, src.sw, src.sh, dst.x - pad, dst.y - pad, dst.width + pad * 2, dst.height + pad * 2);

  // Subtle multi-tap softening also guarantees visible blur on WebKit builds that ignore ctx.filter
  const scatter = minSide * (0.003 + t * 0.011);
  ctx.filter = filterCss || 'none';
  for (let i = 0; i < SOFT_FALLBACK_TAPS.length; i += 1) {
    const [ox, oy] = SOFT_FALLBACK_TAPS[i]!;
    ctx.globalAlpha = 0.08 + t * 0.06;
    ctx.drawImage(
      img,
      src.sx,
      src.sy,
      src.sw,
      src.sh,
      dst.x - pad + ox * scatter,
      dst.y - pad + oy * scatter,
      dst.width + pad * 2,
      dst.height + pad * 2,
    );
  }
  ctx.restore();
}

export function drawImageWithBlur(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  src: BlurSourceRect,
  dst: BlurRect,
  filterCss: string,
  blur?: BlurEffectConfig,
): void {
  if (!isBlurActive(blur) || !blur) {
    ctx.filter = filterCss || 'none';
    ctx.drawImage(img, src.sx, src.sy, src.sw, src.sh, dst.x, dst.y, dst.width, dst.height);
    ctx.filter = 'none';
    return;
  }

  const t = clampBlurIntensity(blur.intensity) / 100;
  if (blur.mode === 'shake') {
    drawShakedMotionBlur(ctx, img, src, dst, filterCss, t);
  } else if (blur.mode === 'zoom') {
    drawZoomPanicBlur(ctx, img, src, dst, filterCss, t);
  } else if (blur.mode === 'spin') {
    drawSpinDizzyBlur(ctx, img, src, dst, filterCss, t);
  } else {
    drawSoftOpticalBlur(ctx, img, src, dst, filterCss, t);
  }
}

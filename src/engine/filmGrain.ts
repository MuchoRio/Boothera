import type { GrainLevel } from '../types/booth';

const NOISE_TILE_SIZE = 160;
const noiseTileCache = new Map<number, HTMLCanvasElement>();

export function resolveGrainAlpha(grainLevel: GrainLevel, filterGrainAlpha: number): number {
  if (grainLevel === 'off') {
    return 0;
  }
  if (grainLevel === 'strong') {
    return 0.18;
  }
  return Math.max(filterGrainAlpha * 2.2, 0.08);
}

export function createOrganicNoiseBytes(size: number, seed: number): Uint8ClampedArray {
  const bytes = new Uint8ClampedArray(size * size * 4);
  let state = ((seed + 1) * 2654435761) >>> 0;

  for (let i = 0; i < bytes.length; i += 4) {
    state = (state * 1664525 + 1013904223) >>> 0;
    const r1 = (state >>> 24) & 255;
    state = (state * 1664525 + 1013904223) >>> 0;
    const r2 = (state >>> 24) & 255;
    const lum = (r1 + r2) >> 1;
    bytes[i] = lum;
    bytes[i + 1] = lum;
    bytes[i + 2] = lum;
    bytes[i + 3] = 255;
  }
  return bytes;
}

function getCachedNoiseTile(seed: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') {
    return null;
  }
  const bucket = Math.abs(seed) % 6;
  const cached = noiseTileCache.get(bucket);
  if (cached) {
    return cached;
  }
  const tile = document.createElement('canvas');
  tile.width = NOISE_TILE_SIZE;
  tile.height = NOISE_TILE_SIZE;
  const tileCtx = tile.getContext('2d');
  if (!tileCtx) {
    return null;
  }
  const imageData = tileCtx.createImageData(NOISE_TILE_SIZE, NOISE_TILE_SIZE);
  imageData.data.set(createOrganicNoiseBytes(NOISE_TILE_SIZE, bucket));
  tileCtx.putImageData(imageData, 0, 0);
  noiseTileCache.set(bucket, tile);
  return tile;
}

export function drawOrganicFilmGrain(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  alpha: number,
  seed: number,
): void {
  if (alpha <= 0 || w <= 0 || h <= 0) {
    return;
  }
  const tile = getCachedNoiseTile(seed);
  if (!tile) {
    return;
  }
  const pattern = ctx.createPattern(tile, 'repeat');
  if (!pattern) {
    return;
  }

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.globalCompositeOperation = 'overlay';
  ctx.globalAlpha = Math.min(0.45, alpha);
  const ox = (Math.abs(seed) * 37) % 64;
  const oy = (Math.abs(seed) * 53) % 64;
  ctx.translate(-ox, -oy);
  ctx.fillStyle = pattern;
  ctx.fillRect(x + ox, y + oy, w, h);
  ctx.restore();
}

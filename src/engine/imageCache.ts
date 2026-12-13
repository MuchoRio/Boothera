export const IMAGE_CACHE_MAX_ENTRIES = 96;

const imageCache = new Map<string, HTMLImageElement>();

export function getImageCacheSize(): number {
  return imageCache.size;
}

export function clearImageCache(): void {
  imageCache.clear();
}

/**
 * Loads and caches an image element (LRU capped at 96 entries) for synchronous
 * canvas redraws across both Classic Strip and Sample Match renderers.
 */
export function loadCachedImage(src: string): Promise<HTMLImageElement> {
  const existing = imageCache.get(src);
  if (existing && existing.complete && existing.naturalWidth > 0) {
    // Refresh entry position so hot motion frames remain in MRU order.
    imageCache.delete(src);
    imageCache.set(src, existing);
    return Promise.resolve(existing);
  }
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      if (imageCache.has(src)) {
        imageCache.delete(src);
      }
      while (imageCache.size >= IMAGE_CACHE_MAX_ENTRIES) {
        const oldestKey = imageCache.keys().next().value;
        if (!oldestKey) break;
        imageCache.delete(oldestKey);
      }
      imageCache.set(src, img);
      resolve(img);
    };
    img.onerror = () => reject(new Error('Failed to load image asset.'));
    img.src = src;
  });
}

/**
 * Renders a subtle darkroom edge vignette onto the given rectangular panel.
 */
export function drawVignette(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const radius = Math.hypot(w, h) * 0.55;
  const grad = ctx.createRadialGradient(cx, cy, radius * 0.35, cx, cy, radius);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
  grad.addColorStop(1, 'rgba(12, 10, 9, 0.42)');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
}

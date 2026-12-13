import { afterEach, describe, expect, it } from 'vitest';
import {
  IMAGE_CACHE_MAX_ENTRIES,
  clearImageCache,
  getImageCacheSize,
  loadCachedImage,
} from '../engine/imageCache';

describe('imageCache LRU eviction', () => {
  const originalImage = globalThis.Image;

  afterEach(() => {
    clearImageCache();
    globalThis.Image = originalImage;
  });

  it('caps at 96 entries and evicts the least recently used entry instead of MRU hits', async () => {
    let loads = 0;
    class MockImage {
      complete = false;
      naturalWidth = 0;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      private _src = '';

      set src(value: string) {
        this._src = value;
        loads += 1;
        this.complete = true;
        this.naturalWidth = 100;
        this.onload?.();
      }
      get src() {
        return this._src;
      }
    }
    globalThis.Image = MockImage as unknown as typeof Image;

    for (let i = 0; i < IMAGE_CACHE_MAX_ENTRIES; i += 1) {
      await loadCachedImage(`img-${i}`);
    }
    expect(getImageCacheSize()).toBe(IMAGE_CACHE_MAX_ENTRIES);
    expect(loads).toBe(IMAGE_CACHE_MAX_ENTRIES);

    // Touch img-0 so img-1 becomes the least recently used entry.
    await loadCachedImage('img-0');
    expect(loads).toBe(IMAGE_CACHE_MAX_ENTRIES);

    await loadCachedImage('img-new');
    expect(getImageCacheSize()).toBe(IMAGE_CACHE_MAX_ENTRIES);
    expect(loads).toBe(IMAGE_CACHE_MAX_ENTRIES + 1);

    // img-0 must still be cached (no reload); img-1 must have been evicted (reloads).
    await loadCachedImage('img-0');
    expect(loads).toBe(IMAGE_CACHE_MAX_ENTRIES + 1);
    await loadCachedImage('img-1');
    expect(loads).toBe(IMAGE_CACHE_MAX_ENTRIES + 2);
  });
});

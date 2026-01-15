import { describe, expect, it } from 'vitest';
import {
  MAX_STICKER_SIZE,
  MIN_STICKER_SIZE,
  STICKER_CATEGORIES,
  clampStickerPosition,
  clampStickerRotation,
  clampStickerSize,
  createSticker,
} from '../config/stickers';

describe('stickers', () => {
  it('provides 7 iOS sticker categories with 100+ items', () => {
    expect(STICKER_CATEGORIES).toHaveLength(7);
    const total = STICKER_CATEGORIES.reduce((sum, cat) => sum + cat.items.length, 0);
    expect(total).toBeGreaterThanOrEqual(100);
  });

  it('creates stickers with outlined defaults and ignores blank inputs', () => {
    expect(createSticker('   ', 0)).toBeNull();

    const emoji = createSticker('❤️', 0);
    const tag = createSticker('BESTIE', 1);
    const outlinedEmoji = createSticker('🫶', 2, true);
    expect(emoji?.outlined).toBe(false);
    expect(tag?.outlined).toBe(true);
    expect(outlinedEmoji?.outlined).toBe(true);
  });

  it('clamps sticker coordinates, size, and rotation safely', () => {
    expect(clampStickerPosition(-0.5)).toBe(0.05);
    expect(clampStickerPosition(1.4)).toBe(0.95);
    expect(clampStickerSize(4)).toBe(MIN_STICKER_SIZE);
    expect(clampStickerSize(200)).toBe(MAX_STICKER_SIZE);
    expect(clampStickerRotation(-120)).toBe(-45);
    expect(clampStickerRotation(120)).toBe(45);
  });
});

import { describe, expect, it, vi } from 'vitest';
import {
  MAX_STICKER_SIZE,
  MIN_STICKER_SIZE,
  STICKER_CATEGORIES,
  clampStickerPosition,
  clampStickerRotation,
  clampStickerSize,
  createSticker,
  isPlainTagText,
} from '../config/stickers';
import { drawStickers } from '../engine/stickerRenderer';
import { VECTOR_STICKERS } from '../engine/vectorStickers';

describe('stickers', () => {
  it('provides 11 sticker categories including 28 vector Deco stickers', () => {
    expect(STICKER_CATEGORIES).toHaveLength(11);
    expect(VECTOR_STICKERS).toHaveLength(28);
    const total = STICKER_CATEGORIES.reduce((sum, cat) => sum + cat.items.length, 0);
    expect(total).toBeGreaterThanOrEqual(200);
  });

  it('creates vector, emoji, and tag stickers with right defaults and ignores blank inputs', () => {
    expect(createSticker('   ', 0)).toBeNull();

    const vec = createSticker('vec:bubble-cute', 0);
    const emoji = createSticker('❤️', 1);
    const tag = createSticker('BESTIE', 2);
    const outlinedEmoji = createSticker('🫶', 3, true);
    expect(vec?.content).toBe('vec:bubble-cute');
    expect(vec?.outlined).toBe(true);
    expect(isPlainTagText('vec:bow')).toBe(false);
    expect(emoji?.outlined).toBe(false);
    expect(tag?.outlined).toBe(true);
    expect(outlinedEmoji?.outlined).toBe(true);
  });

  it('renders vector, tag, and emoji stickers cleanly onto 2D canvas', () => {
    const ctx = {
      save: vi.fn(), restore: vi.fn(), translate: vi.fn(), rotate: vi.fn(),
      beginPath: vi.fn(), closePath: vi.fn(), moveTo: vi.fn(), lineTo: vi.fn(),
      arc: vi.fn(), arcTo: vi.fn(), bezierCurveTo: vi.fn(), quadraticCurveTo: vi.fn(),
      ellipse: vi.fn(), roundRect: vi.fn(), clip: vi.fn(), fill: vi.fn(), stroke: vi.fn(),
      fillRect: vi.fn(), strokeRect: vi.fn(), fillText: vi.fn(), strokeText: vi.fn(),
      measureText: vi.fn(() => ({ width: 40 })), setLineDash: vi.fn(),
    } as unknown as CanvasRenderingContext2D;

    const stickers = VECTOR_STICKERS.map((v, i) => createSticker(v.content, i)!);
    stickers.push(createSticker('BESTIE', 16)!, createSticker('🫶', 17, true)!);
    expect(() => drawStickers(ctx, stickers, 500, 700, 1, stickers[0]?.id)).not.toThrow();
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

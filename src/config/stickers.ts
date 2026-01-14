import type { StripSticker } from '../types/booth';

export type StickerCategoryId = 'love' | 'faces' | 'poses' | 'cute' | 'sparkle' | 'vibe' | 'tags';

export interface StickerCategory {
  id: StickerCategoryId;
  label: string;
  isTag?: boolean;
  items: readonly string[];
}

export const STICKER_CATEGORIES: readonly StickerCategory[] = [
  {
    id: 'love',
    label: 'Love',
    items: ['❤️', '🩷', '🩵', '🤍', '🫶', '🫰', '💕', '💖', '💘', '❤️‍🔥', '💋', '💌', '💐', '🌹', '🥰', '😍', '💍', '💝'],
  },
  {
    id: 'faces',
    label: 'Faces',
    items: ['🥹', '🥺', '😊', '😘', '😜', '🤪', '🤭', '🫣', '🫠', '🫡', '😎', '🤩', '🥳', '😇', '😭', '😤', '🙈', '😴'],
  },
  {
    id: 'poses',
    label: 'Hands',
    items: ['✌️', '🤞', '🫶', '🫰', '🤟', '🤙', '👌', '👍', '👏', '🙌', '🤝', '🙏', '👋', '💅', '🤳', '🤘', '🫶🏻', '✌️🏻'],
  },
  {
    id: 'cute',
    label: 'Cute',
    items: ['🎀', '🌸', '🌷', '🌼', '🦋', '🧸', '🐰', '🐱', '🐶', '🐻', '🐼', '🐥', '🍓', '🍒', '🍑', '🍰', '🧁', '🧋'],
  },
  {
    id: 'sparkle',
    label: 'Sky',
    items: ['✨', '⭐', '🌟', '💫', '⚡', '🔥', '🌈', '☀️', '🌙', '☁️', '🫧', '❄️', '🪩', '🎈', '🎆', '🌊', '💥', '🎇'],
  },
  {
    id: 'vibe',
    label: 'Booth',
    items: ['📸', '🎞️', '🎥', '🎧', '🎵', '🎶', '💿', '🕶️', '👑', '💎', '🎉', '🎊', '🥂', '✈️', '💌', '📱', '🎤', '🍾'],
  },
  {
    id: 'tags',
    label: 'Tags',
    isTag: true,
    items: ['LOVE', 'BESTIE', 'XOXO', 'SEOUL', 'CUTE', '2026', 'BFFS', 'MINE'],
  },
];

export const CAPTION_EMOJI_CHIPS: readonly string[] = [
  '❤️',
  '🫶',
  '🩷',
  '✨',
  '🎀',
  '🌸',
  '🧸',
  '🥹',
  '✌️',
  '🦋',
];

export const MIN_STICKER_SIZE = 20;
export const MAX_STICKER_SIZE = 76;
export const DEFAULT_STICKER_SIZE = 38;
export const MAX_STICKER_TEXT_LENGTH = 12;

export function clampStickerPosition(value: number): number {
  if (!Number.isFinite(value)) {
    return 0.5;
  }
  return Math.min(0.95, Math.max(0.05, value));
}

export function clampStickerSize(size: number): number {
  if (!Number.isFinite(size)) {
    return DEFAULT_STICKER_SIZE;
  }
  return Math.min(MAX_STICKER_SIZE, Math.max(MIN_STICKER_SIZE, Math.round(size)));
}

export function clampStickerRotation(deg: number): number {
  if (!Number.isFinite(deg)) {
    return 0;
  }
  return Math.min(45, Math.max(-45, Math.round(deg)));
}

export function isPlainTagText(content: string): boolean {
  return /^[A-Za-z0-9\s!?.&+-]+$/.test(content);
}

export function createSticker(
  rawContent: string,
  existingCount: number,
  outlined?: boolean,
): StripSticker | null {
  const cleaned = rawContent.trim().slice(0, MAX_STICKER_TEXT_LENGTH);
  if (!cleaned) {
    return null;
  }

  const colOffset = (existingCount % 3) * 0.16;
  const rowOffset = (Math.floor(existingCount / 3) % 4) * 0.14;

  const id =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `stk-${Date.now()}-${existingCount}`;

  return {
    id,
    content: cleaned,
    xPct: clampStickerPosition(0.32 + colOffset),
    yPct: clampStickerPosition(0.24 + rowOffset),
    size: DEFAULT_STICKER_SIZE,
    rotation: 0,
    outlined: outlined ?? isPlainTagText(cleaned),
  };
}

import { VECTOR_STICKER_PREFIX, VECTOR_STICKERS } from '../engine/vectorStickers';
import type { StripSticker } from '../types/booth';

export type StickerCategoryId = 'deco' | 'love' | 'faces' | 'poses' | 'cute' | 'critters' | 'cafe' | 'y2k' | 'sparkle' | 'vibe' | 'tags';

export interface StickerCategory {
  id: StickerCategoryId;
  label: string;
  isTag?: boolean;
  isVector?: boolean;
  items: readonly string[];
}

export const STICKER_CATEGORIES: readonly StickerCategory[] = [
  {
    id: 'deco',
    label: 'Deco',
    isVector: true,
    items: VECTOR_STICKERS.map((s) => s.content),
  },
  {
    id: 'love',
    label: 'Love',
    items: ['❤️', '🩷', '🩵', '🤍', '🫶', '🫰', '💕', '💖', '💘', '❤️‍🔥', '💋', '💌', '💐', '🌹', '🥰', '😍', '💍', '💝'],
  },
  {
    id: 'faces',
    label: 'Faces',
    items: ['🥹', '🥺', '😊', '😘', '😜', '🤪', '🤭', '🫣', '🫠', '🫡', '😎', '🤩', '🥳', '😇', '😭', '😤', '🙈', '😴', '😸', '😻', '😽', '🙀', '😼', '🐱'],
  },
  {
    id: 'poses',
    label: 'Hands',
    items: ['✌️', '🤞', '🫶', '🫰', '🤟', '🤙', '👌', '👍', '👏', '🙌', '🤝', '🙏', '👋', '💅', '🤳', '🤘', '🫶🏻', '✌️🏻'],
  },
  {
    id: 'cute',
    label: 'Cute',
    items: ['🎀', '🌸', '🌷', '🌼', '🦋', '🧸', '🐰', '🐱', '🐶', '🦊', '🐻', '🐼', '🐥', '🍓', '🍒', '🍑', '🍰', '🧁', '🧋', '🐾', '🦴', '🥕', '🎋', '🍯'],
  },
  {
    id: 'critters',
    label: 'Critters',
    items: ['🦊', '🐶', '🐱', '🐰', '🐻', '🐼', '🐸', '🐧', '🐹', '🐨', '🐯', '🦁', '🐺', '🦝', '🐻‍❄️', '🦦', '🦥', '🦔', '🐿️', '🐇', '🐕', '🐈', '🐩', '🦆', '🐣', '🦄', '🦭', '🐝', '🐞', '🐾'],
  },
  {
    id: 'cafe',
    label: 'Cafe',
    items: ['🥐', '🥞', '🧇', '🍩', '🍪', '🍮', '🍨', '🍧', '🍡', '🍵', '☕', '🥤', '🍫', '🍬', '🍭', '🥧', '🍇', '🍉'],
  },
  {
    id: 'y2k',
    label: 'Y2K',
    items: ['👾', '🕹️', '📼', '📻', '📟', '🦋', '💿', '⚡', '🎧', '🩵', '🪩', '🛸', '🪐', '🔮', '🧷', '🛼', '⭐', '💎'],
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
    items: [
      'LOVE', 'BESTIE', 'XOXO', 'SEOUL', 'CUTE', '2026', 'BFFS', 'MINE',
      'SO CUTE', 'Y2K', 'MAIN CHAR', 'DATE NIGHT', 'BDAY', 'SLAY', 'MEMORY', 'LUCKY',
    ],
  },
];

export const CAPTION_EMOJI_CHIPS: readonly string[] = [
  '❤️',
  '🫶',
  '🩷',
  '✨',
  '🎀',
  '🌸',
  '🦊',
  '🐶',
  '🐱',
  '🐰',
  '🐻',
  '🐼',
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
  if (content.startsWith(VECTOR_STICKER_PREFIX)) return false;
  return /^[A-Za-z0-9\s!?.&+-]+$/.test(content);
}

export function createSticker(
  rawContent: string,
  existingCount: number,
  outlined?: boolean,
): StripSticker | null {
  const isVec = rawContent.startsWith(VECTOR_STICKER_PREFIX);
  const cleaned = isVec ? rawContent.trim() : rawContent.trim().slice(0, MAX_STICKER_TEXT_LENGTH);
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
    outlined: outlined ?? (isVec || isPlainTagText(cleaned)),
  };
}

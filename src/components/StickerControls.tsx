import { useEffect, useRef, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  MAX_STICKER_SIZE,
  MAX_STICKER_TEXT_LENGTH,
  MIN_STICKER_SIZE,
  STICKER_CATEGORIES,
  type StickerCategoryId,
} from '../config/stickers';
import {
  drawVectorSticker,
  getVectorStickerId,
  getVectorStickerLabel,
  isVectorSticker,
} from '../engine/vectorStickers';
import type { StripSticker } from '../types/booth';

function VectorStickerButton({ content, onAdd }: { content: string; onAdd: () => void }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const label = getVectorStickerLabel(content);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.save();
    ctx.translate(c.width / 2, c.height / 2);
    drawVectorSticker(ctx, getVectorStickerId(content), c.width * 0.78, true);
    ctx.restore();
  }, [content]);
  return (
    <button
      type="button"
      title={label}
      aria-label={`Add sticker ${label}`}
      onClick={onAdd}
      className="inline-flex h-12 items-center justify-center rounded-xl border p-1 transition-transform active:scale-95"
      style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
    >
      <canvas ref={ref} width={40} height={40} className="h-9 w-9" />
    </button>
  );
}

interface StickerControlsProps {
  stickers: ReadonlyArray<StripSticker>;
  selectedStickerId: string | null;
  onAddSticker: (content: string, outlined?: boolean) => void;
  onUpdateSticker: (id: string, patch: { size?: number; rotation?: number; outlined?: boolean }) => void;
  onRemoveSticker: (id: string) => void;
  onClearStickers: () => void;
}

export function StickerControls({
  stickers,
  selectedStickerId,
  onAddSticker,
  onUpdateSticker,
  onRemoveSticker,
  onClearStickers,
}: StickerControlsProps) {
  const [categoryId, setCategoryId] = useState<StickerCategoryId>('deco');
  const [customText, setCustomText] = useState<string>('');

  const activeCategory =
    STICKER_CATEGORIES.find((cat) => cat.id === categoryId) ?? STICKER_CATEGORIES[0]!;
  const selectedSticker =
    stickers.find((s) => s.id === selectedStickerId) ?? stickers[stickers.length - 1] ?? null;

  const handleAddCustom = () => {
    if (!customText.trim()) return;
    onAddSticker(customText);
    setCustomText('');
  };

  return (
    <div className="space-y-3">
      <div
        className="flex flex-wrap gap-1 rounded-xl border p-1"
        style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
      >
        {STICKER_CATEGORIES.map((cat) => {
          const active = cat.id === categoryId;
          return (
            <button
              key={cat.id}
              type="button"
              aria-pressed={active}
              onClick={() => setCategoryId(cat.id)}
              className="h-9 flex-1 whitespace-nowrap shrink-0 rounded-lg px-2 text-xs font-semibold"
              style={{
                backgroundColor: active ? 'var(--hb-surface)' : 'transparent',
                color: active ? 'var(--hb-ink)' : 'var(--hb-muted)',
              }}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {activeCategory.isVector ? (
        <div className="grid max-h-[168px] grid-cols-4 gap-1.5 overflow-y-auto pr-0.5">
          {activeCategory.items.map((item) => (
            <VectorStickerButton key={item} content={item} onAdd={() => onAddSticker(item, true)} />
          ))}
        </div>
      ) : activeCategory.isTag ? (
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
          {activeCategory.items.map((item) => (
            <button
              key={item}
              type="button"
              aria-label={`Add sticker ${item}`}
              onClick={() => onAddSticker(item, true)}
              className="inline-flex h-10 shrink-0 items-center justify-center whitespace-nowrap rounded-xl border px-2 text-xs font-bold"
              style={{
                backgroundColor: 'var(--hb-surface-alt)',
                borderColor: 'var(--hb-border)',
                color: 'var(--hb-ink)',
              }}
            >
              {item}
            </button>
          ))}
        </div>
      ) : (
        <div className="grid max-h-[156px] grid-cols-6 gap-1.5 overflow-y-auto pr-0.5">
          {activeCategory.items.map((item) => (
            <button
              key={item}
              type="button"
              aria-label={`Add sticker ${item}`}
              onClick={() => onAddSticker(item)}
              className="inline-flex h-11 items-center justify-center rounded-xl border text-lg transition-transform active:scale-95"
              style={{
                backgroundColor: 'var(--hb-surface-alt)',
                borderColor: 'var(--hb-border)',
                fontFamily: '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif',
              }}
            >
              {item}
            </button>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2">
        <label htmlFor="hb-custom-sticker" className="sr-only">
          Custom emoji or short text sticker
        </label>
        <input
          id="hb-custom-sticker"
          type="text"
          maxLength={MAX_STICKER_TEXT_LENGTH}
          value={customText}
          onChange={(e) => setCustomText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAddCustom();
            }
          }}
          placeholder="Paste iOS emoji or text (e.g. BESTIE)"
          className="h-11 min-w-0 flex-1 rounded-xl border px-3 text-xs font-medium"
          style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
        />
        <button
          type="button"
          disabled={!customText.trim()}
          onClick={handleAddCustom}
          className="inline-flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 text-xs font-semibold disabled:opacity-45"
          style={{ backgroundColor: 'var(--hb-accent)', color: 'var(--hb-accent-ink)' }}
        >
          <Plus className="h-4 w-4" />
          <span>Add</span>
        </button>
      </div>

      {selectedSticker ? (
        <div
          className="space-y-2.5 rounded-xl border p-3"
          style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold">
              Selected:{' '}
              <span className="text-sm">
                {isVectorSticker(selectedSticker.content) ? getVectorStickerLabel(selectedSticker.content) : selectedSticker.content}
              </span>
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                aria-pressed={selectedSticker.outlined}
                onClick={() => onUpdateSticker(selectedSticker.id, { outlined: !selectedSticker.outlined })}
                className="inline-flex h-9 shrink-0 items-center whitespace-nowrap rounded-lg border px-2.5 text-xs font-semibold"
                style={{
                  backgroundColor: selectedSticker.outlined ? 'var(--hb-ink)' : 'var(--hb-surface)',
                  borderColor: 'var(--hb-border)',
                  color: selectedSticker.outlined ? 'var(--hb-surface)' : 'var(--hb-ink)',
                }}
              >
                iOS Outline
              </button>
              <button
                type="button"
                onClick={() => onRemoveSticker(selectedSticker.id)}
                className="inline-flex h-9 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border px-2.5 text-xs font-semibold"
                style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete</span>
              </button>
              {stickers.length > 1 && (
                <button
                  type="button"
                  onClick={onClearStickers}
                  className="inline-flex h-9 shrink-0 items-center whitespace-nowrap rounded-lg border px-2.5 text-xs font-semibold"
                  style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-muted)' }}
                >
                  Clear All
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-xs font-medium">
              <span style={{ color: 'var(--hb-muted)' }}>Size ({selectedSticker.size}px)</span>
              <input
                type="range"
                min={MIN_STICKER_SIZE}
                max={MAX_STICKER_SIZE}
                value={selectedSticker.size}
                onChange={(e) => onUpdateSticker(selectedSticker.id, { size: Number(e.target.value) })}
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium">
              <span style={{ color: 'var(--hb-muted)' }}>Rotate ({selectedSticker.rotation}deg)</span>
              <input
                type="range"
                min={-45}
                max={45}
                value={selectedSticker.rotation}
                onChange={(e) => onUpdateSticker(selectedSticker.id, { rotation: Number(e.target.value) })}
              />
            </label>
          </div>
          <p className="text-[11px]" style={{ color: 'var(--hb-muted)' }}>
            Drag stickers directly on the strip preview to reposition.
          </p>
        </div>
      ) : (
        <p className="text-xs" style={{ color: 'var(--hb-muted)' }}>
          Tap any iOS sticker or tag above, then drag it onto your strip preview.
        </p>
      )}
    </div>
  );
}

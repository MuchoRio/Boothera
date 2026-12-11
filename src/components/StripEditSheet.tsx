import { useEffect, useRef, useState } from 'react';
import { Calendar, PenLine, Printer, Type, X } from 'lucide-react';
import { MAX_CAPTION_LENGTH } from '../config/presets';
import { CAPTION_EMOJI_CHIPS } from '../config/stickers';
import type { CapturedShot, SplitMode, StripCutGroup, StripSlotRect, StripSticker } from '../types/booth';
import { FrameSlotList } from './FrameSlotList';
import { StickerControls } from './StickerControls';

type EditStripTab = 'stickers' | 'stamp' | 'cuts';

interface StripEditSheetProps {
  open: boolean;
  onClose: () => void;
  splitMode: SplitMode;
  stickers: ReadonlyArray<StripSticker>;
  selectedStickerId: string | null;
  onAddSticker: (content: string) => void;
  onUpdateSticker: (id: string, patch: { size?: number; rotation?: number }) => void;
  onRemoveSticker: (id: string) => void;
  onClearStickers: () => void;
  caption: string;
  onChangeCaption: (value: string) => void;
  showDateStamp: boolean;
  onToggleDateStamp: () => void;
  cuts: ReadonlyArray<StripCutGroup>;
  slots: ReadonlyArray<StripSlotRect>;
  shots: ReadonlyArray<CapturedShot | null>;
  isCameraReady: boolean;
  isCapturing: boolean;
  activeSlotIndex: number | null;
  onRetakeSlot: (slotIndex: number) => void;
  onReplaceSlotFile: (slotIndex: number, files: FileList) => void;
  onCropSlot?: (slotIndex: number) => void;
  onClearSlot: (slotIndex: number) => void;
  onSwapCut: (cutIndex: number) => void;
  filledCount: number;
  onReplayDelivery: () => void;
}

const EDIT_TABS: ReadonlyArray<{ id: EditStripTab; label: string }> = [
  { id: 'stickers', label: 'Stickers' },
  { id: 'stamp', label: 'Stamp' },
  { id: 'cuts', label: 'Cuts' },
];

export function StripEditSheet(props: StripEditSheetProps) {
  const {
    open, onClose, splitMode, stickers, selectedStickerId,
    onAddSticker, onUpdateSticker, onRemoveSticker, onClearStickers,
    caption, onChangeCaption, showDateStamp, onToggleDateStamp,
    cuts, slots, shots, isCameraReady, isCapturing, activeSlotIndex,
    onRetakeSlot, onReplaceSlotFile, onCropSlot, onClearSlot, onSwapCut,
    filledCount, onReplayDelivery,
  } = props;

  const [activeTab, setActiveTab] = useState<EditStripTab>('stickers');
  const replaceInputRef = useRef<HTMLInputElement | null>(null);
  const pendingReplaceSlotRef = useRef<number | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const appendCaptionEmoji = (emoji: string) => {
    const base = caption.trim();
    const candidate = base ? `${base} ${emoji}` : emoji;
    if (Array.from(candidate).length <= MAX_CAPTION_LENGTH) {
      onChangeCaption(candidate);
    }
  };

  const triggerSlotReplace = (slotIndex: number) => {
    pendingReplaceSlotRef.current = slotIndex;
    replaceInputRef.current?.click();
  };

  return (
    <aside
      role="dialog"
      aria-label="Edit strip"
      className="hb-drawer-in fixed bottom-[74px] left-1/2 z-40 flex max-h-[38dvh] w-[min(calc(100vw-1rem),420px)] -translate-x-1/2 flex-col overflow-hidden rounded-2xl border shadow-2xl lg:static lg:bottom-auto lg:left-auto lg:z-auto lg:max-h-[min(calc(100dvh-150px),620px)] lg:w-full lg:translate-x-0 lg:shadow-sm"
      style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)' }}
    >
      <div
        className="flex items-center justify-between border-b px-4 py-2.5"
        style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)' }}
      >
        <div className="flex items-center gap-2">
          <PenLine className="h-4 w-4" style={{ color: 'var(--hb-accent)' }} />
          <h2 className="text-xs font-bold tracking-wide uppercase" style={{ color: 'var(--hb-ink)' }}>
            Edit Strip
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close edit strip panel"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors"
          style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div
        className="grid grid-cols-3 gap-1 border-b px-3 py-2"
        role="tablist"
        aria-label="Edit strip sections"
        style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
      >
        {EDIT_TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className="h-8 shrink-0 whitespace-nowrap rounded-lg px-2 text-xs font-semibold transition-colors"
              style={{
                backgroundColor: active ? 'var(--hb-ink)' : 'transparent',
                color: active ? 'var(--hb-surface)' : 'var(--hb-muted)',
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="flex-1 overflow-y-auto p-3.5">
        {activeTab === 'stickers' && (
          filledCount === 0 ? (
            <div
              className="rounded-xl border border-dashed p-4 text-center space-y-1.5"
              style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
            >
              <p className="text-xs font-semibold" style={{ color: 'var(--hb-ink)' }}>
                Finish shooting first to add stickers
              </p>
              <p className="text-[11px]" style={{ color: 'var(--hb-muted)' }}>
                Take or upload a photo, then tap stickers and drag them onto your strip.
              </p>
            </div>
          ) : (
            <StickerControls
              stickers={stickers}
              selectedStickerId={selectedStickerId}
              onAddSticker={onAddSticker}
              onUpdateSticker={onUpdateSticker}
              onRemoveSticker={onRemoveSticker}
              onClearStickers={onClearStickers}
            />
          )
        )}

        {activeTab === 'stamp' && (
          <div className="space-y-3">
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label htmlFor="hb-caption-input" className="inline-flex items-center gap-1.5 text-xs font-semibold">
                  <Type className="h-3.5 w-3.5" />
                  <span>Strip Caption</span>
                </label>
                <span className="font-mono-tabular text-xs" style={{ color: 'var(--hb-muted)' }}>
                  {Array.from(caption).length}/{MAX_CAPTION_LENGTH}
                </span>
              </div>
              <input
                id="hb-caption-input"
                type="text"
                maxLength={MAX_CAPTION_LENGTH}
                value={caption}
                onChange={(e) => onChangeCaption(e.target.value)}
                placeholder="BOOTHERA"
                className="h-11 w-full rounded-xl border px-3 text-sm font-medium"
                style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {CAPTION_EMOJI_CHIPS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    aria-label={`Insert ${emoji} into caption`}
                    onClick={() => appendCaptionEmoji(emoji)}
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border text-sm"
                    style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button" aria-pressed={showDateStamp} onClick={onToggleDateStamp}
              className="flex h-11 w-full items-center justify-between rounded-xl border px-3 text-xs font-semibold"
              style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
            >
              <span className="inline-flex items-center gap-2 whitespace-nowrap shrink-0">
                <Calendar className="h-4 w-4" /><span>Print Date Stamp (YYYY.MM.DD)</span>
              </span>
              <span className="font-mono-tabular whitespace-nowrap shrink-0">{showDateStamp ? 'ON' : 'OFF'}</span>
            </button>

            <button
              type="button" disabled={filledCount === 0 || isCapturing} onClick={onReplayDelivery}
              className="flex h-11 w-full items-center justify-between rounded-xl border px-3 text-xs font-semibold disabled:opacity-45"
              style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
            >
              <span className="inline-flex items-center gap-2 whitespace-nowrap shrink-0">
                <Printer className="h-4 w-4" /><span>Replay Print Delivery</span>
              </span>
              <span className="font-mono-tabular text-[11px] whitespace-nowrap shrink-0" style={{ color: 'var(--hb-muted)' }}>Eject</span>
            </button>
          </div>
        )}

        {activeTab === 'cuts' && (
          <div className="space-y-2.5">
            <p className="text-xs" style={{ color: 'var(--hb-muted)' }}>
              Retake, replace, swap Left/Right halves, or clear any frame below.
            </p>
            <FrameSlotList
              splitMode={splitMode} cuts={cuts} slots={slots} shots={shots}
              isCameraReady={isCameraReady} isCapturing={isCapturing} activeSlotIndex={activeSlotIndex}
              onRetakeSlot={onRetakeSlot} onTriggerSlotReplace={triggerSlotReplace} onCropSlot={onCropSlot}
              onClearSlot={onClearSlot} onSwapCut={onSwapCut}
            />
            <input
              ref={replaceInputRef} type="file" accept="image/*" className="hidden" aria-label="Replace individual frame photo"
              onChange={(e) => {
                const targetIdx = pendingReplaceSlotRef.current;
                if (targetIdx !== null && e.target.files && e.target.files.length > 0) {
                  onReplaceSlotFile(targetIdx, e.target.files);
                }
                pendingReplaceSlotRef.current = null;
                e.target.value = '';
              }}
            />
          </div>
        )}
      </div>
    </aside>
  );
}

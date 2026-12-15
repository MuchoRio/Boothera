import { useRef, useState } from 'react';
import { Calendar, Printer, Type } from 'lucide-react';
import { MAX_CAPTION_LENGTH } from '../config/presets';
import { CAPTION_EMOJI_CHIPS } from '../config/stickers';
import type { CapturedShot, SplitMode, StripCutGroup, StripSlotRect, StripSticker } from '../types/booth';
import { FrameSlotList } from './FrameSlotList';
import { StickerControls } from './StickerControls';

type StickersSubTabId = 'stickers' | 'cuts';

interface ClassicStickersTabPanelProps {
  splitMode: SplitMode;
  stickers: ReadonlyArray<StripSticker>;
  selectedStickerId: string | null;
  onAddSticker: (content: string, outlined?: boolean) => void;
  onUpdateSticker: (id: string, patch: { size?: number; rotation?: number; outlined?: boolean }) => void;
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
  filledCount: number;
  onRetakeSlot: (slotIndex: number) => void;
  onReplaceSlotFile: (slotIndex: number, files: FileList) => void;
  onCropSlot: (slotIndex: number) => void;
  onClearSlot: (slotIndex: number) => void;
  onSwapCut: (cutIndex: number) => void;
  onReplayDelivery: () => void;
}

export function ClassicStickersTabPanel(props: ClassicStickersTabPanelProps) {
  const {
    splitMode, stickers, selectedStickerId,
    onAddSticker, onUpdateSticker, onRemoveSticker, onClearStickers,
    caption, onChangeCaption, showDateStamp, onToggleDateStamp,
    cuts, slots, shots, isCameraReady, isCapturing, activeSlotIndex, filledCount,
    onRetakeSlot, onReplaceSlotFile, onCropSlot, onClearSlot, onSwapCut, onReplayDelivery,
  } = props;

  const [subTab, setSubTab] = useState<StickersSubTabId>('stickers');
  const replaceInputRef = useRef<HTMLInputElement | null>(null);
  const pendingReplaceSlotRef = useRef<number | null>(null);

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

  const tabs: ReadonlyArray<{ id: StickersSubTabId; label: string }> = [
    { id: 'stickers', label: stickers.length > 0 ? `Stickers (${stickers.length})` : 'Stickers' },
    { id: 'cuts', label: 'Cuts & Print' },
  ];

  return (
    <div className="space-y-3">
      <div
        role="tablist"
        aria-label="Stickers and cuts section"
        className="grid grid-cols-2 gap-1 rounded-xl border p-1"
        style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
      >
        {tabs.map((tab) => {
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSubTab(tab.id)}
              className="h-10 shrink-0 whitespace-nowrap rounded-lg px-2 text-xs font-semibold transition-colors sm:h-9"
              style={{
                backgroundColor: active ? 'var(--hb-accent)' : 'transparent',
                color: active ? 'var(--hb-accent-ink)' : 'var(--hb-muted)',
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {subTab === 'stickers' && (
        filledCount === 0 ? (
          <div
            className="rounded-xl border border-dashed p-4 text-center space-y-1.5"
            style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
          >
            <p className="text-xs font-semibold" style={{ color: 'var(--hb-ink)' }}>
              Take or upload your photo first
            </p>
            <p className="text-[11px]" style={{ color: 'var(--hb-muted)' }}>
              Finish capturing your strip to add &amp; drag iOS or Deco stickers right on top of it.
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

      {subTab === 'cuts' && (
        <div className="space-y-3">
          <div className="space-y-2 rounded-xl border p-3" style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}>
            <div className="flex items-center justify-between">
              <label htmlFor="hb-classic-stamp-caption" className="inline-flex items-center gap-1.5 text-xs font-semibold">
                <Type className="h-3.5 w-3.5" />
                <span>Strip Caption</span>
              </label>
              <span className="font-mono-tabular text-xs" style={{ color: 'var(--hb-muted)' }}>
                {Array.from(caption).length}/{MAX_CAPTION_LENGTH}
              </span>
            </div>
            <input
              id="hb-classic-stamp-caption"
              type="text"
              maxLength={MAX_CAPTION_LENGTH}
              value={caption}
              onChange={(e) => onChangeCaption(e.target.value)}
              placeholder="BOOTHERA"
              className="h-10 w-full rounded-xl border px-3 text-xs font-semibold"
              style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
            />
            <div className="flex flex-wrap gap-1.5">
              {CAPTION_EMOJI_CHIPS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  aria-label={`Insert ${emoji} into caption`}
                  onClick={() => appendCaptionEmoji(emoji)}
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-sm"
                  style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)' }}
                >
                  {emoji}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-1.5 pt-0.5">
              <button
                type="button"
                aria-pressed={showDateStamp}
                onClick={onToggleDateStamp}
                className="flex h-9 shrink-0 items-center justify-between whitespace-nowrap rounded-lg border px-2.5 text-xs font-semibold"
                style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
              >
                <span className="inline-flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" /><span>Date</span></span>
                <span className="font-mono-tabular">{showDateStamp ? 'ON' : 'OFF'}</span>
              </button>
              <button
                type="button"
                disabled={filledCount === 0 || isCapturing}
                onClick={onReplayDelivery}
                className="flex h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 text-xs font-semibold disabled:opacity-45"
                style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
              >
                <Printer className="h-3.5 w-3.5" /><span>Replay Eject</span>
              </button>
            </div>
          </div>

          <FrameSlotList
            splitMode={splitMode}
            cuts={cuts}
            slots={slots}
            shots={shots}
            isCameraReady={isCameraReady}
            isCapturing={isCapturing}
            activeSlotIndex={activeSlotIndex}
            onRetakeSlot={onRetakeSlot}
            onTriggerSlotReplace={triggerSlotReplace}
            onCropSlot={onCropSlot}
            onClearSlot={onClearSlot}
            onSwapCut={onSwapCut}
          />
          <input
            ref={replaceInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            aria-label="Replace individual frame photo"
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
  );
}

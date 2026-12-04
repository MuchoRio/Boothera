import { useRef } from 'react';
import { Calendar, Printer, Type } from 'lucide-react';
import { LAYOUT_PRESETS, MAX_CAPTION_LENGTH } from '../config/presets';
import { CAPTION_EMOJI_CHIPS } from '../config/stickers';
import type { FrameCustomizationState } from '../hooks/useFrameCustomization';
import type {
  CapturedShot,
  EffectOptions,
  FilterId,
  LayoutId,
  SplitMode,
  StripCutGroup,
  StripSlotRect,
  StripSticker,
} from '../types/booth';
import { EffectsControls } from './EffectsControls';
import { FrameControls } from './FrameControls';
import { FrameSlotList } from './FrameSlotList';
import { StickerControls } from './StickerControls';

export type StudioTab = 'layout' | 'effects' | 'frame' | 'stickers' | 'stamp' | 'cuts';

export interface StudioControlsProps {
  activeTab: StudioTab;
  layoutId: LayoutId;
  onSelectLayout: (id: LayoutId) => void;
  slotCount: number;
  splitMode: SplitMode;
  onChangeSplitMode: (mode: SplitMode) => void;
  filterId: FilterId;
  onSelectFilter: (id: FilterId) => void;
  effects: EffectOptions;
  onChangeEffects: (next: EffectOptions) => void;
  frameConfig: FrameCustomizationState;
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
  onClearSlot: (slotIndex: number) => void;
  onSwapCut: (cutIndex: number) => void;
  filledCount: number;
  onReplayDelivery: () => void;
}

export function StudioControls(props: StudioControlsProps) {
  const {
    activeTab, layoutId, onSelectLayout, slotCount, splitMode, onChangeSplitMode,
    filterId, onSelectFilter, effects, onChangeEffects, frameConfig,
    stickers, selectedStickerId, onAddSticker, onUpdateSticker, onRemoveSticker, onClearStickers,
    caption, onChangeCaption, showDateStamp, onToggleDateStamp,
    cuts, slots, shots, isCameraReady, isCapturing, activeSlotIndex,
    onRetakeSlot, onReplaceSlotFile, onClearSlot, onSwapCut, filledCount, onReplayDelivery,
  } = props;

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

  return (
    <div>
      {activeTab === 'layout' && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-1.5 rounded-xl border p-1" style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}>
            <button
              type="button"
              aria-pressed={splitMode === 'half'}
              onClick={() => onChangeSplitMode('half')}
              className="h-10 whitespace-nowrap shrink-0 rounded-lg px-2 text-xs font-semibold"
              style={{
                backgroundColor: splitMode === 'half' ? 'var(--hb-ink)' : 'transparent',
                color: splitMode === 'half' ? 'var(--hb-surface)' : 'var(--hb-muted)',
              }}
            >
              Split L | R
            </button>
            <button
              type="button"
              aria-pressed={splitMode === 'full'}
              onClick={() => onChangeSplitMode('full')}
              className="h-10 whitespace-nowrap shrink-0 rounded-lg px-2 text-xs font-semibold"
              style={{
                backgroundColor: splitMode === 'full' ? 'var(--hb-ink)' : 'transparent',
                color: splitMode === 'full' ? 'var(--hb-surface)' : 'var(--hb-muted)',
              }}
            >
              Solo Frame
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {LAYOUT_PRESETS.map((preset) => {
              const active = preset.id === layoutId;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectLayout(preset.id)}
                  className="flex min-h-[72px] flex-col items-center justify-center gap-1.5 rounded-xl border px-2 py-2 text-center transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
                    borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                    color: active ? 'var(--hb-surface)' : 'var(--hb-ink)',
                  }}
                >
                  <div
                    aria-hidden="true"
                    className="grid gap-0.5"
                    style={{ gridTemplateColumns: `repeat(${preset.columns}, minmax(0, 1fr))` }}
                  >
                    {Array.from({ length: preset.slotCount }, (_, idx) => (
                      <span
                        key={idx}
                        className="flex h-2.5 w-4 overflow-hidden rounded-[2px] border"
                        style={{ borderColor: active ? 'var(--hb-surface)' : 'var(--hb-muted)' }}
                      >
                        {splitMode === 'half' && (
                          <span
                            className="h-full w-1/2 border-r"
                            style={{ borderColor: active ? 'var(--hb-surface)' : 'var(--hb-muted)' }}
                          />
                        )}
                      </span>
                    ))}
                  </div>
                  <span className="whitespace-nowrap shrink-0 text-xs font-semibold">{preset.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'effects' && (
        <EffectsControls
          filterId={filterId}
          onSelectFilter={onSelectFilter}
          effects={effects}
          onChangeEffects={onChangeEffects}
          layoutId={layoutId}
          slotCount={slotCount}
          splitMode={splitMode}
          onUseWideSingle={() => {
            onSelectLayout('1cut');
            onChangeSplitMode('full');
          }}
        />
      )}

      {activeTab === 'frame' && (
        <FrameControls
          frameConfig={frameConfig}
          layoutId={layoutId}
          slotCount={slotCount}
          splitMode={splitMode}
        />
      )}

      {activeTab === 'stickers' && (
        <StickerControls
          stickers={stickers}
          selectedStickerId={selectedStickerId}
          onAddSticker={onAddSticker}
          onUpdateSticker={onUpdateSticker}
          onRemoveSticker={onRemoveSticker}
          onClearStickers={onClearStickers}
        />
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
              placeholder="HALF-BOOTH"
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
            splitMode={splitMode}
            cuts={cuts}
            slots={slots}
            shots={shots}
            isCameraReady={isCameraReady}
            isCapturing={isCapturing}
            activeSlotIndex={activeSlotIndex}
            onRetakeSlot={onRetakeSlot}
            onTriggerSlotReplace={triggerSlotReplace}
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

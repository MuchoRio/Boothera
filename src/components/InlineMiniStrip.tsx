import { getFilterPreset } from '../config/presets';
import { resolveFilterIdForSlot } from '../config/slotStyleOverrides';
import type {
  CapturedShot,
  FilterId,
  FilterPreset,
  FramePreset,
  PaperBackgroundConfig,
  SplitMode,
  StripCutGroup,
  StripSlotRect,
} from '../types/booth';
import { LivePaperBackdrop } from './LivePaperBackdrop';

interface InlineMiniStripProps {
  cuts: ReadonlyArray<StripCutGroup>;
  slots: ReadonlyArray<StripSlotRect>;
  shots: ReadonlyArray<CapturedShot | null>;
  splitMode: SplitMode;
  filter: FilterPreset;
  slotFilterOverrides?: Readonly<Record<number, FilterId>>;
  frame: FramePreset;
  paperBackground: PaperBackgroundConfig;
  focusCutIndex: number;
  focusSlotIndex: number;
  isCapturing: boolean;
  onSelectSlot: (slotIndex: number) => void;
}

export function InlineMiniStrip({
  cuts,
  slots,
  shots,
  splitMode,
  filter,
  slotFilterOverrides,
  frame,
  paperBackground,
  focusCutIndex,
  focusSlotIndex,
  isCapturing,
  onSelectSlot,
}: InlineMiniStripProps) {
  const colsClass =
    cuts.length <= 1 ? 'grid-cols-1 max-w-[140px] mx-auto' : cuts.length <= 3 ? 'grid-cols-2' : cuts.length === 4 ? 'grid-cols-4' : 'grid-cols-3';

  return (
    <div
      className="relative overflow-hidden rounded-lg border p-1"
      style={{ backgroundColor: frame.bgColor, borderColor: frame.borderColor }}
    >
      <LivePaperBackdrop frame={frame} paperBackground={paperBackground} fixedScale={0.42} />
      <div className={`relative z-[1] grid ${colsClass} gap-1.5`}>
        {cuts.map((cut) => {
          const isCutActive = cut.cutIndex === focusCutIndex;
          return (
            <div
              key={cut.cutIndex}
              className={`relative grid ${splitMode === 'half' ? 'grid-cols-2' : 'grid-cols-1'} overflow-hidden rounded-[3px] border ${
                isCutActive ? 'ring-2' : ''
              }`}
              style={{
                aspectRatio: splitMode === 'half' ? '1.6 / 1' : '1.25 / 1',
                backgroundColor: frame.slotBgColor,
                borderColor: isCutActive ? 'var(--hb-accent)' : frame.borderColor,
                boxShadow: isCutActive ? '0 0 0 1px var(--hb-accent)' : undefined,
              }}
            >
              {cut.slotIndices.map((slotIdx, halfIdx) => {
                const slot = slots[slotIdx];
                if (!slot) return null;
                const shot = shots[slot.index] ?? null;
                const isTarget = slot.index === focusSlotIndex;
                const slotFilter = getFilterPreset(resolveFilterIdForSlot(slot.index, filter.id, slotFilterOverrides));
                return (
                  <button
                    key={slot.index}
                    type="button"
                    disabled={isCapturing}
                    onClick={() => onSelectSlot(slot.index)}
                    aria-label={`Select frame ${slot.label}`}
                    className={`relative flex h-full w-full items-center justify-center overflow-hidden ${
                      splitMode === 'half' && halfIdx === 0 ? 'border-r border-dashed' : ''
                    } disabled:cursor-default`}
                    style={{
                      borderColor: frame.borderColor,
                      backgroundColor: isTarget && !shot ? 'rgba(229, 107, 69, 0.12)' : 'transparent',
                    }}
                  >
                    {shot ? (
                      <>
                        <img
                          src={shot.dataUrl}
                          alt={slot.label}
                          className="h-full w-full object-cover"
                          style={{ filter: slotFilter.cssFilter }}
                        />
                        {slotFilter.overlayRgba && (
                          <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ backgroundColor: slotFilter.overlayRgba }} />
                        )}
                      </>
                    ) : (
                      <span
                        className="font-mono-tabular text-[11px] font-bold"
                        style={{ color: isTarget ? 'var(--hb-accent)' : frame.mutedInkColor }}
                      >
                        {slot.label}
                      </span>
                    )}
                    {isTarget && (
                      <span
                        aria-hidden="true"
                        className="absolute top-0.5 left-0.5 rounded px-1 text-[9px] font-bold leading-tight"
                        style={{ backgroundColor: 'var(--hb-accent)', color: 'var(--hb-accent-ink)' }}
                      >
                        LIVE
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}

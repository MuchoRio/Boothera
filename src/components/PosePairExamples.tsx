import type { FramePreset } from '../types/booth';
import type { SampleFrameStyle, SampleOutputLayout, SamplePairCount, SamplePosition } from '../types/sampleMatch';

interface PosePairExamplesProps {
  pairCount: SamplePairCount;
  samplePosition: SamplePosition;
  outputLayout: SampleOutputLayout;
  frameStyle: SampleFrameStyle;
  frame: FramePreset;
  onChangePairCount: (count: SamplePairCount) => void;
}

const PAIR_CHOICES: readonly SamplePairCount[] = [1, 2, 3];

export function PosePairExamples({
  pairCount,
  samplePosition,
  outputLayout,
  frameStyle,
  frame,
  onChangePairCount,
}: PosePairExamplesProps) {
  const framed = frameStyle === 'framed';
  const isSide = outputLayout === 'side';

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--hb-muted)' }}>
          Pair Layout
        </span>
        <div className="flex items-center gap-2.5 text-[11px]" style={{ color: 'var(--hb-muted)' }}>
          <span className="inline-flex items-center gap-1">
            <span aria-hidden="true" className="h-2 w-2 rounded-[2px]" style={{ backgroundColor: 'var(--hb-accent)' }} />
            <span>Pose</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-[2px] border border-dashed"
              style={{ borderColor: 'var(--hb-muted)' }}
            />
            <span>You</span>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2" role="group" aria-label="Pair count layout examples">
        {PAIR_CHOICES.map((count) => {
          const active = pairCount === count;
          return (
            <button
              key={count}
              type="button"
              aria-pressed={active}
              onClick={() => onChangePairCount(count)}
              className="flex flex-col items-center justify-between gap-2 rounded-xl border p-2.5 text-center transition-all"
              style={{
                backgroundColor: active ? 'var(--hb-surface)' : 'var(--hb-surface-alt)',
                borderColor: active ? 'var(--hb-accent)' : 'var(--hb-border)',
                boxShadow: active ? '0 0 0 1px var(--hb-accent)' : undefined,
                color: 'var(--hb-ink)',
              }}
            >
              <div className="flex h-[74px] items-center justify-center">
                <div
                  className={`${isSide ? 'w-14' : 'w-11'} rounded-[3px] border ${framed ? 'p-1' : 'overflow-hidden p-0'}`}
                  style={{
                    backgroundColor: framed ? frame.bgColor : '#161514',
                    borderColor: framed ? frame.borderColor : 'var(--hb-border)',
                  }}
                >
                  <div className={`flex flex-col ${framed ? 'gap-1' : 'gap-0'}`}>
                    {Array.from({ length: count }, (_, pairIdx) => {
                      const blockHeight = isSide ? 'h-3' : 'h-2.5';
                      const poseBlock = (
                        <div
                          key="pose"
                          className={`${blockHeight} w-full rounded-[2px]`}
                          style={{ backgroundColor: 'var(--hb-accent)' }}
                        />
                      );
                      const youBlock = (
                        <div
                          key="you"
                          className={`${blockHeight} w-full rounded-[2px] border border-dashed`}
                          style={{
                            borderColor: framed ? frame.mutedInkColor : 'rgba(255,255,255,0.55)',
                            backgroundColor: framed ? frame.slotBgColor : 'rgba(255,255,255,0.08)',
                          }}
                        />
                      );
                      return (
                        <div
                          key={pairIdx}
                          className={isSide
                            ? `grid grid-cols-2 ${framed ? 'gap-[2px]' : 'gap-0'}`
                            : `flex flex-col ${framed ? 'gap-[2px]' : 'gap-0'}`}
                        >
                          {samplePosition === 'top' ? [poseBlock, youBlock] : [youBlock, poseBlock]}
                        </div>
                      );
                    })}
                  </div>
                  {framed && (
                    <div
                      aria-hidden="true"
                      className="mx-auto mt-1 h-1 w-6 rounded-full"
                      style={{ backgroundColor: frame.mutedInkColor, opacity: 0.65 }}
                    />
                  )}
                </div>
              </div>

              <div>
                <div className="font-mono-tabular text-xs font-bold whitespace-nowrap">
                  {count} {count > 1 ? 'Pairs' : 'Pair'}
                </div>
                <div className="text-[11px] whitespace-nowrap" style={{ color: 'var(--hb-muted)' }}>
                  {count * 2} cuts
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

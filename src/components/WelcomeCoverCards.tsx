import { Camera } from 'lucide-react';
import { BUILTIN_SAMPLE_ASSETS } from '../config/sampleLibrary';
import type { SampleAssetItem } from '../types/sampleMatch';

const SAMPLE_FRAMES = ['01', '02', '03', '04'] as const;

export function pickCoverSamples(): [SampleAssetItem | undefined, SampleAssetItem | undefined] {
  const first =
    BUILTIN_SAMPLE_ASSETS.find((item) => item.id.includes('monkey-wink-shock')) ??
    BUILTIN_SAMPLE_ASSETS[0];
  const second =
    BUILTIN_SAMPLE_ASSETS.find((item) => item.id.includes('kitten-derp-peace') && item.id !== first?.id) ??
    BUILTIN_SAMPLE_ASSETS.find((item) => item.id !== first?.id) ??
    BUILTIN_SAMPLE_ASSETS[1];
  return [first, second];
}

export function SampleStripCard({
  isSplit,
  footerLabel,
  rotateClass,
}: {
  isSplit: boolean;
  footerLabel: string;
  rotateClass: string;
}) {
  return (
    <div className={`w-[116px] shrink-0 rounded-[2px] bg-[#F7F4EB] p-2 shadow-lg space-y-1.5 ${rotateClass}`}>
      {SAMPLE_FRAMES.map((num, idx) => {
        const tone = idx % 2 === 0 ? '#32302E' : '#43403C';
        return isSplit ? (
          <div
            key={num}
            className="grid h-10 grid-cols-2 overflow-hidden rounded-[2px]"
            style={{ backgroundColor: tone }}
          >
            <span className="font-mono-tabular flex items-center justify-center border-r border-white/25 text-[10px] font-semibold text-white/90">
              {num}L
            </span>
            <span className="font-mono-tabular flex items-center justify-center text-[10px] font-semibold text-white/90">
              {num}R
            </span>
          </div>
        ) : (
          <div
            key={num}
            className="font-mono-tabular flex h-10 items-center justify-center rounded-[2px] text-[10px] font-semibold text-white/90"
            style={{ backgroundColor: tone }}
          >
            {num}
          </div>
        );
      })}
      <p className="font-mono-tabular pt-0.5 text-center text-[8px] font-bold tracking-wider text-[#1C1A17]">
        {footerLabel}
      </p>
    </div>
  );
}

export function SampleMatchCoverCard({
  sample,
  footerLabel,
  slotLabel,
  rotateClass,
}: {
  sample: SampleAssetItem | undefined;
  footerLabel: string;
  slotLabel: string;
  rotateClass: string;
}) {
  return (
    <div className={`w-[138px] shrink-0 rounded-[3px] bg-[#F7F4EB] p-2 shadow-lg space-y-1.5 ${rotateClass}`}>
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[2px] bg-[#1F1D1B]">
        {sample && (
          <img
            src={sample.url}
            alt={sample.label}
            className="h-full w-full object-cover"
          />
        )}
        <span className="font-mono-tabular absolute top-1 left-1 rounded bg-black/70 px-1.5 py-0.5 text-[8px] font-semibold tracking-wider text-white">
          POSE
        </span>
      </div>

      <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-1 rounded-[2px] bg-[#2B2926] text-white/90">
        <Camera className="h-4 w-4 opacity-80" />
        <span className="font-mono-tabular text-[9px] font-semibold tracking-wider">
          {slotLabel}
        </span>
      </div>

      <p className="font-mono-tabular pt-0.5 text-center text-[8px] font-bold tracking-wider text-[#1C1A17]">
        {footerLabel}
      </p>
    </div>
  );
}

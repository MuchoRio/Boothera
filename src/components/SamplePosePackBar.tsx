import { Shuffle, Sparkles } from 'lucide-react';
import { SAMPLE_POSE_PACKS } from '../config/samplePosePacks';
import type { SamplePairCount } from '../types/sampleMatch';

interface SamplePosePackBarProps {
  pairCount: SamplePairCount;
  onApplyPosePack: (packId: string) => void;
  onShuffleAllPairs?: () => void;
}

export function SamplePosePackBar({
  pairCount,
  onApplyPosePack,
  onShuffleAllPairs,
}: SamplePosePackBarProps) {
  return (
    <div
      className="space-y-1.5 rounded-xl border p-2"
      style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide"
          style={{ color: 'var(--hb-muted)' }}
        >
          <Sparkles className="h-3 w-3 shrink-0" />
          <span>Pose Packs</span>
        </span>
        {pairCount > 1 && onShuffleAllPairs && (
          <button
            type="button"
            onClick={onShuffleAllPairs}
            className="inline-flex h-6 shrink-0 items-center gap-1 whitespace-nowrap rounded-md border px-2 text-[10px] font-semibold"
            style={{ backgroundColor: 'var(--hb-ink)', borderColor: 'var(--hb-ink)', color: 'var(--hb-surface)' }}
          >
            <Shuffle className="h-2.5 w-2.5 shrink-0" />
            <span>Shuffle All</span>
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {SAMPLE_POSE_PACKS.map((pack) => (
          <button
            key={pack.id}
            type="button"
            onClick={() => onApplyPosePack(pack.id)}
            className="h-7 shrink-0 whitespace-nowrap rounded-lg border px-2.5 text-[11px] font-semibold transition-colors hover:opacity-85"
            style={{
              backgroundColor: 'var(--hb-surface)',
              borderColor: 'var(--hb-border)',
              color: 'var(--hb-ink)',
            }}
          >
            {pack.label}
          </button>
        ))}
      </div>
    </div>
  );
}

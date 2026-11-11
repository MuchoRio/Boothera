import { ChevronLeft, ChevronRight, Sparkles, Trash2, X } from 'lucide-react';
import { getPoseForCut, getSoloGuideForCut } from '../config/frameOverlays';
import type { SplitMode } from '../types/booth';

interface ViewfinderPoseCardProps {
  splitMode: SplitMode;
  cutIndex: number;
  customPoseIds: ReadonlyArray<string>;
  showIdeaCard: boolean;
  isGuideActive: boolean;
  customRefImageUrl: string | null;
  onCyclePose: (delta: 1 | -1) => void;
  onToggleCard: () => void;
  onClearCustomRef: () => void;
}

function PoseMoodSvg({ poseId, splitMode }: { poseId: string; splitMode: SplitMode }) {
  if (splitMode === 'full') {
    return (
      <svg viewBox="0 0 80 44" className="h-9 w-16 shrink-0" aria-hidden="true">
        <rect x="2" y="2" width="76" height="40" rx="8" fill="#2A2623" stroke="rgba(255,255,255,0.22)" />
        <circle cx="40" cy="23" r="13" fill="#F4EDE2" />
        <path d="M29 14 L32 6 L37 12 M51 14 L48 6 L43 12" fill="#F4EDE2" />
        <circle cx="35.5" cy="21" r="1.8" fill="#1A1816" />
        <circle cx="44.5" cy="21" r="1.8" fill="#1A1816" />
        {poseId === 'goofy-blep' ? (
          <path d="M38 26 Q40 34 42 26 Z" fill="#F27D93" />
        ) : poseId === 'cool-deadpan' ? (
          <line x1="36" y1="26" x2="44" y2="26" stroke="#1A1816" strokeWidth="1.6" strokeLinecap="round" />
        ) : (
          <path d="M36 25 Q40 29 44 25" fill="none" stroke="#1A1816" strokeWidth="1.6" strokeLinecap="round" />
        )}
      </svg>
    );
  }

  const isRightBlep = poseId === 'serious-blep' || poseId === 'jealous-snack';
  const isRightSmug = poseId === 'shy-smug' || poseId === 'crown-halo';
  const isPropHat = poseId === 'grumpy-prop';

  return (
    <svg viewBox="0 0 84 44" className="h-9 w-[72px] shrink-0" aria-hidden="true">
      <rect x="1" y="2" width="82" height="40" rx="8" fill="#252220" stroke="rgba(255,255,255,0.2)" />
      <circle cx="23" cy="25" r="12" fill="#EFE6D8" />
      <path d="M13 17 L16 9 L20 15 M33 17 L30 9 L26 15" fill="#EFE6D8" />
      <circle cx="19" cy="23" r="1.6" fill="#171514" />
      <circle cx="27" cy="23" r="1.6" fill="#171514" />
      {poseId === 'grumpy-prop' || poseId === 'jealous-snack' ? (
        <path d="M17 19 L21 21 M29 19 L25 21 M20 28 L26 28" stroke="#171514" strokeWidth="1.5" strokeLinecap="round" />
      ) : (
        <line x1="20" y1="28" x2="26" y2="28" stroke="#171514" strokeWidth="1.4" strokeLinecap="round" />
      )}

      <circle cx="60" cy="25" r="12" fill="#3B3734" />
      <path d="M50 17 L53 9 L57 15 M70 17 L67 9 L63 15" fill="#3B3734" />
      <circle cx="56" cy="23" r="2.2" fill="#FDE68A" />
      <circle cx="64" cy="23" r="2.2" fill="#FDE68A" />
      {isPropHat && (
        <path d="M51 12 L69 12 L66 4 L54 4 Z" fill="#F4A3B3" stroke="#FFFFFF" strokeWidth="1" />
      )}
      {poseId === 'crown-halo' && (
        <ellipse cx="60" cy="7" rx="8" ry="2.6" fill="none" stroke="#FDE68A" strokeWidth="1.4" />
      )}
      {isRightBlep && <path d="M57.5 28 Q60 36 62.5 28 Z" fill="#F47296" />}
      {isRightSmug && <path d="M56 28 Q58 31 60 28 Q62 31 64 28" fill="none" stroke="#FFFFFF" strokeWidth="1.3" />}
      {!isRightBlep && !isRightSmug && (
        <path d="M56 27 Q60 31 64 27" fill="none" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" />
      )}
    </svg>
  );
}

export function ViewfinderPoseCard(props: ViewfinderPoseCardProps) {
  const {
    splitMode, cutIndex, customPoseIds, showIdeaCard, isGuideActive,
    customRefImageUrl, onCyclePose, onToggleCard, onClearCustomRef,
  } = props;

  const spec = splitMode === 'half' ? getPoseForCut(cutIndex, customPoseIds) : getSoloGuideForCut(cutIndex, customPoseIds);
  const expanded = showIdeaCard && (isGuideActive || Boolean(customRefImageUrl));

  if (!expanded) {
    return (
      <button
        type="button"
        onClick={onToggleCard}
        aria-label="Open pose idea card"
        className="pointer-events-auto absolute top-2 right-2 z-20 inline-flex h-8 items-center gap-1 rounded-full bg-black/72 px-2.5 text-[11px] font-semibold text-white backdrop-blur-xs transition-colors hover:bg-black/88"
      >
        <Sparkles className="h-3 w-3" />
        <span>Ideas</span>
      </button>
    );
  }

  return (
    <div
      className="pointer-events-auto absolute top-2 right-2 z-20 w-[198px] rounded-xl border border-white/20 bg-black/80 p-2 text-white shadow-lg backdrop-blur-xs sm:w-[228px]"
      aria-label="Pose idea card"
    >
      <div className="mb-1.5 flex items-center justify-between gap-1">
        <span className="font-mono-tabular truncate text-[10px] font-semibold text-white/80">
          CUT {String(cutIndex + 1).padStart(2, '0')} · {spec.moodTag}
        </span>
        <div className="flex items-center gap-0.5">
          {!customRefImageUrl && (
            <>
              <button
                type="button"
                onClick={() => onCyclePose(-1)}
                aria-label="Previous pose idea"
                className="inline-flex h-6 w-6 items-center justify-center rounded-md text-white/80 hover:bg-white/15"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onCyclePose(1)}
                aria-label="Next pose idea"
                className="inline-flex h-6 w-6 items-center justify-center rounded-md text-white/80 hover:bg-white/15"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </>
          )}
          <button
            type="button"
            onClick={onToggleCard}
            aria-label="Hide pose idea card"
            className="inline-flex h-6 w-6 items-center justify-center rounded-md text-white/75 hover:bg-white/15"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {customRefImageUrl ? (
        <div className="space-y-1.5">
          <div className="relative overflow-hidden rounded-lg border border-white/15">
            <img src={customRefImageUrl} alt="Pose reference sample" className="h-24 w-full object-cover" />
            <button
              type="button"
              onClick={onClearCustomRef}
              aria-label="Remove custom reference photo"
              className="absolute top-1 right-1 inline-flex h-6 w-6 items-center justify-center rounded-full bg-black/75 text-white hover:bg-black"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
          <p className="text-[10px] leading-tight text-white/75">Reference sample only (not printed)</p>
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <PoseMoodSvg poseId={spec.id} splitMode={splitMode} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] font-bold leading-tight">{spec.label}</p>
            {splitMode === 'half' ? (
              <p className="mt-0.5 text-[10px] leading-snug text-white/80">
                L: {spec.leftCue}
                <br />
                R: {spec.rightCue}
              </p>
            ) : (
              <p className="mt-0.5 text-[10px] leading-snug text-white/80">{spec.soloCue}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

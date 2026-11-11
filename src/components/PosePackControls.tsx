import { useRef } from 'react';
import { ImagePlus, Shuffle, Trash2 } from 'lucide-react';
import {
  COUPLE_POSE_LIBRARY,
  COUPLE_POSE_PACKS,
  SOLO_GUIDE_LIBRARY,
  SOLO_POSE_PACKS,
  getCouplePoseSpec,
  getSoloGuideSpec,
} from '../config/poseLibrary';
import type { PoseCustomization, SplitMode } from '../types/booth';

interface PosePackControlsProps {
  splitMode: SplitMode;
  slotCount: number;
  bakePoseOverlay: boolean;
  onToggleBakePoseOverlay: () => void;
  poseCustomization: PoseCustomization;
  onSetCutPose: (cutIndex: number, poseId: string) => void;
  onApplyPosePack: (packIds: readonly string[]) => void;
  onShufflePoses: () => void;
  onToggleIdeaCard: () => void;
  onUploadPoseRefImage: (file: File) => void;
  onClearPoseRefImage: () => void;
}

export function PosePackControls(props: PosePackControlsProps) {
  const {
    splitMode, slotCount, bakePoseOverlay, onToggleBakePoseOverlay,
    poseCustomization, onSetCutPose, onApplyPosePack, onShufflePoses,
    onToggleIdeaCard, onUploadPoseRefImage, onClearPoseRefImage,
  } = props;

  const refInputRef = useRef<HTMLInputElement | null>(null);
  const pool = splitMode === 'half' ? COUPLE_POSE_LIBRARY : SOLO_GUIDE_LIBRARY;
  const packs = splitMode === 'half' ? COUPLE_POSE_PACKS : SOLO_POSE_PACKS;
  const activeIds = splitMode === 'half' ? poseCustomization.couplePoses : poseCustomization.soloGuides;

  return (
    <div
      className="space-y-2.5 rounded-xl border p-3"
      style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
    >
      <div className="grid grid-cols-2 gap-1.5">
        <button
          type="button"
          aria-pressed={bakePoseOverlay}
          onClick={onToggleBakePoseOverlay}
          className="flex h-9 items-center justify-between rounded-lg border px-2.5 text-[11px] font-semibold"
          style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
        >
          <span>{splitMode === 'half' ? 'Line Art' : 'Guide'}</span>
          <span className="font-mono-tabular">{bakePoseOverlay ? 'On Strip' : 'Guide Only'}</span>
        </button>

        <button
          type="button"
          aria-pressed={poseCustomization.showIdeaCard}
          onClick={onToggleIdeaCard}
          className="flex h-9 items-center justify-between rounded-lg border px-2.5 text-[11px] font-semibold"
          style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
        >
          <span>Idea Card</span>
          <span className="font-mono-tabular">{poseCustomization.showIdeaCard ? 'Shown' : 'Hidden'}</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {packs.map((pack) => (
          <button
            key={pack.id}
            type="button"
            onClick={() => onApplyPosePack(pack.poseIds)}
            className="h-8 shrink-0 rounded-lg border px-2.5 text-[11px] font-semibold transition-colors"
            style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
          >
            {pack.label}
          </button>
        ))}

        <button
          type="button"
          onClick={onShufflePoses}
          aria-label="Shuffle cut poses"
          className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border px-2.5 text-[11px] font-semibold"
          style={{ backgroundColor: 'var(--hb-ink)', borderColor: 'var(--hb-ink)', color: 'var(--hb-surface)' }}
        >
          <Shuffle className="h-3 w-3" />
          <span>Shuffle</span>
        </button>
      </div>

      <div className="space-y-1.5">
        {Array.from({ length: slotCount }, (_, idx) => {
          const selectedId = activeIds[idx] ?? pool[idx % pool.length]!.id;
          const spec = splitMode === 'half' ? getCouplePoseSpec(selectedId) : getSoloGuideSpec(selectedId);
          return (
            <div
              key={idx}
              className="rounded-lg border px-2.5 py-1.5"
              style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)' }}
            >
              <div className="flex items-center justify-between gap-2">
                <label htmlFor={`hb-cut-pose-${idx}`} className="font-mono-tabular text-[11px] font-bold">
                  CUT {String(idx + 1).padStart(2, '0')}
                </label>
                <select
                  id={`hb-cut-pose-${idx}`}
                  aria-label={`Pose for Cut ${String(idx + 1).padStart(2, '0')}`}
                  value={selectedId}
                  onChange={(e) => onSetCutPose(idx, e.target.value)}
                  className="h-8 max-w-[205px] rounded-md border px-2 text-xs font-semibold"
                  style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
                >
                  {pool.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <p className="mt-0.5 truncate text-[10px]" style={{ color: 'var(--hb-muted)' }}>
                {splitMode === 'half' ? `L: ${spec.leftCue} | R: ${spec.rightCue}` : spec.soloCue}
              </p>
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-2 pt-0.5">
        <input
          ref={refInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          aria-label="Upload pose reference sample"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onUploadPoseRefImage(file);
            e.target.value = '';
          }}
        />
        <button
          type="button"
          onClick={() => refInputRef.current?.click()}
          className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold"
          style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
        >
          <ImagePlus className="h-3.5 w-3.5" />
          <span>{poseCustomization.customRefImageUrl ? 'Change Ref Photo' : 'Upload Ref Photo'}</span>
        </button>

        {poseCustomization.customRefImageUrl && (
          <div className="flex items-center gap-1.5">
            <img
              src={poseCustomization.customRefImageUrl}
              alt="Pose reference preview"
              className="h-9 w-9 rounded-md border object-cover"
              style={{ borderColor: 'var(--hb-border)' }}
            />
            <button
              type="button"
              aria-label="Clear custom reference photo"
              onClick={onClearPoseRefImage}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border"
              style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-accent)' }}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

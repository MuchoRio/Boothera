import type { EffectTargetSide, FrameId, LayoutId, PaperBackgroundConfig, StripFrameStyle } from '../types/booth';

export const BORDERLESS_FRAME_STYLE: StripFrameStyle = 'seamless';

export const EFFECT_TARGET_SIDES: ReadonlyArray<{ id: EffectTargetSide; label: string }> = [
  { id: 'both', label: 'Both' },
  { id: 'left', label: 'Left (L)' },
  { id: 'right', label: 'Right (R)' },
];

export function shouldApplyEffectToSlot(
  targetSide: EffectTargetSide | undefined,
  targetCuts: ReadonlyArray<number> | null | undefined,
  slotSide: 'full' | 'left' | 'right',
  cutIndex: number,
): boolean {
  if (Array.isArray(targetCuts) && !targetCuts.includes(cutIndex)) {
    return false;
  }
  if (slotSide !== 'full' && targetSide && targetSide !== 'both' && targetSide !== slotSide) {
    return false;
  }
  return true;
}

export function toggleCutInTarget(
  current: ReadonlyArray<number> | null | undefined,
  cutIndex: number,
  totalCuts: number,
): number[] | null {
  if (current == null) {
    return totalCuts <= 1 ? null : [cutIndex];
  }
  const has = current.includes(cutIndex);
  const next = has
    ? current.filter((c) => c !== cutIndex)
    : [...current, cutIndex].sort((a, b) => a - b);
  if (next.length === 0 || next.length >= totalCuts) {
    return null;
  }
  return next;
}

export function isOneCutFramed(
  paperBg?: PaperBackgroundConfig,
  frameId?: FrameId,
): boolean {
  if (paperBg?.stripFrameStyle === 'seamless') return false;
  if (paperBg?.stripFrameStyle === 'framed') return true;
  if (typeof paperBg?.framed1Cut === 'boolean') {
    return paperBg.framed1Cut;
  }
  return Boolean((paperBg && paperBg.mode !== 'preset') || (frameId && frameId !== 'white'));
}

export function isStripSeamless(
  layoutId: LayoutId,
  paperBg?: PaperBackgroundConfig,
  frameId?: FrameId,
): boolean {
  if (paperBg?.stripFrameStyle === 'seamless') return true;
  if (paperBg?.stripFrameStyle === 'framed') return false;
  return layoutId === '1cut' && !isOneCutFramed(paperBg, frameId);
}

export interface PoseIdeaSpec {
  id: string;
  label: string;
  moodTag: string;
  leftCue: string;
  rightCue: string;
  soloCue: string;
}

export interface PosePackPreset {
  id: string;
  label: string;
  poseIds: readonly string[];
}

export const COUPLE_POSE_LIBRARY: readonly PoseIdeaSpec[] = [
  { id: 'big-heart', label: 'Big Heart', moodTag: 'Sweet', leftCue: 'Raise right arm overhead', rightCue: 'Raise left arm to join', soloCue: 'Raise arms in wide arch' },
  { id: 'cheek-lean', label: 'Cheek Lean', moodTag: 'Cozy', leftCue: 'Tilt head inward + smile', rightCue: 'Rest chin toward center', soloCue: 'Soft 15deg head tilt' },
  { id: 'side-peace', label: 'Side Peace', moodTag: 'Idol', leftCue: 'Outer cheek peace sign', rightCue: 'Mirror peace + wink', soloCue: 'Bright V-sign by eye' },
  { id: 'mini-heart', label: 'Mini Heart', moodTag: 'K-Pop', leftCue: 'Finger heart near cheek', rightCue: 'Touch tips at seam', soloCue: 'Finger heart near chin' },
  { id: 'shoulder-rest', label: 'Shoulder Rest', moodTag: 'Warm', leftCue: 'Lean shoulder inward', rightCue: 'Drop chin onto seam', soloCue: 'Relaxed shoulder dip' },
  { id: 'frame-hug', label: 'Frame Hug', moodTag: 'Cute', leftCue: 'Hug center border line', rightCue: 'Wrap arm back over top', soloCue: 'Hold left & right edges' },
  { id: 'serious-blep', label: 'Serious vs Blep', moodTag: 'Chaotic', leftCue: 'Deadpan serious stare', rightCue: 'Wide eyes + blep :P', soloCue: 'Sudden playful blep :P' },
  { id: 'shy-smug', label: 'Shy vs Smug', moodTag: 'Chaotic', leftCue: 'Big shy puppy eyes', rightCue: 'Chin-up :3 smug smirk', soloCue: 'Main-character :3 smirk' },
  { id: 'grumpy-prop', label: 'Grumpy vs Prop Hat', moodTag: 'Comedy', leftCue: 'Grumpy squint + snack', rightCue: 'Cup or silly hat on head', soloCue: 'Hold random prop deadpan' },
  { id: 'jealous-snack', label: 'Jealous vs Snacking', moodTag: 'Story', leftCue: 'Glare sideways in back', rightCue: 'Lean in eating treat', soloCue: 'Close-up snack bite' },
  { id: 'finger-gun', label: 'Finger Gun', moodTag: 'Cool', leftCue: 'Aim cool finger gun', rightCue: 'Dramatic dodge Pose!', soloCue: 'Wink + cool finger gun' },
  { id: 'crown-halo', label: 'Crown & Halo', moodTag: 'Playful', leftCue: 'Make devil/cat ears', rightCue: 'Place halo above friend', soloCue: 'Two-hand crown atop head' },
];

export const SOLO_GUIDE_LIBRARY: readonly PoseIdeaSpec[] = [
  { id: 'portrait-oval', label: 'Portrait Oval', moodTag: 'Classic', leftCue: 'Center eyes', rightCue: 'Frame chin', soloCue: 'Center face neatly in oval' },
  { id: 'thirds', label: 'Rule of Thirds', moodTag: 'Editorial', leftCue: 'Upper third', rightCue: 'Eye line', soloCue: 'Place eyes on top line' },
  { id: 'headroom', label: 'Golden Headroom', moodTag: 'Clean', leftCue: 'Top space', rightCue: 'Center axis', soloCue: 'Leave airy headroom above' },
  { id: 'closeup', label: 'Close-Up Focus', moodTag: 'Intimate', leftCue: 'Fill ring', rightCue: 'Soft gaze', soloCue: 'Lean close inside ring' },
  { id: 'soft-tilt', label: 'Soft Tilt', moodTag: 'Casual', leftCue: 'Eye tilt', rightCue: 'Gentle grin', soloCue: 'Align eyes with dashed tilt' },
  { id: 'wide-frame', label: 'Wide Frame', moodTag: 'Scene', leftCue: 'Step back', rightCue: 'Full torso', soloCue: 'Show hands & full outfit' },
  { id: 'chin-rest', label: 'Chin Rest', moodTag: 'Cozy', leftCue: 'Two hands', rightCue: 'Flower cup', soloCue: 'Cup chin softly in hands' },
  { id: 'cool-deadpan', label: 'Cool Deadpan', moodTag: 'Lookbook', leftCue: 'Poker face', rightCue: 'Chin slight', soloCue: 'Flat unbothered editorial face' },
  { id: 'goofy-blep', label: 'Goofy Blep', moodTag: 'Chaotic', leftCue: 'Wide eyes', rightCue: 'Tongue :P', soloCue: 'Big eyes + cheeky blep :P' },
  { id: 'peace-pop', label: 'Peace Pop', moodTag: 'Idol', leftCue: 'Twin peace', rightCue: 'Bright smile', soloCue: 'Dynamic V-sign near lens' },
];

export const DEFAULT_COUPLE_POSE_SEQUENCE: readonly string[] = [
  'big-heart',
  'cheek-lean',
  'side-peace',
  'serious-blep',
  'shy-smug',
  'crown-halo',
];

export const DEFAULT_SOLO_GUIDE_SEQUENCE: readonly string[] = [
  'portrait-oval',
  'thirds',
  'chin-rest',
  'goofy-blep',
  'soft-tilt',
  'peace-pop',
];

export const COUPLE_POSE_PACKS: readonly PosePackPreset[] = [
  { id: 'classic', label: 'K-Idol Classic', poseIds: ['big-heart', 'cheek-lean', 'side-peace', 'mini-heart', 'shoulder-rest', 'frame-hug'] },
  { id: 'chaotic', label: 'Chaotic Cat Energy', poseIds: ['serious-blep', 'shy-smug', 'grumpy-prop', 'jealous-snack', 'finger-gun', 'crown-halo'] },
  { id: 'mix', label: 'Mix & Match', poseIds: ['side-peace', 'serious-blep', 'cheek-lean', 'shy-smug', 'jealous-snack', 'big-heart'] },
];

export const SOLO_POSE_PACKS: readonly PosePackPreset[] = [
  { id: 'studio', label: 'Studio Portrait', poseIds: ['portrait-oval', 'thirds', 'headroom', 'closeup', 'soft-tilt', 'wide-frame'] },
  { id: 'playful', label: 'Playful Vibes', poseIds: ['peace-pop', 'chin-rest', 'goofy-blep', 'cool-deadpan', 'soft-tilt', 'closeup'] },
];

export function getCouplePoseSpec(id: string): PoseIdeaSpec {
  return COUPLE_POSE_LIBRARY.find((p) => p.id === id) ?? COUPLE_POSE_LIBRARY[0]!;
}

export function getSoloGuideSpec(id: string): PoseIdeaSpec {
  return SOLO_GUIDE_LIBRARY.find((g) => g.id === id) ?? SOLO_GUIDE_LIBRARY[0]!;
}

export function resolvePoseForCut(cutIndex: number, customIds?: ReadonlyArray<string>): PoseIdeaSpec {
  const safe = Math.abs(cutIndex);
  const customId = customIds?.[safe];
  if (customId) return getCouplePoseSpec(customId);
  return getCouplePoseSpec(DEFAULT_COUPLE_POSE_SEQUENCE[safe % DEFAULT_COUPLE_POSE_SEQUENCE.length]!);
}

export function resolveSoloGuideForCut(cutIndex: number, customIds?: ReadonlyArray<string>): PoseIdeaSpec {
  const safe = Math.abs(cutIndex);
  const customId = customIds?.[safe];
  if (customId) return getSoloGuideSpec(customId);
  return getSoloGuideSpec(DEFAULT_SOLO_GUIDE_SEQUENCE[safe % DEFAULT_SOLO_GUIDE_SEQUENCE.length]!);
}

export function shufflePoseIds(pool: readonly PoseIdeaSpec[], count = 6): string[] {
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return Array.from({ length: count }, (_, idx) => copy[idx % copy.length]!.id);
}

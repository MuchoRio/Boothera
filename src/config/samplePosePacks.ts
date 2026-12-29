import type { SampleAssetItem, SampleCategory, SamplePairCount } from '../types/sampleMatch';

export interface SamplePosePackSpec {
  id: string;
  label: string;
  category: SampleCategory;
  filenames: readonly string[];
}

export const SAMPLE_POSE_PACKS: readonly SamplePosePackSpec[] = [
  {
    id: 'chaotic-cats',
    label: 'Chaotic Cats',
    category: 'solo',
    filenames: ['cat-chick-hat-blep.jpg', 'cat-white-chaotic-scream.jpg', 'cat-flash-squint-blep.jpg'],
  },
  {
    id: 'cool-hoodie',
    label: 'Cool Hoodie',
    category: 'solo',
    filenames: ['cat-cool-hoodie-thumbsup.jpg', 'kitten-black-hoodie-blep.jpg', 'monkey-grey-hoodie-chill.jpg'],
  },
  {
    id: 'sweet-duo',
    label: 'Sweet Duo',
    category: 'duo',
    filenames: ['cat-cheek-kiss-duo.jpg', 'dog-clingy-hug.jpg', 'samoyed-cat-blep-hug.jpg'],
  },
  {
    id: 'goofy-duo',
    label: 'Goofy Duo',
    category: 'duo',
    filenames: ['cat-goofy-squish.jpg', 'cat-sideeye-tuxedo.jpg', 'monkey-wink-shock.jpg'],
  },
  {
    id: 'bestie-trio',
    label: 'Bestie Trio',
    category: 'trio',
    filenames: ['cat-selfie-trio.jpg', 'bears-heart-trio.jpg', 'shiba-selfie-trio.jpg'],
  },
  {
    id: 'squad-chaos',
    label: 'Squad Chaos',
    category: 'group',
    filenames: ['cat-squad-sunglasses-group.jpg', 'monkey-squad-huddle.jpg', 'shiba-squad-stack-group.jpg'],
  },
  {
    id: 'halal-cats',
    label: 'Halal Cats',
    category: 'solo',
    filenames: ['cat-sheikh-shades.jpg', 'cat-white-hijab-sit.jpg', 'cat-mukena-trio.jpg'],
  },
  {
    id: 'spa-cozy',
    label: 'Spa & Cozy',
    category: 'solo',
    filenames: ['cat-pink-bonnet-lipgloss.jpg', 'monkey-pink-bow-mask-pout.jpg', 'monkey-sheet-mask-peace.jpg'],
  },
  {
    id: 'street-drip',
    label: 'Street Drip',
    category: 'solo',
    filenames: ['cat-durag-diamond-chain.jpg', 'cat-bucket-hat-shades.jpg', 'cat-pink-hoodie-glasses.jpg'],
  },
];

export function resolveSamplePosePackIds(
  pack: SamplePosePackSpec,
  allSamples: readonly SampleAssetItem[],
): string[] {
  const byFile = new Map(allSamples.map((s) => [s.filename, s.id]));
  const resolved = pack.filenames
    .map((fn) => byFile.get(fn))
    .filter((id): id is string => Boolean(id));
  if (resolved.length >= 3) return resolved.slice(0, 3);

  const fallback = allSamples
    .filter((s) => s.category === pack.category && !resolved.includes(s.id))
    .map((s) => s.id);
  const combined = [...resolved, ...fallback];
  if (combined.length > 0) {
    while (combined.length < 3) combined.push(combined[combined.length % combined.length]!);
    return combined.slice(0, 3);
  }
  return allSamples.slice(0, 3).map((s) => s.id);
}

export function applyPosePackToPairIds(
  pack: SamplePosePackSpec,
  allSamples: readonly SampleAssetItem[],
  currentPairIds: readonly string[],
  pairCount: SamplePairCount,
): string[] {
  const packIds = resolveSamplePosePackIds(pack, allSamples);
  if (packIds.length === 0) return [...currentPairIds];

  if (pairCount === 1) {
    const active = currentPairIds[0] ?? '';
    const currIdx = packIds.indexOf(active);
    const nextId = currIdx >= 0 ? packIds[(currIdx + 1) % packIds.length]! : packIds[0]!;
    return [nextId, packIds[1] ?? nextId, packIds[2] ?? nextId];
  }
  return [packIds[0]!, packIds[1] ?? packIds[0]!, packIds[2] ?? packIds[0]!];
}

export function shuffleAllPairSampleIds(
  samples: readonly SampleAssetItem[],
  count = 3,
  currentIds: readonly string[] = [],
  rand: () => number = Math.random,
): string[] {
  if (samples.length === 0) return Array.from({ length: count }, () => '');
  const pool = [...samples];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1)) % (i + 1);
    const tmp = pool[i]!;
    pool[i] = pool[j]!;
    pool[j] = tmp;
  }
  const next = Array.from({ length: count }, (_, idx) => pool[idx % pool.length]!.id);
  if (samples.length > 1 && next[0] === currentIds[0]) {
    const swapIdx = next.findIndex((id) => id !== currentIds[0]);
    if (swapIdx > 0) {
      const first = next[0]!;
      next[0] = next[swapIdx]!;
      next[swapIdx] = first;
    } else {
      const alt = samples.find((s) => s.id !== currentIds[0]);
      if (alt) next[0] = alt.id;
    }
  }
  return next;
}

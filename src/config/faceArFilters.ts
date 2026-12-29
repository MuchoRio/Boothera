import type { FaceArAnimalId, FaceArFilterId } from '../types/booth';

export interface FaceArColorVariant {
  id: FaceArFilterId;
  key: string;
  label: string;
  swatch: string;
  swatchAccent: string;
  outer: string;
  outerRight?: string;
  inner: string;
  tip?: string;
  nose: string;
  blushRgba: string;
  whiskers?: string;
  snout?: string;
  accent?: string;
  marking?: 'none' | 'shiba-brows' | 'dalmatian' | 'tabby' | 'calico' | 'red-panda';
}

export interface FaceArFilterPreset {
  id: 'none' | FaceArAnimalId;
  label: string;
  emoji: string;
  accentColor: string;
  description: string;
  variants: readonly FaceArColorVariant[];
}

export const FACE_AR_FILTERS: readonly FaceArFilterPreset[] = [
  {
    id: 'none',
    label: 'Off',
    emoji: '✨',
    accentColor: '#A8A29E',
    description: 'Natural live camera without AR animal overlays.',
    variants: [],
  },
  {
    id: 'fox',
    label: 'Fox',
    emoji: '🦊',
    accentColor: '#E86F2C',
    description: 'Fluffy pointed fox ears, nose, blush, and whiskers.',
    variants: [
      { id: 'fox:auburn', key: 'auburn', label: 'Red Fox', swatch: '#E86F2C', swatchAccent: '#4A2511', outer: '#E86F2C', inner: '#FFF3E2', tip: '#4A2511', nose: '#3D271E', blushRgba: 'rgba(251, 146, 108, 0.36)', whiskers: 'rgba(255, 248, 240, 0.92)' },
      { id: 'fox:kitsune', key: 'kitsune', label: 'Shiro Kitsune', swatch: '#FFFDF9', swatchAccent: '#E11D48', outer: '#FFFDF9', inner: '#FFE4E6', tip: '#E11D48', nose: '#BE123C', blushRgba: 'rgba(244, 63, 94, 0.34)', whiskers: 'rgba(225, 29, 72, 0.78)' },
      { id: 'fox:silver', key: 'silver', label: 'Silver Fox', swatch: '#64748B', swatchAccent: '#1E293B', outer: '#64748B', inner: '#F1F5F9', tip: '#1E293B', nose: '#1E293B', blushRgba: 'rgba(244, 152, 168, 0.32)', whiskers: 'rgba(248, 250, 252, 0.9)' },
      { id: 'fox:sakura', key: 'sakura', label: 'Sakura Fox', swatch: '#F9A8D4', swatchAccent: '#BE185D', outer: '#F9A8D4', inner: '#FFF1F2', tip: '#BE185D', nose: '#DB2777', blushRgba: 'rgba(244, 114, 182, 0.40)', whiskers: 'rgba(255, 255, 255, 0.92)' },
    ],
  },
  {
    id: 'dog',
    label: 'Puppy',
    emoji: '🐶',
    accentColor: '#B8743E',
    description: 'Floppy puppy ears, glossy nose, and playful tongue when you open your mouth.',
    variants: [
      { id: 'dog:caramel', key: 'caramel', label: 'Caramel', swatch: '#B8743E', swatchAccent: '#8C4F23', outer: '#B8743E', inner: '#8C4F23', nose: '#3B2314', blushRgba: 'rgba(244, 152, 134, 0.32)', accent: 'rgba(92, 54, 30, 0.55)' },
      { id: 'dog:kuro-inu', key: 'kuro-inu', label: 'Kuro Inu', swatch: '#272424', swatchAccent: '#E2B47E', outer: '#272424', inner: '#44403C', nose: '#18181B', blushRgba: 'rgba(244, 152, 150, 0.34)', accent: '#E2B47E', marking: 'shiba-brows' },
      { id: 'dog:shiro-inu', key: 'shiro-inu', label: 'Shiro Inu', swatch: '#FFFDF9', swatchAccent: '#EBD3BA', outer: '#FFFDF9', inner: '#EBD3BA', nose: '#3B2314', blushRgba: 'rgba(249, 168, 188, 0.38)', accent: 'rgba(120, 82, 54, 0.42)' },
      { id: 'dog:spotted', key: 'spotted', label: 'Dalmatian', swatch: '#F8F6F2', swatchAccent: '#292524', outer: '#F8F6F2', inner: '#E7E0D8', nose: '#292524', blushRgba: 'rgba(244, 152, 154, 0.34)', accent: '#292524', marking: 'dalmatian' },
    ],
  },
  {
    id: 'cat',
    label: 'Kitty',
    emoji: '🐱',
    accentColor: '#F472B6',
    description: 'Perked kitty ears, cute triangle nose, whiskers, and soft blush.',
    variants: [
      { id: 'cat:shiro-neko', key: 'shiro-neko', label: 'Shiro Neko', swatch: '#FFF9F5', swatchAccent: '#F9A8C9', outer: '#FFF9F5', inner: '#F9A8C9', nose: '#F472B6', blushRgba: 'rgba(249, 168, 201, 0.38)', whiskers: '#3D271E' },
      { id: 'cat:kuro-neko', key: 'kuro-neko', label: 'Kuro Neko', swatch: '#232023', swatchAccent: '#F472B6', outer: '#232023', inner: '#F472B6', nose: '#F472B6', blushRgba: 'rgba(244, 114, 182, 0.36)', whiskers: 'rgba(255, 255, 255, 0.92)' },
      { id: 'cat:orange', key: 'orange', label: 'Oren Tabby', swatch: '#F59E42', swatchAccent: '#C25E18', outer: '#F59E42', inner: '#FDE2C4', nose: '#FB7185', blushRgba: 'rgba(251, 146, 108, 0.38)', whiskers: '#5C3216', accent: '#C25E18', marking: 'tabby' },
      { id: 'cat:calico', key: 'calico', label: 'Mike Calico', swatch: '#FFFBF5', swatchAccent: '#EA7A2E', outer: '#EA7A2E', outerRight: '#292524', inner: '#F9A8C9', nose: '#F472B6', blushRgba: 'rgba(249, 168, 201, 0.36)', whiskers: '#3D271E', marking: 'calico' },
    ],
  },
  {
    id: 'bunny',
    label: 'Bunny',
    emoji: '🐰',
    accentColor: '#F9A8C9',
    description: 'Tall plush bunny ears with floppy tip, pink nose, and cheek hearts.',
    variants: [
      { id: 'bunny:snow', key: 'snow', label: 'Shiro Usagi', swatch: '#FFFFFF', swatchAccent: '#FBCFE8', outer: '#FFFFFF', inner: '#FBCFE8', nose: '#F472B6', blushRgba: 'rgba(251, 182, 206, 0.42)', whiskers: 'rgba(255, 255, 255, 0.92)', accent: '#F472B6' },
      { id: 'bunny:kuro-usagi', key: 'kuro-usagi', label: 'Kuro Usagi', swatch: '#292524', swatchAccent: '#F9A8D4', outer: '#292524', inner: '#F9A8D4', nose: '#F472B6', blushRgba: 'rgba(244, 114, 182, 0.38)', whiskers: 'rgba(255, 255, 255, 0.92)', accent: '#F472B6' },
      { id: 'bunny:mocha', key: 'mocha', label: 'Mocha Lop', swatch: '#C89B74', swatchAccent: '#F5D5C8', outer: '#C89B74', inner: '#F5D5C8', nose: '#9A5B3E', blushRgba: 'rgba(244, 158, 148, 0.38)', whiskers: 'rgba(255, 248, 240, 0.9)', accent: '#E07A5F' },
      { id: 'bunny:berry', key: 'berry', label: 'Sakura Usagi', swatch: '#FCE7F3', swatchAccent: '#F472B6', outer: '#FCE7F3', inner: '#F472B6', nose: '#EC4899', blushRgba: 'rgba(244, 114, 182, 0.44)', whiskers: 'rgba(255, 255, 255, 0.92)', accent: '#EC4899' },
    ],
  },
  {
    id: 'bear',
    label: 'Bear',
    emoji: '🐻',
    accentColor: '#C98A55',
    description: 'Round plush bear ears, soft snout, and rosy teddy blush.',
    variants: [
      { id: 'bear:honey', key: 'honey', label: 'Honey Kuma', swatch: '#C98A55', swatchAccent: '#FDEBD0', outer: '#C98A55', inner: '#FDEBD0', snout: 'rgba(253, 235, 208, 0.86)', nose: '#3D271E', blushRgba: 'rgba(244, 150, 146, 0.36)' },
      { id: 'bear:kuro-kuma', key: 'kuro-kuma', label: 'Kuro Kuma', swatch: '#2D2826', swatchAccent: '#A69082', outer: '#2D2826', inner: '#8C786C', snout: 'rgba(182, 162, 148, 0.84)', nose: '#171413', blushRgba: 'rgba(244, 142, 156, 0.36)' },
      { id: 'bear:shiro-kuma', key: 'shiro-kuma', label: 'Shiro Kuma', swatch: '#F8FAFC', swatchAccent: '#CBD5E1', outer: '#F8FAFC', inner: '#DCE8F2', snout: 'rgba(241, 245, 249, 0.88)', nose: '#334155', blushRgba: 'rgba(249, 168, 201, 0.38)' },
      { id: 'bear:strawberry', key: 'strawberry', label: 'Berry Kuma', swatch: '#F4A9BE', swatchAccent: '#FFF1F5', outer: '#F4A9BE', inner: '#FFF1F5', snout: 'rgba(255, 241, 245, 0.88)', nose: '#9D174D', blushRgba: 'rgba(244, 114, 182, 0.42)' },
    ],
  },
  {
    id: 'panda',
    label: 'Panda',
    emoji: '🐼',
    accentColor: '#272424',
    description: 'Round panda ears, cute snout, blush, and leaf accent.',
    variants: [
      { id: 'panda:classic', key: 'classic', label: 'Classic', swatch: '#272424', swatchAccent: '#4ADE80', outer: '#272424', inner: '#44403C', nose: '#272424', blushRgba: 'rgba(249, 168, 201, 0.38)', accent: '#4ADE80' },
      { id: 'panda:red-panda', key: 'red-panda', label: 'Red Panda', swatch: '#C85226', swatchAccent: '#FFF4E6', outer: '#C85226', inner: '#FFF4E6', nose: '#3D271E', blushRgba: 'rgba(251, 146, 108, 0.38)', accent: '#4ADE80', marking: 'red-panda' },
      { id: 'panda:mocha-panda', key: 'mocha-panda', label: 'Choco Panda', swatch: '#6B442A', swatchAccent: '#A87B5B', outer: '#6B442A', inner: '#A87B5B', nose: '#4A2E1B', blushRgba: 'rgba(244, 156, 148, 0.38)', accent: '#86EFAC' },
      { id: 'panda:sakura-panda', key: 'sakura-panda', label: 'Sakura Panda', swatch: '#E879A0', swatchAccent: '#FBCFE8', outer: '#E879A0', inner: '#FBCFE8', nose: '#9D174D', blushRgba: 'rgba(244, 114, 182, 0.42)', accent: '#F9A8D4' },
    ],
  },
];

const VALID_IDS = new Set<string>([
  'none',
  ...FACE_AR_FILTERS.map((f) => f.id),
  ...FACE_AR_FILTERS.flatMap((f) => f.variants.map((v) => v.id)),
]);

export function isFaceArFilterId(value: unknown): value is FaceArFilterId {
  return typeof value === 'string' && VALID_IDS.has(value);
}

export function getActiveFaceArAnimal(id: FaceArFilterId): 'none' | FaceArAnimalId {
  if (id === 'none') return 'none';
  const base = id.split(':')[0] as FaceArAnimalId;
  return FACE_AR_FILTERS.some((f) => f.id === base) ? base : 'none';
}

export function parseFaceArFilter(id: FaceArFilterId): {
  animal: FaceArAnimalId | null;
  variant: FaceArColorVariant | null;
} {
  if (id === 'none') return { animal: null, variant: null };
  const [rawAnimal, rawVariant] = id.split(':');
  const preset = FACE_AR_FILTERS.find((f) => f.id === rawAnimal);
  if (!preset || preset.id === 'none' || preset.variants.length === 0) {
    return { animal: null, variant: null };
  }
  const variant = rawVariant
    ? preset.variants.find((v) => v.key === rawVariant) ?? preset.variants[0]!
    : preset.variants[0]!;
  return { animal: preset.id, variant };
}

export function getFaceArFilterPreset(id: string): FaceArFilterPreset {
  const base = id.split(':')[0];
  return FACE_AR_FILTERS.find((item) => item.id === base) ?? FACE_AR_FILTERS[0]!;
}

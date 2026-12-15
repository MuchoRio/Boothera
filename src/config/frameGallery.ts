import type {
  CollageSlotSpec,
  CutShapeId,
  FrameTemplateCategory,
  FrameTemplateSizeFilter,
  LayoutId,
} from '../types/booth';
import { DIGITAL_OS_FRAME_TEMPLATES } from './frameGalleryDigital';
import { EXTRA_FRAME_GALLERY_TEMPLATES } from './frameGalleryExtra';

export type FrameGalleryArtKey =
  | 'toasty' | 'ribbon-kitty' | 'sweetheart-mix' | 'all-hearts' | 'now-playing' | 'vinyl-track'
  | 'bday-cake' | 'party-grid' | 'film-series' | 'seoul-diary' | 'cloudy-story' | 'matcha-grid'
  | 'bunny-milk' | 'froggy-pond' | 'shiba-bakery' | 'duckling-splash' | 'panda-bamboo'
  | 'strawberry-cream' | 'starlight-tarot' | 'y2k-cyber' | 'postage-stamp' | 'kpop-photocard'
  | 'cassette-tape' | 'confetti-crown'
  | 'macos-ig-collage' | 'ios-lockscreen-story' | 'imessage-scrapbook'
  | 'finder-desktop-2cut' | 'win98-nostalgia-4cut' | 'music-player-story';

export type FrameDecorStyle = 'photo-hug' | 'clean-edge';
export type FrameDecorFilter = 'all' | FrameDecorStyle;

export interface FrameGalleryTemplate {
  id: FrameGalleryArtKey;
  title: string;
  subtitle: string;
  category: Exclude<FrameTemplateCategory, 'all'>;
  sizeFilter: Exclude<FrameTemplateSizeFilter, 'all'>;
  decorStyle: FrameDecorStyle;
  sizeBadge: string;
  layoutId: LayoutId;
  bgColor: string;
  inkColor: string;
  slotBgColor: string;
  slotBorderColor: string;
  defaultCaption: string;
  cutShapes: CutShapeId | readonly CutShapeId[];
  ambientPhotoBackdrop?: boolean;
  collageSlots?: readonly CollageSlotSpec[];
}

export const FRAME_GALLERY_DECOR_FILTERS: ReadonlyArray<{ id: FrameDecorFilter; label: string }> = [
  { id: 'all', label: 'All Edges' },
  { id: 'photo-hug', label: 'Photo Hug' },
  { id: 'clean-edge', label: 'Clean Edge' },
];

export const FRAME_GALLERY_CATEGORIES: ReadonlyArray<{ id: FrameTemplateCategory; label: string }> = [
  { id: 'all', label: 'All Categories' },
  { id: 'digital', label: 'Digital OS' },
  { id: 'couple', label: 'Couple' },
  { id: 'cute', label: 'Cute' },
  { id: 'series', label: 'Series' },
  { id: 'music', label: 'Music' },
  { id: 'birthday', label: 'Birthday' },
];

export const FRAME_GALLERY_SIZES: ReadonlyArray<{ id: FrameTemplateSizeFilter; label: string }> = [
  { id: 'all', label: 'All Sizes' },
  { id: 'strip', label: 'Strip (4-Cut)' },
  { id: '2cut-3cut', label: '2-Cut / 3-Cut' },
  { id: '6cut', label: '6-Cut Grid' },
  { id: 'story', label: 'IG Story (9:16)' },
];

export const BUILTIN_BASE_TEMPLATES: readonly FrameGalleryTemplate[] = [
  {
    id: 'toasty',
    title: 'Toasty Latte',
    subtitle: 'Warm cafe bear & toast mascots peaking around classic 4-cut prints',
    category: 'cute',
    sizeFilter: 'strip',
    decorStyle: 'photo-hug',
    sizeBadge: 'Strip 4-Cut',
    layoutId: '4cut',
    bgColor: '#F5DFC9',
    inkColor: '#4E3422',
    slotBgColor: '#FFFDF8',
    slotBorderColor: 'rgba(110, 82, 70, 0.28)',
    defaultCaption: 'TOASTY DAY',
    cutShapes: 'rect',
  },
  {
    id: 'ribbon-kitty',
    title: 'Ribbon Kitty',
    subtitle: 'Soft pastel polka backdrop with black kitty & coquette pink ribbons',
    category: 'cute',
    sizeFilter: 'strip',
    decorStyle: 'photo-hug',
    sizeBadge: 'Strip 4-Cut',
    layoutId: '4cut',
    bgColor: '#FBE2E6',
    inkColor: '#3A1D28',
    slotBgColor: '#FFFDFD',
    slotBorderColor: 'rgba(218, 108, 146, 0.34)',
    defaultCaption: 'SO CUTE',
    cutShapes: 'rect',
  },
  {
    id: 'sweetheart-mix',
    title: 'Sweetheart Mix',
    subtitle: 'Hero heart cutout on shot 2 with couple cat & bear mascot duo',
    category: 'couple',
    sizeFilter: 'strip',
    decorStyle: 'photo-hug',
    sizeBadge: 'Strip 4-Cut',
    layoutId: '4cut',
    bgColor: '#F6D7CC',
    inkColor: '#3B231D',
    slotBgColor: '#FFFDFB',
    slotBorderColor: 'rgba(138, 86, 76, 0.30)',
    defaultCaption: 'I LOVE YOU',
    cutShapes: ['rect', 'heart', 'rect', 'rect'],
  },
  {
    id: 'all-hearts',
    title: 'All Hearts Club',
    subtitle: 'All four photo windows framed in playful sculpted heart cutouts',
    category: 'couple',
    sizeFilter: 'strip',
    decorStyle: 'photo-hug',
    sizeBadge: 'Strip 4-Cut',
    layoutId: '4cut',
    bgColor: '#FBE2E6',
    inkColor: '#3D1C26',
    slotBgColor: '#FFFDFE',
    slotBorderColor: 'rgba(224, 96, 136, 0.36)',
    defaultCaption: 'ALL HEARTS',
    cutShapes: ['heart', 'heart', 'heart', 'heart'],
  },
  {
    id: 'now-playing',
    title: 'Now Playing',
    subtitle: 'Darkroom music player strip with emerald playback progress bar',
    category: 'music',
    sizeFilter: 'strip',
    decorStyle: 'clean-edge',
    sizeBadge: 'Strip 4-Cut',
    layoutId: '4cut',
    bgColor: '#181A20',
    inkColor: '#F3F4F8',
    slotBgColor: '#2B2D35',
    slotBorderColor: 'rgba(255, 255, 255, 0.22)',
    defaultCaption: 'PLAYING BOOTHERA FM',
    cutShapes: 'rect',
  },
  {
    id: 'vinyl-track',
    title: 'Vinyl Tracklist',
    subtitle: 'Analog cream sleeve with vinyl record spin motif for 2-cut keepsakes',
    category: 'music',
    sizeFilter: '2cut-3cut',
    decorStyle: 'clean-edge',
    sizeBadge: '2-Cut',
    layoutId: '2cut',
    bgColor: '#F3EBDC',
    inkColor: '#26211C',
    slotBgColor: '#FFFCF6',
    slotBorderColor: 'rgba(56, 46, 36, 0.26)',
    defaultCaption: 'SIDE A TRACK 01',
    cutShapes: 'rect',
  },
  {
    id: 'bday-cake',
    title: 'Happy Bday Cake',
    subtitle: 'Festive buttercream card with strawberry cake, candle & confetti specks',
    category: 'birthday',
    sizeFilter: 'strip',
    decorStyle: 'photo-hug',
    sizeBadge: 'Strip 4-Cut',
    layoutId: '4cut',
    bgColor: '#FFF4D8',
    inkColor: '#4A2B18',
    slotBgColor: '#FFFFFF',
    slotBorderColor: 'rgba(182, 118, 62, 0.30)',
    defaultCaption: 'HAPPY BDAY!',
    cutShapes: 'rect',
  },
  {
    id: 'party-grid',
    title: 'Party Balloon Grid',
    subtitle: '6-cut checkerboard celebration mixing rect and arch cutouts',
    category: 'birthday',
    sizeFilter: '6cut',
    decorStyle: 'photo-hug',
    sizeBadge: '6-Cut Grid',
    layoutId: '6cut',
    bgColor: '#EEF0FF',
    inkColor: '#262B54',
    slotBgColor: '#FFFFFF',
    slotBorderColor: 'rgba(90, 98, 168, 0.28)',
    defaultCaption: 'PARTY TIME',
    cutShapes: ['rect', 'arch', 'arch', 'rect', 'rect', 'arch'],
  },
  {
    id: 'film-series',
    title: '35mm Film Series',
    subtitle: 'Authentic darkroom sprocket holes & amber Kodak series markings',
    category: 'series',
    sizeFilter: 'strip',
    decorStyle: 'clean-edge',
    sizeBadge: 'Strip 4-Cut',
    layoutId: '4cut',
    bgColor: '#1B1B1D',
    inkColor: '#F4B942',
    slotBgColor: '#2C2C30',
    slotBorderColor: 'rgba(244, 185, 66, 0.45)',
    defaultCaption: 'KODAK 400 SERIES 01',
    cutShapes: 'rect',
  },
  {
    id: 'seoul-diary',
    title: 'Seoul Diary',
    subtitle: 'Editorial 3-cut journal with pastel washi tape & middle arch frame',
    category: 'series',
    sizeFilter: '2cut-3cut',
    decorStyle: 'photo-hug',
    sizeBadge: '3-Cut',
    layoutId: '3cut',
    bgColor: '#F6EFE6',
    inkColor: '#2E261E',
    slotBgColor: '#FFFFFF',
    slotBorderColor: 'rgba(92, 76, 62, 0.24)',
    defaultCaption: 'SEOUL DIARY 2026',
    cutShapes: ['rect', 'arch', 'rect'],
  },
  {
    id: 'cloudy-story',
    title: 'Cloudy Story',
    subtitle: 'Vertical 9:16 IG Story sheet pairing arch & heart sky cutouts',
    category: 'cute',
    sizeFilter: 'story',
    decorStyle: 'clean-edge',
    sizeBadge: 'IG Story 9:16',
    layoutId: 'story',
    bgColor: '#E4F0FB',
    inkColor: '#1E3A5F',
    slotBgColor: '#FFFFFF',
    slotBorderColor: 'rgba(59, 130, 246, 0.30)',
    defaultCaption: 'CLOUDY STORY',
    cutShapes: ['arch', 'heart'],
  },
  {
    id: 'matcha-grid',
    title: 'Matcha Bear Grid',
    subtitle: 'Green striped cafe cloth framing 6-cut snapshots with mini bear',
    category: 'cute',
    sizeFilter: '6cut',
    decorStyle: 'clean-edge',
    sizeBadge: '6-Cut Grid',
    layoutId: '6cut',
    bgColor: '#E6EEDB',
    inkColor: '#21341B',
    slotBgColor: '#FFFFFF',
    slotBorderColor: 'rgba(66, 108, 52, 0.28)',
    defaultCaption: 'MATCHA CLUB',
    cutShapes: 'rect',
  },
];

export const FRAME_GALLERY_TEMPLATES: readonly FrameGalleryTemplate[] = [
  ...DIGITAL_OS_FRAME_TEMPLATES,
  ...BUILTIN_BASE_TEMPLATES,
  ...EXTRA_FRAME_GALLERY_TEMPLATES,
];

export function getFrameGalleryTemplate(id?: string | null): FrameGalleryTemplate | null {
  if (!id) return null;
  return FRAME_GALLERY_TEMPLATES.find((tpl) => tpl.id === id) ?? null;
}

export function filterFrameGalleryTemplates(
  category: FrameTemplateCategory,
  size: FrameTemplateSizeFilter,
  decor: FrameDecorFilter = 'all',
): FrameGalleryTemplate[] {
  return FRAME_GALLERY_TEMPLATES.filter((tpl) => {
    const matchCategory = category === 'all' || tpl.category === category;
    const matchSize = size === 'all' || tpl.sizeFilter === size;
    const matchDecor = decor === 'all' || tpl.decorStyle === decor;
    return matchCategory && matchSize && matchDecor;
  });
}

export function getTemplateCutShape(
  template: FrameGalleryTemplate | null,
  cutIndex: number,
): CutShapeId | null {
  if (!template) return null;
  if (typeof template.cutShapes === 'string') return template.cutShapes;
  return template.cutShapes[cutIndex % template.cutShapes.length] ?? 'rect';
}

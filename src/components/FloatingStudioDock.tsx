import { useEffect } from 'react';
import { LayoutGrid, SlidersHorizontal, SmilePlus, UserRound, X } from 'lucide-react';
import type { FrameCustomizationState } from '../hooks/useFrameCustomization';
import type { EffectOptions, FilterId, LayoutId, SplitMode, StudioShootMode } from '../types/booth';
import { EffectsControls } from './EffectsControls';
import { LayoutFrameControls } from './LayoutFrameControls';
import { PoseControls } from './PoseControls';

export type DockSheetId = 'layout' | 'filter' | 'pose';

interface FloatingStudioDockProps {
  activeSheet: DockSheetId | null;
  onToggleSheet: (sheet: DockSheetId) => void;
  layoutCustomActive: boolean;
  filterCustomActive: boolean;
  poseCustomActive: boolean;
  isStickersOpen?: boolean;
  onToggleStickers?: () => void;
  stickerCount?: number;
  canEditStickers?: boolean;
}

interface StudioOptionPanelProps {
  activeSheet: DockSheetId | null;
  onCloseSheet: () => void;
  layoutId: LayoutId;
  onSelectLayout: (id: LayoutId) => void;
  slotCount: number;
  splitMode: SplitMode;
  onChangeSplitMode: (mode: SplitMode) => void;
  filterId: FilterId;
  onSelectFilter: (id: FilterId) => void;
  effects: EffectOptions;
  onChangeEffects: (next: EffectOptions) => void;
  frameConfig: FrameCustomizationState;
  onOpenFrameGallery?: () => void;
  onSelectStudioMode?: (mode: StudioShootMode) => void;
}

const SHEET_META: Record<DockSheetId, { label: string; title: string; icon: typeof LayoutGrid }> = {
  layout: { label: 'Layout', title: 'Layout & Frame', icon: LayoutGrid },
  filter: { label: 'Filter', title: 'Filter & Effects', icon: SlidersHorizontal },
  pose: { label: 'Pose', title: 'Pose & Cut Style', icon: UserRound },
};

const DOCK_ITEMS: ReadonlyArray<DockSheetId> = ['layout', 'filter', 'pose'];

export function StudioOptionPanel(props: StudioOptionPanelProps) {
  const {
    activeSheet, onCloseSheet,
    layoutId, onSelectLayout, slotCount, splitMode, onChangeSplitMode,
    filterId, onSelectFilter, effects, onChangeEffects, frameConfig, onOpenFrameGallery, onSelectStudioMode,
  } = props;

  useEffect(() => {
    if (!activeSheet) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseSheet();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeSheet, onCloseSheet]);

  if (!activeSheet) return null;

  const ActiveIcon = SHEET_META[activeSheet].icon;

  return (
    <aside
      role="dialog"
      aria-label={`${SHEET_META[activeSheet].title} options`}
      className="hb-drawer-in fixed bottom-[74px] left-1/2 z-40 flex max-h-[38dvh] w-[min(calc(100vw-1rem),420px)] -translate-x-1/2 flex-col overflow-hidden rounded-2xl border shadow-2xl lg:static lg:bottom-auto lg:left-auto lg:z-auto lg:max-h-[min(calc(100dvh-150px),620px)] lg:w-full lg:translate-x-0 lg:shadow-sm"
      style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)' }}
    >
      <div
        className="flex items-center justify-between border-b px-4 py-2.5"
        style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)' }}
      >
        <div className="flex items-center gap-2">
          <ActiveIcon className="h-4 w-4" style={{ color: 'var(--hb-accent)' }} />
          <h2 className="text-xs font-bold tracking-wide uppercase" style={{ color: 'var(--hb-ink)' }}>
            {SHEET_META[activeSheet].title}
          </h2>
        </div>

        <button
          type="button"
          onClick={onCloseSheet}
          aria-label={`Close ${SHEET_META[activeSheet].label} panel`}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors"
          style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3.5">
        {activeSheet === 'layout' && (
          <LayoutFrameControls
            layoutId={layoutId}
            onSelectLayout={onSelectLayout}
            splitMode={splitMode}
            frameConfig={frameConfig}
            onOpenFrameGallery={onOpenFrameGallery}
            onSelectStudioMode={onSelectStudioMode}
          />
        )}

        {activeSheet === 'filter' && (
          <EffectsControls
            filterId={filterId}
            slotFilterOverrides={frameConfig.slotFilterOverrides}
            onApplyFilterScope={(scope, nextId) =>
              frameConfig.applyFilterOverride(
                scope,
                nextId,
                filterId,
                splitMode === 'half' ? slotCount * 2 : slotCount,
                splitMode,
                onSelectFilter,
              )
            }
            onClearFilterOverrides={frameConfig.clearSlotFilterOverrides}
            effects={effects}
            onChangeEffects={onChangeEffects}
            layoutId={layoutId}
            slotCount={slotCount}
            splitMode={splitMode}
            onUseWideSingle={() => {
              onSelectLayout('1cut');
              onChangeSplitMode('full');
            }}
          />
        )}

        {activeSheet === 'pose' && (
          <PoseControls frameConfig={frameConfig} slotCount={slotCount} splitMode={splitMode} />
        )}
      </div>
    </aside>
  );
}

export function FloatingStudioDock({
  activeSheet,
  onToggleSheet,
  layoutCustomActive,
  filterCustomActive,
  poseCustomActive,
  isStickersOpen = false,
  onToggleStickers,
  stickerCount = 0,
  canEditStickers = false,
}: FloatingStudioDockProps) {
  const activeFlags: Record<DockSheetId, boolean> = {
    layout: layoutCustomActive,
    filter: filterCustomActive,
    pose: poseCustomActive,
  };

  return (
    <nav aria-label="Primary studio controls" className="fixed bottom-4 left-1/2 z-40 -translate-x-1/2">
      <div
        className="inline-flex items-center gap-1 rounded-full border p-1 shadow-lg"
        style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)' }}
      >
        {DOCK_ITEMS.map((id) => {
          const { label, icon: Icon } = SHEET_META[id];
          const active = activeSheet === id;
          const hasActiveDot = !active && activeFlags[id];
          return (
            <button
              key={id}
              type="button"
              aria-expanded={active}
              aria-haspopup="dialog"
              onClick={() => onToggleSheet(id)}
              className="relative inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-xs font-bold transition-colors"
              style={{
                backgroundColor: active ? 'var(--hb-accent)' : 'transparent',
                color: active ? 'var(--hb-accent-ink)' : 'var(--hb-ink)',
              }}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
              {hasActiveDot && (
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: 'var(--hb-accent)' }} />
              )}
            </button>
          );
        })}
        {onToggleStickers && canEditStickers && (
          <button
            type="button"
            aria-expanded={isStickersOpen}
            aria-haspopup="dialog"
            onClick={onToggleStickers}
            className="relative inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-xs font-bold transition-colors"
            style={{
              backgroundColor: isStickersOpen ? 'var(--hb-accent)' : 'transparent',
              color: isStickersOpen ? 'var(--hb-accent-ink)' : 'var(--hb-ink)',
            }}
          >
            <SmilePlus className="h-4 w-4" />
            <span>{stickerCount > 0 ? `Stickers (${stickerCount})` : 'Stickers'}</span>
          </button>
        )}
      </div>
    </nav>
  );
}

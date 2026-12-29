import { Layers } from 'lucide-react';
import { BORDERLESS_FRAME_STYLE, isStripSeamless } from '../config/effectTargets';
import { getFrameGalleryTemplate } from '../config/frameGallery';
import { getLayoutPreset } from '../config/presets';
import { hasAnyGuideOverlay } from '../config/slotStyleOverrides';
import type { FrameCustomizationState } from '../hooks/useFrameCustomization';
import type {
  CapturedShot, EffectOptions, FaceArFilterId, FilterId, FrameOverlayId, LayoutId, SplitMode,
  StripCutGroup, StripFrameStyle, StripPanelRatioPreset, StripSlotRect, StripSticker, StudioShootMode,
} from '../types/booth';
import { ClassicLayoutTabPanel } from './ClassicLayoutTabPanel';
import { ClassicStickersTabPanel } from './ClassicStickersTabPanel';
import { ClassicStyleTabPanel } from './ClassicStyleTabPanel';
import { PosePackControls } from './PosePackControls';
import { SampleFramedFinishControls } from './SampleFramedFinishControls';

export type ClassicSetupTabId = 'layout' | 'poses' | 'style' | 'stickers';

interface ClassicStripControlsProps {
  activeTab: ClassicSetupTabId;
  onChangeTab: (tab: ClassicSetupTabId) => void;
  layoutId: LayoutId;
  onSelectLayout: (id: LayoutId) => void;
  slotCount: number;
  splitMode: SplitMode;
  onUseWideSingle: () => void;
  filterId: FilterId;
  onSelectFilter: (id: FilterId) => void;
  faceArFilter: FaceArFilterId;
  onChangeFaceArFilter: (next: FaceArFilterId) => void;
  effects: EffectOptions;
  onChangeEffects: (next: EffectOptions) => void;
  frameConfig: FrameCustomizationState;
  caption: string;
  onChangeCaption: (value: string) => void;
  showDateStamp: boolean;
  onToggleDateStamp: () => void;
  stickers: ReadonlyArray<StripSticker>;
  selectedStickerId: string | null;
  onAddSticker: (content: string, outlined?: boolean) => void;
  onUpdateSticker: (id: string, patch: { size?: number; rotation?: number; outlined?: boolean }) => void;
  onRemoveSticker: (id: string) => void;
  onClearStickers: () => void;
  cuts: ReadonlyArray<StripCutGroup>;
  slots: ReadonlyArray<StripSlotRect>;
  shots: ReadonlyArray<CapturedShot | null>;
  isCameraReady: boolean;
  isCapturing: boolean;
  activeSlotIndex: number | null;
  filledCount: number;
  onRetakeSlot: (slotIndex: number) => void;
  onReplaceSlotFile: (slotIndex: number, files: FileList) => void;
  onCropSlot: (slotIndex: number) => void;
  onClearSlot: (slotIndex: number) => void;
  onSwapCut: (cutIndex: number) => void;
  onReplayDelivery: () => void;
  onOpenFrameGallery?: () => void;
  onSelectStudioMode?: (mode: StudioShootMode) => void;
}

const SETUP_TABS: ReadonlyArray<{ id: ClassicSetupTabId; label: string }> = [
  { id: 'layout', label: 'Layout' },
  { id: 'poses', label: 'Poses' },
  { id: 'style', label: 'Style' },
  { id: 'stickers', label: 'Stickers' },
];

export function ClassicStripControls(props: ClassicStripControlsProps) {
  const {
    activeTab, onChangeTab, layoutId, onSelectLayout, slotCount, splitMode, onUseWideSingle,
    filterId, onSelectFilter, faceArFilter, onChangeFaceArFilter, effects, onChangeEffects, frameConfig,
    caption, onChangeCaption, showDateStamp, onToggleDateStamp,
    onOpenFrameGallery, onSelectStudioMode,
  } = props;

  const isBorderless = isStripSeamless(layoutId, frameConfig.paperBackground, frameConfig.frameId);
  const currentFrameStyle: StripFrameStyle = isBorderless ? BORDERLESS_FRAME_STYLE : 'framed';
  const activeTemplate = getFrameGalleryTemplate(frameConfig.paperBackground.frameTemplateId);
  const hasCollageSlots = Boolean(activeTemplate?.collageSlots && activeTemplate.collageSlots.length === slotCount);
  const panelRatio: StripPanelRatioPreset = frameConfig.paperBackground.panelRatio ?? 'auto';
  const totalSlots = splitMode === 'half' ? slotCount * 2 : slotCount;
  const activePreset = getLayoutPreset(layoutId);
  const targetGuide: FrameOverlayId = splitMode === 'half' ? 'poses' : 'solo-guides';
  const isGuideOn = hasAnyGuideOverlay(frameConfig.frameOverlay, frameConfig.cutOverlayOverrides, slotCount, splitMode);

  const setFrameStyle = (style: StripFrameStyle) => {
    frameConfig.setPaperBackground((prev) => ({ ...prev, stripFrameStyle: style, framed1Cut: style === 'framed' }));
  };

  const setPanelRatio = (ratio: StripPanelRatioPreset) => {
    frameConfig.setPaperBackground((prev) => ({ ...prev, panelRatio: ratio }));
  };

  const ensureGuideEnabled = () => {
    if (!isGuideOn) frameConfig.applyOverlayForScope({ kind: 'all' }, targetGuide, splitMode);
  };

  const framedControls = currentFrameStyle === 'framed' ? (
    <SampleFramedFinishControls
      frameId={frameConfig.frameId}
      onSelectFrame={frameConfig.selectPresetFrame}
      onSelectPresetFrame={frameConfig.selectPresetFrame}
      paperBackground={frameConfig.paperBackground}
      onChangePaperBackground={frameConfig.setPaperBackground}
      onUploadPaperImage={frameConfig.uploadPaperImage}
      onClearPaperImage={frameConfig.clearPaperImage}
      onOpenFrameGallery={onOpenFrameGallery}
      caption={caption}
      onChangeCaption={onChangeCaption}
      showDateStamp={showDateStamp}
      onToggleDateStamp={onToggleDateStamp}
    />
  ) : null;

  return (
    <aside
      aria-label={splitMode === 'half' ? 'Split L | R controls' : 'Free Strip controls'}
      className="rounded-2xl border p-4 space-y-4 shadow-sm"
      style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)' }}
    >
      <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: 'var(--hb-border)' }}>
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4" style={{ color: 'var(--hb-accent)' }} />
          <h2 className="text-xs font-bold tracking-wide uppercase">
            {splitMode === 'half' ? 'Split L | R Setup' : 'Free Strip Setup'}
          </h2>
        </div>
        <span
          className="font-mono-tabular shrink-0 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px]"
          style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-muted)' }}
        >
          {activePreset.shortLabel} · {totalSlots} {totalSlots === 1 ? 'Slot' : 'Slots'}
        </span>
      </div>

      <div
        role="tablist"
        aria-label="Strip setup tabs"
        className="grid grid-cols-4 gap-1 rounded-xl border p-1"
        style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
      >
        {SETUP_TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChangeTab(tab.id)}
              className="h-10 shrink-0 whitespace-nowrap rounded-lg px-1 text-xs font-semibold transition-colors sm:h-9"
              style={{
                backgroundColor: active ? 'var(--hb-ink)' : 'transparent',
                color: active ? 'var(--hb-surface)' : 'var(--hb-muted)',
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'layout' && (
        <ClassicLayoutTabPanel
          splitMode={splitMode}
          layoutId={layoutId}
          panelRatio={panelRatio}
          hasCollageSlots={hasCollageSlots}
          currentFrameStyle={currentFrameStyle}
          framedControls={framedControls}
          onSelectStudioMode={onSelectStudioMode}
          onSelectLayout={onSelectLayout}
          onChangePanelRatio={setPanelRatio}
          onChangeFrameStyle={setFrameStyle}
        />
      )}

      {activeTab === 'poses' && (
        <div className="space-y-3">
          <button
            type="button"
            aria-pressed={isGuideOn}
            onClick={() => frameConfig.applyOverlayForScope({ kind: 'all' }, isGuideOn ? 'none' : targetGuide, splitMode)}
            className="flex h-11 w-full items-center justify-between rounded-xl border px-3 text-xs font-semibold transition-colors"
            style={{
              backgroundColor: isGuideOn ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
              borderColor: isGuideOn ? 'var(--hb-ink)' : 'var(--hb-border)',
              color: isGuideOn ? 'var(--hb-surface)' : 'var(--hb-ink)',
            }}
          >
            <span className="shrink-0 whitespace-nowrap">
              {splitMode === 'half' ? 'Couple Pose Guides' : 'Solo Pose Guides'}
            </span>
            <span className="font-mono-tabular shrink-0 whitespace-nowrap">
              {isGuideOn ? 'ON' : 'OFF'}
            </span>
          </button>

          <PosePackControls
            splitMode={splitMode}
            slotCount={slotCount}
            bakePoseOverlay={frameConfig.bakePoseOverlay}
            onToggleBakePoseOverlay={frameConfig.toggleBakePoseOverlay}
            poseCustomization={frameConfig.poseCustomization}
            onSetCutPose={(cutIdx, poseId) => { ensureGuideEnabled(); frameConfig.setCutPose(splitMode, cutIdx, poseId); }}
            onApplyPosePack={(ids) => { ensureGuideEnabled(); frameConfig.applyPosePack(splitMode, ids); }}
            onShufflePoses={() => { ensureGuideEnabled(); frameConfig.shufflePoses(splitMode); }}
            onToggleIdeaCard={frameConfig.toggleIdeaCard}
            onUploadPoseRefImage={(file) => { ensureGuideEnabled(); frameConfig.uploadPoseRefImage(file); }}
            onClearPoseRefImage={frameConfig.clearPoseRefImage}
          />
        </div>
      )}

      {activeTab === 'style' && (
        <ClassicStyleTabPanel
          frameStyle={currentFrameStyle}
          framedControls={framedControls}
          paperActive={frameConfig.paperBackground.mode !== 'preset' || frameConfig.frameId !== 'white'}
          layoutId={layoutId}
          slotCount={slotCount}
          splitMode={splitMode}
          filterId={filterId}
          onSelectFilter={onSelectFilter}
          faceArFilter={faceArFilter}
          onChangeFaceArFilter={onChangeFaceArFilter}
          effects={effects}
          onChangeEffects={onChangeEffects}
          frameConfig={frameConfig}
          onEnableFramedStrip={() => setFrameStyle('framed')}
          onUseWideSingle={onUseWideSingle}
        />
      )}

      {activeTab === 'stickers' && (
        <ClassicStickersTabPanel
          splitMode={splitMode}
          stickers={props.stickers}
          selectedStickerId={props.selectedStickerId}
          onAddSticker={props.onAddSticker}
          onUpdateSticker={props.onUpdateSticker}
          onRemoveSticker={props.onRemoveSticker}
          onClearStickers={props.onClearStickers}
          caption={caption}
          onChangeCaption={onChangeCaption}
          showDateStamp={showDateStamp}
          onToggleDateStamp={onToggleDateStamp}
          cuts={props.cuts}
          slots={props.slots}
          shots={props.shots}
          isCameraReady={props.isCameraReady}
          isCapturing={props.isCapturing}
          activeSlotIndex={props.activeSlotIndex}
          filledCount={props.filledCount}
          onRetakeSlot={props.onRetakeSlot}
          onReplaceSlotFile={props.onReplaceSlotFile}
          onCropSlot={props.onCropSlot}
          onClearSlot={props.onClearSlot}
          onSwapCut={props.onSwapCut}
          onReplayDelivery={props.onReplayDelivery}
        />
      )}
    </aside>
  );
}

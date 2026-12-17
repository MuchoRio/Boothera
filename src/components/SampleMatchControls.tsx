import { Layers } from 'lucide-react';
import { BORDERLESS_FRAME_STYLE } from '../config/effectTargets';
import type { SampleEffectOptions } from '../hooks/useStudioSettings';
import type {
  FilterId, FrameId, FrameOverlayId, FramePreset, PaperBackgroundConfig, StripSticker, StudioShootMode, TimerSeconds,
} from '../types/booth';
import type {
  SampleAssetItem, SampleCaptureMode, SampleCategory, SampleFrameStyle,
  SampleMatchConfig, SampleOutputLayout, SamplePairCount, SamplePanelRatioPreset, SamplePoseFit, SamplePosition,
} from '../types/sampleMatch';
import { PoseCaptureControls } from './PoseCaptureControls';
import { PosePairExamples } from './PosePairExamples';
import { PoseRatioControls } from './PoseRatioControls';
import { PoseStyleTabPanel } from './PoseStyleTabPanel';
import { SampleFramedFinishControls } from './SampleFramedFinishControls';
import { SampleGalleryPicker } from './SampleGalleryPicker';
import { StickerControls } from './StickerControls';
import { StudioModeSwitcher } from './StudioModeSwitcher';

export type PoseSetupTabId = 'layout' | 'poses' | 'style' | 'stickers';

export interface StickerEditorBridge {
  stickers: ReadonlyArray<StripSticker>;
  selectedStickerId: string | null;
  onAddSticker: (content: string, outlined?: boolean) => void;
  onUpdateSticker: (id: string, patch: { size?: number; rotation?: number; outlined?: boolean }) => void;
  onRemoveSticker: (id: string) => void;
  onClearStickers: () => void;
}

interface SampleMatchControlsProps {
  config: SampleMatchConfig; samples: readonly SampleAssetItem[];
  activeTab: PoseSetupTabId; onChangeTab: (tab: PoseSetupTabId) => void;
  filledCount: number; stickerEditor: StickerEditorBridge;
  activePairIndex: number; activePairSampleId: string;
  filterId: FilterId; effects: SampleEffectOptions; frameId: FrameId; frame: FramePreset; paperBackground: PaperBackgroundConfig;
  caption: string; showDateStamp: boolean; timerSeconds: TimerSeconds;
  onSelectPairIndex: (idx: number) => void; onSelectSample: (id: string) => void;
  onApplyPosePack?: (packId: string) => void; onShuffleAllPairs?: (pool: readonly SampleAssetItem[]) => void;
  onUploadCustomSample: (file: File, category: SampleCategory) => void; onUploadPoseFile?: (file: File, category: SampleCategory) => void;
  onEditActivePose?: () => void; isActivePoseEdited?: boolean; onResetActivePose?: () => void; onRemoveCustomSample?: (id: string) => void;
  onChangePosition: (pos: SamplePosition) => void; onChangeOutputLayout: (layout: SampleOutputLayout) => void;
  onChangeFrameStyle: (style: SampleFrameStyle) => void; onChangePairCount: (count: SamplePairCount) => void;
  onChangePanelRatio?: (ratio: SamplePanelRatioPreset) => void; onChangePoseFit?: (fit: SamplePoseFit) => void;
  onChangeCaptureMode: (mode: SampleCaptureMode) => void; onChangeTimer: (sec: TimerSeconds) => void;
  onChangeFilterOnlyUser: (onlyUser: boolean) => void; onSelectFilter: (id: FilterId) => void;
  onChangeEffects: (next: SampleEffectOptions) => void;
  onChangeCutStyle: (style: FrameOverlayId) => void; onChangeCutStyleOnlyUser: (onlyUser: boolean) => void;
  onSelectFrame: (id: FrameId) => void; onChangePaperBackground: React.Dispatch<React.SetStateAction<PaperBackgroundConfig>>;
  onUploadPaperImage: (file: File) => void; onClearPaperImage: () => void;
  onOpenFrameGallery?: () => void; onSelectStudioMode?: (mode: StudioShootMode) => void;
  onChangeCaption: (value: string) => void; onToggleDateStamp: () => void;
}

const SETUP_TABS: ReadonlyArray<{ id: PoseSetupTabId; label: string }> = [
  { id: 'layout', label: 'Layout' },
  { id: 'poses', label: 'Poses' },
  { id: 'style', label: 'Style' },
  { id: 'stickers', label: 'Stickers' },
];

export function SampleMatchControls({
  config, samples, activeTab, onChangeTab, filledCount, stickerEditor,
  activePairIndex, activePairSampleId, filterId, effects, frameId, frame, paperBackground,
  caption, showDateStamp, timerSeconds,
  onSelectPairIndex, onSelectSample, onApplyPosePack, onShuffleAllPairs, onUploadCustomSample, onUploadPoseFile, onEditActivePose,
  isActivePoseEdited, onResetActivePose, onRemoveCustomSample, onChangePosition,
  onChangeOutputLayout, onChangeFrameStyle, onChangePairCount, onChangePanelRatio, onChangePoseFit, onChangeCaptureMode,
  onChangeTimer, onChangeFilterOnlyUser, onSelectFilter, onChangeEffects, onChangeCutStyle, onChangeCutStyleOnlyUser, onSelectFrame,
  onChangePaperBackground, onUploadPaperImage, onClearPaperImage,
  onOpenFrameGallery, onSelectStudioMode,
  onChangeCaption, onToggleDateStamp,
}: SampleMatchControlsProps) {
  const isSide = config.outputLayout === 'side';
  const orderOptions = isSide
    ? [
        { id: 'top' as const, title: 'Pose Left', sub: 'You on right' },
        { id: 'bottom' as const, title: 'You Left', sub: 'Pose on right' },
      ]
    : [
        { id: 'top' as const, title: 'Pose Top', sub: 'You below' },
        { id: 'bottom' as const, title: 'You Top', sub: 'Pose below' },
      ];

  const framedControls = config.frameStyle === 'framed' ? (
    <SampleFramedFinishControls
      frameId={frameId} onSelectFrame={onSelectFrame} paperBackground={paperBackground}
      onChangePaperBackground={onChangePaperBackground} onUploadPaperImage={onUploadPaperImage} onClearPaperImage={onClearPaperImage}
      onOpenFrameGallery={onOpenFrameGallery}
      caption={caption} onChangeCaption={onChangeCaption} showDateStamp={showDateStamp} onToggleDateStamp={onToggleDateStamp}
    />
  ) : null;

  return (
    <aside
      aria-label="Pose Match controls"
      className="rounded-2xl border p-4 space-y-4 shadow-sm"
      style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)' }}
    >
      <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: 'var(--hb-border)' }}>
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4" style={{ color: 'var(--hb-accent)' }} />
          <h2 className="text-xs font-bold tracking-wide uppercase">Pose Match Setup</h2>
        </div>
        <span
          className="font-mono-tabular shrink-0 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px]"
          style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-muted)' }}
        >
          {samples.length} Poses
        </span>
      </div>

      <div
        role="tablist"
        aria-label="Pose Match setup tabs"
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
        <div className="space-y-4">
          <StudioModeSwitcher activeMode="pose-match" onSelectMode={onSelectStudioMode} />
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--hb-muted)' }}>
              Arrangement
            </p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'stack' as const, title: 'Stack', sub: 'Top · Bottom' },
                { id: 'side' as const, title: 'Side-by-Side', sub: 'Left · Right' },
              ].map((opt) => {
                const active = config.outputLayout === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChangeOutputLayout(opt.id)}
                    className="rounded-xl border px-3 py-2 text-left transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
                      borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                      color: active ? 'var(--hb-surface)' : 'var(--hb-ink)',
                    }}
                  >
                    <div className="text-xs font-bold">{opt.title}</div>
                    <div className="text-[11px] opacity-80">{opt.sub}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <PosePairExamples
            pairCount={config.pairCount}
            samplePosition={config.samplePosition}
            outputLayout={config.outputLayout}
            frameStyle={config.frameStyle}
            frame={frame}
            onChangePairCount={onChangePairCount}
          />

          {onChangePanelRatio && (
            <PoseRatioControls
              panelRatio={config.panelRatio ?? 'auto'} poseFit={config.poseFit ?? 'fill'}
              pairCount={config.pairCount} activePairIndex={activePairIndex}
              isActivePoseEdited={isActivePoseEdited} onChangePanelRatio={onChangePanelRatio}
              onChangePoseFit={onChangePoseFit} onEditActivePose={onEditActivePose} onResetActivePose={onResetActivePose}
            />
          )}

          <PoseCaptureControls
            pairCount={config.pairCount}
            captureMode={config.captureMode}
            timerSeconds={timerSeconds}
            onChangeCaptureMode={onChangeCaptureMode}
            onChangeTimer={onChangeTimer}
          />

          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--hb-muted)' }}>
              Order
            </p>
            <div className="grid grid-cols-2 gap-2">
              {orderOptions.map((opt) => {
                const active = config.samplePosition === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChangePosition(opt.id)}
                    className="rounded-xl border px-3 py-2 text-left transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
                      borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                      color: active ? 'var(--hb-surface)' : 'var(--hb-ink)',
                    }}
                  >
                    <div className="text-xs font-bold">{opt.title}</div>
                    <div className="text-[11px] opacity-80">{opt.sub}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--hb-muted)' }}>
              Frame Output
            </p>
            <div className="grid grid-cols-2 gap-2">
        {(
          [{ id: BORDERLESS_FRAME_STYLE, label: 'Borderless' }, { id: 'framed' as const, label: 'Framed Strip' }]
        ).map((opt) => {
          const active = config.frameStyle === opt.id;
          return (
            <button key={opt.id} type="button" aria-pressed={active} onClick={() => onChangeFrameStyle(opt.id)}
              className="h-10 shrink-0 whitespace-nowrap rounded-xl border px-2.5 text-xs font-semibold transition-colors"
              style={{
                backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
                borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                color: active ? 'var(--hb-surface)' : 'var(--hb-ink)',
              }}>{opt.label}</button>
          );
        })}
            </div>
            {framedControls}
          </div>
        </div>
      )}

      {activeTab === 'poses' && (
        <SampleGalleryPicker
          samples={samples} pairCount={config.pairCount} activePairIndex={activePairIndex}
          selectedSampleId={activePairSampleId} onSelectPairIndex={onSelectPairIndex}
          onSelectSample={onSelectSample} onApplyPosePack={onApplyPosePack} onShuffleAllPairs={onShuffleAllPairs}
          onUploadCustomSample={onUploadCustomSample} onUploadPoseFile={onUploadPoseFile} onEditActivePose={onEditActivePose}
          isActivePoseEdited={isActivePoseEdited} onResetActivePose={onResetActivePose} onRemoveCustomSample={onRemoveCustomSample}
        />
      )}

      {activeTab === 'style' && (
        <PoseStyleTabPanel
          frameStyle={config.frameStyle} framedControls={framedControls} paperActive={paperBackground.mode !== 'preset' || frameId !== 'white'}
          filterId={filterId} filterOnlyUser={config.filterOnlyUser} effects={effects} cutStyle={config.cutStyle ?? 'none'} cutStyleOnlyUser={Boolean(config.cutStyleOnlyUser)}
          onEnableFramedStrip={() => onChangeFrameStyle('framed')} onSelectFilter={onSelectFilter} onChangeFilterOnlyUser={onChangeFilterOnlyUser}
          onChangeEffects={onChangeEffects} onChangeCutStyle={onChangeCutStyle} onChangeCutStyleOnlyUser={onChangeCutStyleOnlyUser}
        />
      )}

      {activeTab === 'stickers' && (
        filledCount === 0 ? (
          <div
            className="rounded-xl border border-dashed p-4 text-center space-y-1.5"
            style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
          >
            <p className="text-xs font-semibold" style={{ color: 'var(--hb-ink)' }}>
              Take or upload your photo first
            </p>
            <p className="text-[11px]" style={{ color: 'var(--hb-muted)' }}>
              Finish capturing your Pose Match strip to add &amp; drag iOS stickers right on top of it.
            </p>
          </div>
        ) : (
          <StickerControls {...stickerEditor} />
        )
      )}
    </aside>
  );
}

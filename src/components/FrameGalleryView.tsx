import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ImagePlus } from 'lucide-react';
import {
  filterFrameGalleryTemplates, FRAME_GALLERY_CATEGORIES,
  FRAME_GALLERY_DECOR_FILTERS, FRAME_GALLERY_SIZES, type FrameDecorFilter,
} from '../config/frameGallery';
import {
  loadCustomPngFrames, readTransparentPngAsDataUrl, saveCustomPngFrames, type CustomPngFrame,
} from '../engine/customFrameStorage';
import type {
  FrameTemplateCategory, FrameTemplateSizeFilter, GalleryFrameSelection, LayoutId, StudioShootMode,
} from '../types/booth';
import { CustomFramesSection, TemplateFramesGrid } from './FrameGalleryCards';
import { FrameGalleryPreviewModal, type FramePreviewTarget } from './FrameGalleryPreviewModal';

interface FrameGalleryViewProps {
  activeStudioMode?: StudioShootMode;
  onSelectFrame: (selection: Omit<GalleryFrameSelection, 'nonce'>, targetMode: StudioShootMode) => void;
  onBack: () => void;
}

const TARGET_MODES: ReadonlyArray<{ id: StudioShootMode; label: string }> = [
  { id: 'pose-match', label: 'Pose Match' },
  { id: 'free-strip', label: 'Free Strip' },
  { id: 'split-lr', label: 'Split L | R' },
];

export default function FrameGalleryView({
  activeStudioMode = 'pose-match',
  onSelectFrame,
  onBack,
}: FrameGalleryViewProps) {
  const [targetMode, setTargetMode] = useState<StudioShootMode>(activeStudioMode);
  const [category, setCategory] = useState<FrameTemplateCategory>('all');
  const [sizeFilter, setSizeFilter] = useState<FrameTemplateSizeFilter>('all');
  const [decorFilter, setDecorFilter] = useState<FrameDecorFilter>('all');
  const [previewMode, setPreviewMode] = useState<'empty' | 'sample'>('empty');
  const [customFrames, setCustomFrames] = useState<CustomPngFrame[]>([]);
  const [modalTarget, setModalTarget] = useState<FramePreviewTarget | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let active = true;
    loadCustomPngFrames().then((list) => { if (active) setCustomFrames(list); }).catch(() => undefined);
    return () => { active = false; };
  }, []);

  const templates = useMemo(
    () => filterFrameGalleryTemplates(category, sizeFilter, decorFilter),
    [category, decorFilter, sizeFilter],
  );

  const handleUploadPng = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadError(null);
    try {
      const dataUrl = await readTransparentPngAsDataUrl(file);
      const next: CustomPngFrame = {
        id: `custom-${Date.now()}`,
        name: file.name.replace(/\.[^.]+$/, '') || 'Custom Frame',
        layoutId: '4cut',
        dataUrl,
        createdAt: Date.now(),
      };
      const updated = [next, ...customFrames].slice(0, 8);
      await saveCustomPngFrames(updated);
      setCustomFrames(updated);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Failed to load transparent PNG frame.');
    }
  };

  const handleChangeCustomLayout = async (id: string, layoutId: LayoutId) => {
    const updated = customFrames.map((f) => (f.id === id ? { ...f, layoutId } : f));
    setCustomFrames(updated);
    await saveCustomPngFrames(updated).catch(() => undefined);
  };

  const handleDeleteCustom = async (id: string) => {
    const updated = customFrames.filter((f) => f.id !== id);
    setCustomFrames(updated);
    await saveCustomPngFrames(updated).catch(() => undefined);
  };

  const applyTarget = (target: FramePreviewTarget) => {
    setModalTarget(null);
    if (target.kind === 'template') {
      const t = target.template;
      onSelectFrame({
        layoutId: t.layoutId,
        frameTemplateId: t.id,
        customFrameOverlayUrl: null,
        bgColor: t.bgColor,
        caption: t.defaultCaption,
        label: t.title,
      }, targetMode);
      return;
    }
      onSelectFrame({
        layoutId: target.layoutId, frameTemplateId: null,
        customFrameOverlayUrl: target.dataUrl, bgColor: '#FFFFFF',
        caption: 'BOOTHERA', label: target.title,
      }, targetMode);
  };

  return (
    <main className="mx-auto w-full max-w-[1160px] 2xl:max-w-[1240px] flex-1 px-4 py-5 sm:px-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 text-xs font-semibold transition-opacity hover:opacity-80"
            style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </button>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight" style={{ color: 'var(--hb-ink)' }}>Frame Gallery</h1>
            <p className="text-xs" style={{ color: 'var(--hb-muted)' }}>Pick an illustrated frame or upload a transparent PNG overlay</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Apply frame to mode"
            className="inline-flex rounded-xl border p-1"
            style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
          >
            {TARGET_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                aria-pressed={targetMode === m.id}
                onClick={() => setTargetMode(m.id)}
                className="h-8 shrink-0 whitespace-nowrap rounded-lg px-2.5 text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: targetMode === m.id ? 'var(--hb-accent)' : 'transparent',
                  color: targetMode === m.id ? 'var(--hb-accent-ink)' : 'var(--hb-muted)',
                }}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div
            role="group"
            aria-label="Gallery preview mode"
            className="inline-flex rounded-xl border p-1"
            style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
          >
            {([{ id: 'empty' as const, label: 'Empty Cutouts' }, { id: 'sample' as const, label: 'Sample Photos' }]).map((m) => (
              <button
                key={m.id}
                type="button"
                aria-pressed={previewMode === m.id}
                onClick={() => setPreviewMode(m.id)}
                className="h-8 shrink-0 whitespace-nowrap rounded-lg px-3 text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: previewMode === m.id ? 'var(--hb-ink)' : 'transparent',
                  color: previewMode === m.id ? 'var(--hb-surface)' : 'var(--hb-muted)',
                }}
              >
                {m.label}
              </button>
            ))}
          </div>

          <input ref={fileInputRef} type="file" accept="image/png,image/webp" onChange={handleUploadPng} className="hidden" />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 text-xs font-semibold transition-opacity hover:opacity-90"
            style={{ backgroundColor: 'var(--hb-accent)', color: 'var(--hb-accent-ink)' }}
          >
            <ImagePlus className="h-3.5 w-3.5" />
            Upload PNG Frame
          </button>
        </div>
      </div>

      {uploadError && (
        <p
          role="alert"
          className="mb-4 rounded-xl border px-3 py-2 text-xs font-medium"
          style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: '#E11D48', color: 'var(--hb-ink)' }}
        >
          {uploadError}
        </p>
      )}

      <div className="mb-5 space-y-2">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by category">
          {FRAME_GALLERY_CATEGORIES.map((c) => {
            const active = category === c.id;
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(c.id)}
                className="h-8 shrink-0 whitespace-nowrap rounded-full border px-3.5 text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: active ? 'var(--hb-accent)' : 'var(--hb-surface)',
                  borderColor: active ? 'var(--hb-accent)' : 'var(--hb-border)',
                  color: active ? 'var(--hb-accent-ink)' : 'var(--hb-ink)',
                }}
              >
                {c.label}
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by layout size">
          {FRAME_GALLERY_SIZES.map((sz) => {
            const active = sizeFilter === sz.id;
            return (
              <button
                key={sz.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSizeFilter(sz.id)}
                className="h-7 shrink-0 whitespace-nowrap rounded-full border px-3 text-[11px] font-semibold transition-colors"
                style={{
                  backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface-alt)',
                  borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                  color: active ? 'var(--hb-surface)' : 'var(--hb-muted)',
                }}
              >
                {sz.label}
              </button>
            );
          })}
          <span aria-hidden="true" className="mx-1 hidden h-4 w-px sm:inline-block" style={{ backgroundColor: 'var(--hb-border)' }} />
          {FRAME_GALLERY_DECOR_FILTERS.map((df) => {
            const active = decorFilter === df.id;
            return (
              <button
                key={df.id}
                type="button"
                aria-pressed={active}
                onClick={() => setDecorFilter(df.id)}
                className="h-7 shrink-0 whitespace-nowrap rounded-full border px-3 text-[11px] font-semibold transition-colors"
                style={{
                  backgroundColor: active ? 'var(--hb-ink)' : 'var(--hb-surface)',
                  borderColor: active ? 'var(--hb-ink)' : 'var(--hb-border)',
                  color: active ? 'var(--hb-surface)' : 'var(--hb-muted)',
                }}
              >
                {df.label}
              </button>
            );
          })}
        </div>
      </div>

      {category === 'all' && sizeFilter === 'all' && decorFilter === 'all' && (
        <CustomFramesSection
          frames={customFrames}
          previewMode={previewMode}
          onPreview={setModalTarget}
          onApply={applyTarget}
          onDelete={handleDeleteCustom}
          onChangeLayout={handleChangeCustomLayout}
        />
      )}

      <TemplateFramesGrid
        templates={templates}
        previewMode={previewMode}
        onPreview={setModalTarget}
        onApply={applyTarget}
      />

      <FrameGalleryPreviewModal
        target={modalTarget}
        previewMode={previewMode}
        onChangePreviewMode={setPreviewMode}
        onClose={() => setModalTarget(null)}
        onUseFrame={applyTarget}
      />
    </main>
  );
}

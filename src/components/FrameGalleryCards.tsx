import { useEffect, useRef } from 'react';
import { Check, Eye, Trash2 } from 'lucide-react';
import type { FrameGalleryTemplate } from '../config/frameGallery';
import { renderCustomPngFramePreview, type CustomPngFrame } from '../engine/customFrameStorage';
import { renderFrameTemplatePreview } from '../engine/frameGalleryArt';
import { computeStripGeometry } from '../engine/layoutMath';
import type { LayoutId } from '../types/booth';
import type { FramePreviewTarget } from './FrameGalleryPreviewModal';

const CUSTOM_LAYOUT_OPTIONS: ReadonlyArray<{ id: LayoutId; label: string }> = [
  { id: '4cut', label: '4-Cut' },
  { id: '2cut', label: '2-Cut' },
  { id: '3cut', label: '3-Cut' },
  { id: '6cut', label: '6-Cut' },
  { id: 'story', label: 'IG Story' },
];

function TemplateThumbCanvas({ template, mode }: { template: FrameGalleryTemplate; mode: 'empty' | 'sample' }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (!ref.current) return;
    renderFrameTemplatePreview(ref.current, template, mode, 0.44, (l, s, cs) => computeStripGeometry(l, s, 'full', cs));
  }, [mode, template]);
  return <canvas ref={ref} className="max-h-60 w-auto rounded-md shadow-sm transition-transform group-hover:scale-[1.02]" />;
}

function CustomThumbCanvas({ frame, mode }: { frame: CustomPngFrame; mode: 'empty' | 'sample' }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (!ref.current) return;
    let cancelled = false;
    renderCustomPngFramePreview(
      ref.current, frame.layoutId, frame.dataUrl, mode, 0.44,
      (l, s) => computeStripGeometry(l, s, 'full'), () => cancelled,
    );
    return () => { cancelled = true; };
  }, [frame.dataUrl, frame.layoutId, mode]);
  return <canvas ref={ref} className="max-h-60 w-auto rounded-md shadow-sm transition-transform group-hover:scale-[1.02]" />;
}

interface CustomGridProps {
  frames: ReadonlyArray<CustomPngFrame>;
  previewMode: 'empty' | 'sample';
  onPreview: (target: FramePreviewTarget) => void;
  onApply: (target: FramePreviewTarget) => void;
  onDelete: (id: string) => void;
  onChangeLayout: (id: string, layoutId: LayoutId) => void;
}

export function CustomFramesSection({
  frames, previewMode, onPreview, onApply, onDelete, onChangeLayout,
}: CustomGridProps) {
  if (frames.length === 0) return null;
  return (
    <section className="mb-6">
      <h2 className="mb-2.5 text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--hb-muted)' }}>
        Your Uploaded PNG Frames ({frames.length})
      </h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {frames.map((cf) => {
          const target: FramePreviewTarget = { kind: 'custom', id: cf.id, title: cf.name, layoutId: cf.layoutId, dataUrl: cf.dataUrl };
          return (
            <article
              key={cf.id}
              className="group flex flex-col rounded-2xl border p-3 transition-shadow hover:shadow-md"
              style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)' }}
            >
              <div
                role="button"
                tabIndex={0}
                onClick={() => onPreview(target)}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPreview(target); } }}
                className="relative mb-3 flex min-h-56 cursor-pointer items-center justify-center rounded-xl p-3"
                style={{ backgroundColor: 'var(--hb-surface-alt)' }}
              >
                <CustomThumbCanvas frame={cf} mode={previewMode} />
                <button
                  type="button"
                  aria-label={`Remove ${cf.name}`}
                  onClick={(e) => { e.stopPropagation(); onDelete(cf.id); }}
                  className="absolute top-2 right-2 inline-flex h-7 w-7 items-center justify-center rounded-full border shadow-xs"
                  style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <h3 className="truncate text-xs font-bold" style={{ color: 'var(--hb-ink)' }}>{cf.name}</h3>
                <select
                  aria-label={`Layout for ${cf.name}`}
                  value={cf.layoutId}
                  onChange={(e) => onChangeLayout(cf.id, e.target.value as LayoutId)}
                  className="h-7 rounded-lg border px-1.5 text-[11px] font-semibold"
                  style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
                >
                  {CUSTOM_LAYOUT_OPTIONS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
                </select>
              </div>
              <button
                type="button"
                onClick={() => onApply(target)}
                className="mt-auto inline-flex h-9 w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-xl text-xs font-semibold transition-opacity hover:opacity-90"
                style={{ backgroundColor: 'var(--hb-accent)', color: 'var(--hb-accent-ink)' }}
              >
                <Check className="h-3.5 w-3.5" />
                Use This Frame
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}

interface TemplateGridProps {
  templates: ReadonlyArray<FrameGalleryTemplate>;
  previewMode: 'empty' | 'sample';
  onPreview: (target: FramePreviewTarget) => void;
  onApply: (target: FramePreviewTarget) => void;
}

export function TemplateFramesGrid({ templates, previewMode, onPreview, onApply }: TemplateGridProps) {
  if (templates.length === 0) {
    return (
      <div
        className="rounded-2xl border p-8 text-center text-xs"
        style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-muted)' }}
      >
        No frames match that filter combination yet. Try switching Category or Size back to All.
      </div>
    );
  }
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {templates.map((tpl) => {
        const target: FramePreviewTarget = { kind: 'template', template: tpl };
        return (
          <article
            key={tpl.id}
            className="group flex flex-col rounded-2xl border p-3 transition-shadow hover:shadow-md"
            style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)' }}
          >
            <div
              role="button"
              tabIndex={0}
              onClick={() => onPreview(target)}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPreview(target); } }}
              className="relative mb-3 flex min-h-60 cursor-pointer items-center justify-center rounded-xl p-3"
              style={{ backgroundColor: 'var(--hb-surface-alt)' }}
            >
              <TemplateThumbCanvas template={tpl} mode={previewMode} />
              <span
                className="font-mono-tabular absolute top-2 left-2 rounded-full border px-2 py-0.5 text-[10px] font-semibold"
                style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
              >
                {tpl.sizeBadge}
              </span>
              <span
                className="font-mono-tabular absolute top-2 right-2 rounded-full border px-2 py-0.5 text-[10px] font-semibold"
                style={{
                  backgroundColor: tpl.decorStyle === 'photo-hug' ? 'var(--hb-accent)' : 'var(--hb-surface)',
                  borderColor: tpl.decorStyle === 'photo-hug' ? 'var(--hb-accent)' : 'var(--hb-border)',
                  color: tpl.decorStyle === 'photo-hug' ? 'var(--hb-accent-ink)' : 'var(--hb-muted)',
                }}
              >
                {tpl.decorStyle === 'photo-hug' ? 'Photo Hug' : 'Clean Edge'}
              </span>
              <span
                aria-hidden="true"
                className="absolute right-2 bottom-2 inline-flex h-7 w-7 items-center justify-center rounded-full border opacity-85 transition-opacity group-hover:opacity-100"
                style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)', color: 'var(--hb-ink)' }}
              >
                <Eye className="h-3.5 w-3.5" />
              </span>
            </div>
            <div className="mb-3 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h3 className="truncate text-sm font-bold" style={{ color: 'var(--hb-ink)' }}>{tpl.title}</h3>
                <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wide" style={{ color: 'var(--hb-muted)' }}>
                  {tpl.category}
                </span>
              </div>
              <p className="mt-0.5 line-clamp-2 text-[11px]" style={{ color: 'var(--hb-muted)' }}>{tpl.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => onApply(target)}
              className="mt-auto inline-flex h-9 w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-xl text-xs font-semibold transition-opacity hover:opacity-90"
              style={{ backgroundColor: 'var(--hb-ink)', color: 'var(--hb-surface)' }}
            >
              <Check className="h-3.5 w-3.5" />
              Use This Frame
            </button>
          </article>
        );
      })}
    </div>
  );
}

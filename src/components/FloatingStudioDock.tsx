import { useEffect, useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { StudioControls, type StudioControlsProps, type StudioTab } from './StudioControls';

type FloatingStudioDockProps = Omit<StudioControlsProps, 'activeTab'>;

const DOCK_TABS: ReadonlyArray<{ id: StudioTab; label: string }> = [
  { id: 'layout', label: 'Layout' },
  { id: 'frame', label: 'Frame' },
  { id: 'effects', label: 'Effects' },
  { id: 'stickers', label: 'Stickers' },
  { id: 'stamp', label: 'Stamp' },
  { id: 'cuts', label: 'Cuts' },
];

export function FloatingStudioDock(props: FloatingStudioDockProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<StudioTab>('layout');

  useEffect(() => {
    if (!drawerOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [drawerOpen]);

  const hasCustomActive =
    props.effects.moodLight.enabled ||
    props.effects.printWindow.enabled ||
    props.stickers.length > 0 ||
    props.frameConfig.paperBackground.mode !== 'preset';

  return (
    <>
      {drawerOpen && (
        <aside
          role="dialog"
          aria-label="Studio options"
          className="hb-drawer-in fixed right-4 bottom-20 z-40 flex max-h-[min(74dvh,590px)] w-[min(calc(100vw-2rem),400px)] flex-col overflow-hidden rounded-2xl border shadow-2xl"
          style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)' }}
        >
          <div
            className="flex items-center justify-between border-b px-4 py-2.5"
            style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)' }}
          >
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4" style={{ color: 'var(--hb-accent)' }} />
              <h2 className="text-xs font-bold tracking-wide uppercase" style={{ color: 'var(--hb-ink)' }}>
                Studio Options
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close options drawer"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors"
              style={{
                backgroundColor: 'var(--hb-surface-alt)',
                borderColor: 'var(--hb-border)',
                color: 'var(--hb-ink)',
              }}
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div
            className="flex gap-1 overflow-x-auto border-b px-3 py-2"
            role="tablist"
            aria-label="Studio option sections"
            style={{ backgroundColor: 'var(--hb-surface-alt)', borderColor: 'var(--hb-border)' }}
          >
            {DOCK_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className="h-8 shrink-0 whitespace-nowrap rounded-lg px-2.5 text-xs font-semibold transition-colors"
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

          <div className="flex-1 overflow-y-auto p-3.5">
            <StudioControls {...props} activeTab={activeTab} />
          </div>
        </aside>
      )}

      <div className="fixed bottom-4 left-1/2 z-40 -translate-x-1/2">
        <button
          type="button"
          aria-expanded={drawerOpen}
          aria-haspopup="dialog"
          onClick={() => setDrawerOpen((prev) => !prev)}
          className="relative inline-flex h-11 items-center gap-2 rounded-full border px-5 text-xs font-bold shadow-lg transition-colors"
          style={{
            backgroundColor: drawerOpen ? 'var(--hb-accent)' : 'var(--hb-surface)',
            borderColor: drawerOpen ? 'var(--hb-accent)' : 'var(--hb-border)',
            color: drawerOpen ? 'var(--hb-accent-ink)' : 'var(--hb-ink)',
          }}
        >
          {drawerOpen ? <X className="h-4 w-4" /> : <SlidersHorizontal className="h-4 w-4" />}
          <span>{drawerOpen ? 'Close' : 'Options'}</span>
          {!drawerOpen && hasCustomActive && (
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: 'var(--hb-accent)' }}
            />
          )}
        </button>
      </div>
    </>
  );
}

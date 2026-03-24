import { useEffect, useState } from 'react';
import { Grid2x2, Images, Palette, SmilePlus, Sparkles, Type, X } from 'lucide-react';
import { StudioControls, type StudioControlsProps, type StudioTab } from './StudioControls';

type FloatingStudioDockProps = Omit<StudioControlsProps, 'activeTab'>;

const DOCK_ITEMS: ReadonlyArray<{ id: StudioTab; label: string; icon: typeof Grid2x2 }> = [
  { id: 'layout', label: 'Layout', icon: Grid2x2 },
  { id: 'effects', label: 'Effects', icon: Sparkles },
  { id: 'frame', label: 'Frame', icon: Palette },
  { id: 'stickers', label: 'Stickers', icon: SmilePlus },
  { id: 'stamp', label: 'Stamp', icon: Type },
  { id: 'cuts', label: 'Cuts', icon: Images },
];

export function FloatingStudioDock(props: FloatingStudioDockProps) {
  const [activeTab, setActiveTab] = useState<StudioTab | null>(null);

  useEffect(() => {
    if (!activeTab) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveTab(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab]);

  const activeMeta = DOCK_ITEMS.find((item) => item.id === activeTab) ?? null;

  const hasBadge = (tab: StudioTab): boolean => {
    if (tab === 'effects') {
      return props.effects.moodLight.enabled || props.effects.printWindow.enabled;
    }
    if (tab === 'stickers') {
      return props.stickers.length > 0;
    }
    if (tab === 'cuts') {
      return props.shots.some(Boolean);
    }
    return false;
  };

  return (
    <>
      {activeTab && activeMeta && (
        <aside
          role="dialog"
          aria-label={`${activeMeta.label} settings`}
          className="hb-drawer-in fixed right-4 bottom-20 z-40 max-h-[min(70dvh,560px)] w-[min(calc(100vw-2rem),390px)] overflow-y-auto rounded-2xl border shadow-2xl"
          style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)' }}
        >
          <div
            className="sticky top-0 z-10 flex items-center justify-between border-b px-4 py-2.5"
            style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)' }}
          >
            <div className="flex items-center gap-2">
              <activeMeta.icon className="h-4 w-4" style={{ color: 'var(--hb-accent)' }} />
              <h2 className="text-xs font-bold tracking-wide uppercase" style={{ color: 'var(--hb-ink)' }}>
                {activeMeta.label} Settings
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab(null)}
              aria-label="Close settings panel"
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

          <div className="p-3.5">
            <StudioControls {...props} activeTab={activeTab} />
          </div>
        </aside>
      )}

      <nav
        aria-label="Studio floating toolbar"
        className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1 rounded-full border px-2 py-1.5 shadow-lg"
        style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)' }}
      >
        {DOCK_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          const badged = hasBadge(item.id);
          return (
            <button
              key={item.id}
              type="button"
              title={item.label}
              aria-label={item.label}
              aria-expanded={active}
              onClick={() => setActiveTab((prev) => (prev === item.id ? null : item.id))}
              className="relative inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors"
              style={{
                backgroundColor: active ? 'var(--hb-accent)' : 'transparent',
                color: active ? 'var(--hb-accent-ink)' : 'var(--hb-ink)',
              }}
            >
              <Icon className="h-4 w-4" />
              {badged && !active && (
                <span
                  aria-hidden="true"
                  className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: 'var(--hb-accent)' }}
                />
              )}
            </button>
          );
        })}
      </nav>
    </>
  );
}

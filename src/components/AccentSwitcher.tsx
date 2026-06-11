import { useEffect, useRef, useState } from 'react';
import { Check, Palette } from 'lucide-react';
import { STUDIO_PALETTES } from '../hooks/useTheme';
import type { StudioPaletteId, ThemeMode } from '../types/booth';

interface AccentSwitcherProps {
  palette: StudioPaletteId;
  theme: ThemeMode;
  onSelectPalette: (id: StudioPaletteId) => void;
}

export function AccentSwitcher({ palette, theme, onSelectPalette }: AccentSwitcherProps) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('pointerdown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('pointerdown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const activeSpec = STUDIO_PALETTES.find((p) => p.id === palette) ?? STUDIO_PALETTES[0]!;
  const activeSwatch = theme === 'dark' ? activeSpec.darkSwatch : activeSpec.lightSwatch;

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Choose studio color palette"
        aria-expanded={open}
        aria-haspopup="menu"
        title={`Color: ${activeSpec.label}`}
        className="relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors"
        style={{
          backgroundColor: 'var(--hb-surface)',
          borderColor: open ? 'var(--hb-accent)' : 'var(--hb-border)',
          color: 'var(--hb-ink)',
        }}
      >
        <Palette className="h-4 w-4" />
        <span
          aria-hidden="true"
          className="absolute right-1.5 bottom-1.5 h-2.5 w-2.5 rounded-full border border-white/80"
          style={{ backgroundColor: activeSwatch }}
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Studio color palettes"
          className="hb-drawer-in absolute right-0 top-12 z-50 w-48 space-y-1 rounded-xl border p-1.5 shadow-xl"
          style={{ backgroundColor: 'var(--hb-surface)', borderColor: 'var(--hb-border)' }}
        >
          {STUDIO_PALETTES.map((spec) => {
            const active = spec.id === palette;
            const swatch = theme === 'dark' ? spec.darkSwatch : spec.lightSwatch;
            return (
              <button
                key={spec.id}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={() => {
                  onSelectPalette(spec.id);
                  setOpen(false);
                }}
                className="flex h-9 w-full items-center justify-between gap-2 whitespace-nowrap rounded-lg px-2.5 text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: active ? 'var(--hb-surface-alt)' : 'transparent',
                  color: 'var(--hb-ink)',
                }}
              >
                <span className="inline-flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15"
                    style={{ backgroundColor: swatch }}
                  />
                  <span>{spec.label}</span>
                </span>
                {active && <Check className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--hb-accent)' }} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

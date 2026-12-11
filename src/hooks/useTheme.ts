import { useEffect, useState } from 'react';
import type { StudioPaletteId, ThemeMode } from '../types/booth';

export interface StudioPaletteSpec {
  id: StudioPaletteId;
  label: string;
  lightSwatch: string;
  darkSwatch: string;
}

export const STUDIO_PALETTES: readonly StudioPaletteSpec[] = [
  { id: 'forest', label: 'Forest Green', lightSwatch: '#1F4E3D', darkSwatch: '#52B788' },
  { id: 'cobalt', label: 'Vintage Cobalt', lightSwatch: '#24478F', darkSwatch: '#6B9EFF' },
  { id: 'orange', label: 'Signal Orange', lightSwatch: '#B9410C', darkSwatch: '#F4845F' },
  { id: 'espresso', label: 'Espresso Ink', lightSwatch: '#1E1B18', darkSwatch: '#EAE5DC' },
];

const THEME_STORAGE_KEY = 'boothera:theme';
const PALETTE_STORAGE_KEY = 'boothera:palette';
const LEGACY_THEME_STORAGE_KEY = 'half-booth:theme';
const LEGACY_PALETTE_STORAGE_KEY = 'half-booth:palette';

function safeStorageGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function resolveInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') {
    return 'light';
  }
  const stored = safeStorageGet(THEME_STORAGE_KEY) ?? safeStorageGet(LEGACY_THEME_STORAGE_KEY);
  return stored === 'light' || stored === 'dark' ? stored : 'light';
}

function resolveInitialPalette(): StudioPaletteId {
  if (typeof window === 'undefined') {
    return 'forest';
  }
  const stored = safeStorageGet(PALETTE_STORAGE_KEY) ?? safeStorageGet(LEGACY_PALETTE_STORAGE_KEY);
  return STUDIO_PALETTES.some((p) => p.id === stored) ? (stored as StudioPaletteId) : 'forest';
}

export function useTheme() {
  const [theme, setTheme] = useState<ThemeMode>(resolveInitialTheme);
  const [palette, setPalette] = useState<StudioPaletteId>(resolveInitialPalette);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage quota or private-mode errors.
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.palette = palette;
    try {
      window.localStorage.setItem(PALETTE_STORAGE_KEY, palette);
    } catch {
      // Ignore storage quota or private-mode errors.
    }
  }, [palette]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  return { theme, toggleTheme, palette, setPalette };
}

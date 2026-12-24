import type { ThemeMode } from '../types/portfolio';

export type ThemeTransitionMode = 'symbiote' | 'classic';

/**
 * Active theme transition engine.
 * Set back to 'classic' anytime to revert to the saved circular View Transition + mobile fade veil.
 */
export const ACTIVE_THEME_TRANSITION: ThemeTransitionMode = 'classic';

export const STORAGE_THEME_KEY = 'flagship_portfolio_theme_v1';

export function loadInitialTheme(): ThemeMode {
  try {
    const stored = window.localStorage.getItem(STORAGE_THEME_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    // default dark matte black
  }
  return 'dark';
}

export function syncBrowserChromeTheme(mode: ThemeMode) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.style.colorScheme = mode;
  root.dataset.theme = mode;
  let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'theme-color';
    document.head.appendChild(meta);
  }
  meta.content = mode === 'dark' ? '#08090c' : '#fafbfc';
}

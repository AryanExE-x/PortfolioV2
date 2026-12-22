import type { ThemeMode } from '../../types/portfolio';
import { SakuraHeaderCanvas } from './SakuraHeaderCanvas';
import { MeadowFooterCanvas } from './MeadowFooterCanvas';

interface DitherBannerProps {
  theme: ThemeMode;
  position: 'top' | 'bottom';
}

/**
 * Monochrome editorial nature banners:
 * - top: Japanese sumi-e cherry blossom branch with live wind sway, moon, and drifting petals
 * - bottom: Grass meadow with swaying wildflowers and petals drifting away with wind
 * Both fade seamlessly into the main body canvas with minimal scroll overhead.
 */
export function DitherBanner({ theme, position }: DitherBannerProps) {
  if (position === 'top') {
    return <SakuraHeaderCanvas theme={theme} />;
  }
  return <MeadowFooterCanvas theme={theme} />;
}

import type { ThemeMode } from '../../types/portfolio';
import { SakuraHeaderCanvas } from './SakuraHeaderCanvas';
import { MeadowFooterCanvas } from './MeadowFooterCanvas';

interface DitherBannerProps {
  theme: ThemeMode;
  position: 'top' | 'bottom';
}

/**
 * Monochrome animated nature banners:
 * - top: Black Japanese sumi-e cherry blossom tree with falling tumbling petals
 * - bottom: Grass meadow with swaying wildflowers and petals drifting away with wind
 * Both fade seamlessly into the main body canvas and pause automatically off-screen.
 */
export function DitherBanner({ theme, position }: DitherBannerProps) {
  if (position === 'top') {
    return <SakuraHeaderCanvas theme={theme} />;
  }
  return <MeadowFooterCanvas theme={theme} />;
}

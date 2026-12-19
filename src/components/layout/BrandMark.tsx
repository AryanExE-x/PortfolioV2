interface BrandMarkProps {
  className?: string;
  inverted?: boolean;
}

/**
 * Dual-theme curved "A" brand mark using true transparent PNG assets.
 * Switches automatically with CSS theme classes (instant inside circular View Transitions).
 */
export function BrandMark({ className = 'w-9 h-9', inverted = false }: BrandMarkProps) {
  const lightThemeAsset = '/assets/brand-mark-black.png';
  const darkThemeAsset = '/assets/brand-mark-white.png';

  const lightVisibility = inverted ? 'hidden dark:block' : 'block dark:hidden';
  const darkVisibility = inverted ? 'block dark:hidden' : 'hidden dark:block';

  return (
    <span className={`relative inline-flex items-center justify-center shrink-0 ${className}`} aria-hidden="true">
      <img
        src={lightThemeAsset}
        alt="A logo"
        className={`w-full h-full object-contain select-none pointer-events-none ${lightVisibility}`}
      />
      <img
        src={darkThemeAsset}
        alt="A logo"
        className={`w-full h-full object-contain select-none pointer-events-none ${darkVisibility}`}
      />
    </span>
  );
}

interface BrandMarkProps {
  className?: string;
  inverted?: boolean;
}

/**
 * Dual-theme curved "A" brand mark using the user-supplied light and dark assets.
 * Switches automatically with CSS theme classes (instant inside circular View Transitions)
 * and blends background edges out seamlessly.
 */
export function BrandMark({ className = 'w-9 h-9', inverted = false }: BrandMarkProps) {
  const lightAsset = '/assets/aistudio/image_f5e8a961.png';
  const darkAsset = '/assets/aistudio/image_199be385.png';

  const lightVisibility = inverted ? 'hidden dark:block' : 'block dark:hidden';
  const darkVisibility = inverted ? 'block dark:hidden' : 'hidden dark:block';

  return (
    <span className={`relative inline-flex items-center justify-center shrink-0 ${className}`} aria-hidden="true">
      <img
        src={lightAsset}
        alt="A logo"
        referrerPolicy="no-referrer"
        className={`w-full h-full object-contain select-none pointer-events-none mix-blend-multiply brightness-[1.08] contrast-[1.3] ${lightVisibility}`}
      />
      <img
        src={darkAsset}
        alt="A logo"
        referrerPolicy="no-referrer"
        className={`w-full h-full object-contain select-none pointer-events-none mix-blend-screen brightness-[0.94] contrast-[1.3] ${darkVisibility}`}
      />
    </span>
  );
}

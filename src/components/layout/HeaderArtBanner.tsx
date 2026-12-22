import type { ThemeMode } from '../../types/portfolio';
import sakuraDark from '../../assets/images/sakura_branch_dark_1797953652222.jpg';
import sakuraLight from '../../assets/images/sakura_branch_light_1797953653352.jpg';

interface HeaderArtBannerProps {
  theme: ThemeMode;
}

interface FloatingPetalSpec {
  left: string;
  top: string;
  size: number;
  duration: string;
  delay: string;
  driftX: string;
  driftY: string;
  spin: string;
  opacity: number;
  filled: boolean;
}

// Sparse, delicate GPU-composited petals drifting gently from the blossom canopy (zero JS rAF cost)
const FLOATING_PETALS: FloatingPetalSpec[] = [
  { left: '84%', top: '26%', size: 11, duration: '9.5s', delay: '0s', driftX: '-120px', driftY: '165px', spin: '240deg', opacity: 0.78, filled: true },
  { left: '72%', top: '34%', size: 9, duration: '11.2s', delay: '-3.1s', driftX: '-150px', driftY: '155px', spin: '-210deg', opacity: 0.65, filled: false },
  { left: '63%', top: '24%', size: 10, duration: '10.4s', delay: '-6.4s', driftX: '-135px', driftY: '180px', spin: '310deg', opacity: 0.72, filled: true },
  { left: '54%', top: '38%', size: 8, duration: '12.6s', delay: '-1.8s', driftX: '-115px', driftY: '145px', spin: '-280deg', opacity: 0.58, filled: true },
  { left: '44%', top: '32%', size: 9.5, duration: '11.8s', delay: '-8.2s', driftX: '-140px', driftY: '160px', spin: '195deg', opacity: 0.62, filled: false },
  { left: '79%', top: '42%', size: 8.5, duration: '10.8s', delay: '-4.9s', driftX: '-160px', driftY: '135px', spin: '260deg', opacity: 0.68, filled: true },
  { left: '34%', top: '40%', size: 8, duration: '13.4s', delay: '-5.7s', driftX: '-95px', driftY: '140px', spin: '-220deg', opacity: 0.52, filled: true },
  { left: '68%', top: '18%', size: 7.5, duration: '12.0s', delay: '-9.3s', driftX: '-175px', driftY: '190px', spin: '290deg', opacity: 0.56, filled: false },
  { left: '90%', top: '36%', size: 9, duration: '11.0s', delay: '-2.4s', driftX: '-130px', driftY: '150px', spin: '-190deg', opacity: 0.64, filled: true },
];

/**
 * Fine-art monochrome Japanese sumi-e cherry blossom header banner.
 * Pairs theme-native silver-ink (dark) and suibokuga black-ink (light) artwork
 * blended seamlessly onto the canvas with lightweight CSS GPU-composited drifting petals.
 */
export function HeaderArtBanner({ theme }: HeaderArtBannerProps) {
  const isDark = theme === 'dark';

  return (
    <div
      className="no-print relative w-full h-[212px] sm:h-[282px] overflow-hidden select-none pointer-events-none"
      aria-hidden="true"
    >
      {/* Subtle monochrome atmospheric wash behind the sweeping blossom canopy */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{
          background: isDark
            ? 'radial-gradient(ellipse 68% 72% at 68% 36%, rgba(255,255,255,0.055), transparent 72%)'
            : 'radial-gradient(ellipse 68% 72% at 68% 36%, rgba(15,23,42,0.03), transparent 72%)',
        }}
      />

      {/* Dark theme: silver/ivory ink sakura on pure obsidian, lifted via screen blend */}
      <img
        src={sakuraDark}
        alt=""
        decoding="async"
        fetchPriority="high"
        draggable={false}
        className={`absolute inset-0 w-full h-full object-cover object-[72%_44%] sm:object-[50%_42%] mix-blend-screen transition-opacity duration-500 ease-out sakura-breeze ${
          isDark ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          filter: 'contrast(1.06) brightness(1.02)',
          maskImage:
            'linear-gradient(to bottom, rgba(0,0,0,0.92) 0%, rgba(0,0,0,1) 62%, rgba(0,0,0,0) 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, rgba(0,0,0,0.92) 0%, rgba(0,0,0,1) 62%, rgba(0,0,0,0) 100%)',
        }}
      />

      {/* Light theme: suibokuga black ink sakura on alabaster paper, painted via multiply blend */}
      <img
        src={sakuraLight}
        alt=""
        decoding="async"
        fetchPriority="high"
        draggable={false}
        className={`absolute inset-0 w-full h-full object-cover object-[72%_38%] sm:object-[50%_38%] mix-blend-multiply transition-opacity duration-500 ease-out sakura-breeze ${
          isDark ? 'opacity-0' : 'opacity-100'
        }`}
        style={{
          filter: 'contrast(1.08) brightness(1.01)',
          maskImage:
            'linear-gradient(to bottom, rgba(0,0,0,0.92) 0%, rgba(0,0,0,1) 66%, rgba(0,0,0,0) 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, rgba(0,0,0,0.92) 0%, rgba(0,0,0,1) 66%, rgba(0,0,0,0) 100%)',
        }}
      />

      {/* Delicate notched sakura petals drifting smoothly on the GPU compositor */}
      <div className="absolute inset-0 overflow-hidden">
        {FLOATING_PETALS.map((p, idx) => (
          <svg
            key={idx}
            viewBox="-10 -10 20 20"
            width={p.size}
            height={p.size}
            className="sakura-petal-fall absolute"
            style={
              {
                left: p.left,
                top: p.top,
                animationDuration: p.duration,
                animationDelay: p.delay,
                '--petal-x': p.driftX,
                '--petal-y': p.driftY,
                '--petal-spin': p.spin,
                '--petal-opacity': p.opacity,
                color: isDark ? '#f4f5f7' : '#18181b',
              } as React.CSSProperties
            }
          >
            <path
              d="M0 6.2 C-6.6 1.8 -5.4 -5.8 -1.4 -4.5 Q0 -2.4 1.4 -4.5 C5.4 -5.8 6.6 1.8 0 6.2 Z"
              fill={p.filled ? 'currentColor' : 'none'}
              fillOpacity={p.filled ? (isDark ? 0.88 : 0.72) : 0}
              stroke="currentColor"
              strokeWidth={p.filled ? 0.7 : 1.15}
              strokeOpacity={isDark ? 0.75 : 0.68}
            />
          </svg>
        ))}
      </div>

      {/* Seamless edge fade melting bottom and sides straight into the column canvas */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to bottom, transparent 58%, color-mix(in srgb, var(--bg-canvas) 54%, transparent) 84%, var(--bg-canvas) 100%)',
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to right, var(--bg-canvas) 0%, transparent 6%, transparent 98%, color-mix(in srgb, var(--bg-canvas) 40%, transparent) 100%)',
        }}
      />
    </div>
  );
}

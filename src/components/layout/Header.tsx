import { useEffect, useRef, useState } from 'react';
import { Menu, Moon, Search, Sun, X } from 'lucide-react';
import type { ThemeMode } from '../../types/portfolio';
import { BrandMark } from './BrandMark';
import { AmbientSoundToggle } from './AmbientSoundToggle';

interface HeaderProps {
  wordmark: string;
  theme: ThemeMode;
  ambientAudioUrl?: string;
  ambientYoutubeId?: string;
  showScrollProgress?: boolean;
  onToggleTheme: (origin?: { x: number; y: number }) => void;
  onOpenSearch: () => void;
  onNotify?: (message: string) => void;
}

const NAV_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Projects', href: '#projects' },
  { label: 'Skills', href: '#skills' },
  { label: 'Experience', href: '#experience' },
  { label: 'Education', href: '#education' },
];

export function Header({
  wordmark,
  theme,
  ambientAudioUrl,
  ambientYoutubeId,
  showScrollProgress = true,
  onToggleTheme,
  onOpenSearch,
  onNotify,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const progressRunnerRef = useRef<HTMLDivElement | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!showScrollProgress) {
      setActiveSection('');
      return;
    }

    let rafId = 0;

    const updateScrollState = () => {
      rafId = 0;
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.max(0, Math.min(1, scrollY / docHeight)) : 0;

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
        progressBarRef.current.style.opacity = progress > 0.002 ? '1' : '0';
      }

      if (progressRunnerRef.current) {
        const headerWidth = headerRef.current?.clientWidth ?? window.innerWidth;
        const halfSprite = 14;
        const clampedX = Math.max(halfSprite, Math.min(headerWidth - halfSprite, progress * headerWidth));
        progressRunnerRef.current.style.transform = `translate3d(${clampedX.toFixed(1)}px, 0, 0) translateX(-50%)`;
        progressRunnerRef.current.style.opacity = progress > 0.006 ? '1' : '0';
      }

      // Active section indicator using a consistent viewport anchor line
      if (scrollY < 100) {
        setActiveSection('');
        return;
      }

      const anchor = scrollY + window.innerHeight * 0.34;
      const nearBottom = docHeight > 0 && scrollY >= docHeight - 80;
      let current = '';

      if (nearBottom) {
        current = NAV_LINKS[NAV_LINKS.length - 1].href.slice(1);
      } else {
        for (const link of NAV_LINKS) {
          const id = link.href.slice(1);
          const el = document.getElementById(id);
          if (!el) continue;
          const top = el.getBoundingClientRect().top + scrollY;
          if (top <= anchor) {
            current = id;
          }
        }
      }

      setActiveSection((prev) => (prev === current ? prev : current));
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScrollState);
      }
    };

    updateScrollState();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [showScrollProgress]);

  return (
    <header
      ref={headerRef}
      className="no-print sticky top-0 z-50 w-full backdrop-blur-md border-b header-wave-backdrop"
      style={{
        borderColor: 'var(--border-hairline)',
        transform: 'translateZ(0)',
        willChange: 'transform',
      }}
    >
      <div className="mx-auto max-w-[920px] h-16 px-5 sm:px-8 flex items-center justify-between gap-3 sm:gap-6">
        {/* Zone 1: Dual-theme curved A brand mark & single-line wordmark */}
        <a
          href="#top"
          className="inline-flex items-center gap-2 text-[15px] font-display font-semibold tracking-tight whitespace-nowrap shrink-0 transition-opacity hover:opacity-80"
          style={{ color: 'var(--text-primary)' }}
          aria-label={`${wordmark} home`}
        >
          <BrandMark className="w-9 h-9 sm:w-10 sm:h-10" />
          <span>{wordmark}</span>
        </a>

        {/* Zone 2: Clean single-line text navigation links with active section indicator */}
        <nav aria-label="Main" className="hidden md:flex items-center gap-5 lg:gap-6">
          {NAV_LINKS.map((link) => {
            const isActive = showScrollProgress && activeSection === link.href.slice(1);
            return (
              <a
                key={link.href}
                href={link.href}
                aria-current={isActive ? 'location' : undefined}
                className="relative py-1 text-[13.5px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[var(--text-primary)]"
                style={{ color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)' }}
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-[2px] h-[1.5px] rounded-full transition-[transform,opacity] duration-200 origin-left ${
                    isActive ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'
                  }`}
                  style={{ backgroundColor: 'var(--text-primary)' }}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Search trigger, Ambient sound spectrum toggle & Theme switch */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex items-center gap-2 h-9 px-2.5 sm:px-3 rounded-lg border text-[13px] transition-[border-color] duration-150 cursor-pointer whitespace-nowrap shrink-0 hover:border-[var(--border-strong)]"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-secondary)',
            }}
            aria-label="Search"
          >
            <Search className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Search</span>
            <kbd
              className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-mono-tabular border"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-muted)',
              }}
            >
              Ctrl K
            </kbd>
          </button>

          <AmbientSoundToggle
            audioUrl={ambientAudioUrl}
            youtubeId={ambientYoutubeId}
            volume={6}
            onNotify={onNotify}
          />

          <button
            type="button"
            data-theme-toggle="true"
            onClick={(e) => {
              if (e.clientX !== 0 || e.clientY !== 0) {
                onToggleTheme({ x: e.clientX, y: e.clientY });
              } else {
                const rect = e.currentTarget.getBoundingClientRect();
                onToggleTheme({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
              }
            }}
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border transition-[border-color] duration-150 cursor-pointer shrink-0 hover:border-[var(--border-strong)]"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-primary)',
            }}
            aria-label={theme === 'dark' ? 'Light theme' : 'Dark theme'}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to matte black theme'}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border cursor-pointer shrink-0"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-primary)',
            }}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t px-5 py-4 flex flex-col gap-1"
          style={{
            backgroundColor: 'var(--bg-canvas)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          {NAV_LINKS.map((link) => {
            const isActive = showScrollProgress && activeSection === link.href.slice(1);
            return (
              <a
                key={link.href}
                href={link.href}
                aria-current={isActive ? 'location' : undefined}
                onClick={() => setMobileMenuOpen(false)}
                className="py-2.5 text-[15px] font-medium border-b last:border-b-0 flex items-center justify-between"
                style={{
                  color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                <span>{link.label}</span>
                {isActive && (
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: 'var(--text-primary)' }}
                    aria-hidden="true"
                  />
                )}
              </a>
            );
          })}
        </nav>
      )}

      {/* Ultra-thin glowing scroll progress hairline with theme-matched runner sprite */}
      {showScrollProgress && (
        <div
          className="pointer-events-none absolute inset-x-0 -bottom-[1px] h-[2px] overflow-visible"
          aria-hidden="true"
        >
          <div
            ref={progressBarRef}
            className="scroll-progress-fill h-full w-full origin-left opacity-0 transition-opacity duration-200 will-change-transform"
            style={{ transform: 'scaleX(0)' }}
          />
          <div
            ref={progressRunnerRef}
            className="absolute left-0 bottom-0 opacity-0 transition-opacity duration-200 will-change-transform select-none"
            style={{ transform: 'translate3d(12px, 0, 0) translateX(-50%)' }}
          >
            <img
              src="/assets/scroll-runner-black.png"
              alt=""
              width={15}
              height={22}
              draggable={false}
              className="block dark:hidden h-[22px] w-auto object-contain drop-shadow-[0_1px_2px_rgba(0,0,0,0.28)]"
            />
            <img
              src="/assets/scroll-runner-white.png"
              alt=""
              width={15}
              height={22}
              draggable={false}
              className="hidden dark:block h-[22px] w-auto object-contain drop-shadow-[0_1px_3px_rgba(255,255,255,0.22)]"
            />
          </div>
        </div>
      )}
    </header>
  );
}

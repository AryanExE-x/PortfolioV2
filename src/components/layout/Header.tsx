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
  { label: 'Research', href: '#research' },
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

    const supportsSda =
      typeof CSS !== 'undefined' &&
      typeof CSS.supports === 'function' &&
      CSS.supports('animation-timeline', 'scroll()');

    let rafId = 0;
    let docHeight = 0;
    let trackWidth = 0;
    let viewportAnchorOffset = 0;
    let sectionStops: { id: string; top: number }[] = [];

    const measureLayout = () => {
      const scrollY = window.scrollY;
      docHeight = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const headerWidth = headerRef.current?.clientWidth ?? window.innerWidth;
      trackWidth = Math.max(0, headerWidth - 22);
      viewportAnchorOffset = window.innerHeight * 0.34;
      sectionStops = NAV_LINKS.map((link) => {
        const id = link.href.slice(1);
        const el = document.getElementById(id);
        return {
          id,
          top: el ? el.getBoundingClientRect().top + scrollY : Infinity,
        };
      });
    };

    const updateScrollState = () => {
      rafId = 0;
      const scrollY = window.scrollY;

      // Fallback path only when CSS Scroll-Driven Animations are unavailable
      if (!supportsSda) {
        const progress = docHeight > 0 ? Math.max(0, Math.min(1, scrollY / docHeight)) : 0;

        if (progressBarRef.current) {
          progressBarRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
          progressBarRef.current.style.opacity = progress > 0.002 ? '1' : '0';
        }

        if (progressRunnerRef.current) {
          const x = progress * trackWidth;
          progressRunnerRef.current.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
          progressRunnerRef.current.style.opacity = progress > 0.004 ? '1' : '0';
        }
      }

      // Active section indicator using pre-cached offsets (zero forced reflow during scroll)
      if (scrollY < 100) {
        setActiveSection((prev) => (prev === '' ? prev : ''));
        return;
      }

      const anchor = scrollY + viewportAnchorOffset;
      const nearBottom = docHeight > 0 && scrollY >= docHeight - 80;
      let current = '';

      if (nearBottom) {
        current = NAV_LINKS[NAV_LINKS.length - 1].href.slice(1);
      } else {
        for (const stop of sectionStops) {
          if (stop.top <= anchor) {
            current = stop.id;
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

    const handleResize = () => {
      measureLayout();
      scheduleUpdate();
    };

    measureLayout();
    updateScrollState();

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
    resizeObserver?.observe(document.documentElement);

    document.fonts?.ready.then(handleResize).catch(() => {});
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', handleResize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [showScrollProgress]);

  return (
    <header
      ref={headerRef}
      className="no-print fixed top-0 inset-x-0 z-50 w-full border-b header-wave-backdrop"
      style={{
        borderColor: 'var(--border-hairline)',
        paddingTop: 'env(safe-area-inset-top)',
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
        <nav aria-label="Main" className="hidden min-[880px]:flex items-center gap-5 lg:gap-6">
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
            aria-pressed={theme === 'dark'}
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              onToggleTheme({
                x: rect.left + rect.width / 2,
                y: rect.top + rect.height / 2,
              });
            }}
            className="relative inline-flex items-center justify-center w-9 h-9 rounded-lg border transition-[border-color,transform] duration-150 active:scale-92 touch-manipulation select-none cursor-pointer shrink-0 hover:border-[var(--border-strong)]"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-primary)',
            }}
            aria-label={theme === 'dark' ? 'Light theme' : 'Dark theme'}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to matte black theme'}
          >
            <Sun
              className="w-4 h-4 absolute transition-[transform,opacity] duration-200 ease-out will-change-transform"
              style={{
                opacity: theme === 'dark' ? 1 : 0,
                transform: theme === 'dark' ? 'rotate(0deg) scale(1)' : 'rotate(-75deg) scale(0.55)',
              }}
              aria-hidden="true"
            />
            <Moon
              className="w-4 h-4 absolute transition-[transform,opacity] duration-200 ease-out will-change-transform"
              style={{
                opacity: theme === 'light' ? 1 : 0,
                transform: theme === 'light' ? 'rotate(0deg) scale(1)' : 'rotate(75deg) scale(0.55)',
              }}
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="min-[880px]:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border cursor-pointer shrink-0"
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
          className="min-[880px]:hidden absolute top-full inset-x-0 z-20 border-t border-b px-5 py-4 flex flex-col gap-1 shadow-lg"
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
                className="py-2.5 text-[15px] font-medium border-b last:border-b-0 flex items-center justify-between touch-manipulation"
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

      {/* Ultra-thin glowing scroll progress hairline + GPU compositor-driven crewmate runner */}
      {showScrollProgress && (
        <div
          className="scroll-progress-shell pointer-events-none absolute inset-x-0 -bottom-[1px] h-[2px]"
          aria-hidden="true"
        >
          <div
            ref={progressBarRef}
            className="scroll-progress-fill scroll-progress-sda h-full w-full origin-left will-change-transform"
          />
          <div className="pointer-events-none absolute inset-x-[11px] bottom-[1px] h-0 overflow-visible">
            <div
              ref={progressRunnerRef}
              className="scroll-runner-sda w-full will-change-transform"
            >
              <img
                src="/assets/scroll-runner-black.png"
                alt=""
                width={15}
                height={22}
                loading="eager"
                decoding="sync"
                draggable={false}
                className="block dark:hidden absolute left-0 bottom-0 -translate-x-1/2 h-[22px] w-auto object-contain select-none"
              />
              <img
                src="/assets/scroll-runner-white.png"
                alt=""
                width={16}
                height={22}
                loading="eager"
                decoding="sync"
                draggable={false}
                className="hidden dark:block absolute left-0 bottom-0 -translate-x-1/2 h-[22px] w-auto object-contain select-none"
              />
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

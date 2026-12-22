import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ArrowUp } from 'lucide-react';
import { DEFAULT_PORTFOLIO_CONFIG } from './data/portfolioConfig';
import type {
  DrawboardEntry,
  ProjectItem,
  ResearchItem,
  SearchEntry,
  ThemeMode,
} from './types/portfolio';
import { database } from './services/drawboardStorage';
import { useSmoothScroll } from './hooks/useSmoothScroll';
import { Header } from './components/layout/Header';
import { DitherBanner } from './components/layout/DitherBanner';
import { SnowfallOverlay } from './components/layout/SnowfallOverlay';
import { PremiumCursor } from './components/layout/PremiumCursor';
import { ProfileHero } from './components/sections/ProfileHero';
import { ProjectsSection } from './components/sections/ProjectsSection';
import { ResearchSection } from './components/sections/ResearchSection';
import { SketchInkDefs } from './components/sections/ProjectSketchArt';
import { CodingActivitySection } from './components/sections/CodingActivitySection';
import { SkillsSection } from './components/sections/SkillsSection';
import { ExperienceEducation } from './components/sections/ExperienceEducation';
import { DrawboardSection } from './components/sections/DrawboardSection';
import { SearchPalette } from './components/modals/SearchPalette';
import {
  CaseStudyModal,
  PrintableResumeSheet,
  ProjectsArchiveModal,
  ResearchModal,
  ResearchPdfModal,
  ResumeModal,
} from './components/modals/PortfolioModals';
import { DrawCanvasModal, DrawGalleryModal } from './components/modals/DrawboardModals';

const STORAGE_THEME_KEY = 'flagship_portfolio_theme_v1';
const ENABLE_SCROLL_PROGRESS = true;

function loadInitialTheme(): ThemeMode {
  try {
    const stored = window.localStorage.getItem(STORAGE_THEME_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    // default dark matte black
  }
  return 'dark';
}

function syncBrowserChromeTheme(mode: ThemeMode) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.style.colorScheme = mode;
  let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'theme-color';
    document.head.appendChild(meta);
  }
  meta.content = mode === 'dark' ? '#08090c' : '#fafbfc';
}

export default function App() {
  const config = DEFAULT_PORTFOLIO_CONFIG;
  const [drawings, setDrawings] = useState<DrawboardEntry[]>([]);
  const [cursor, setCursor] = useState<Parameters<typeof database.loadDrawings>[0]>();
  const [loadingDrawings, setLoadingDrawings] = useState(false);
  const [galleryError, setGalleryError] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>(loadInitialTheme);
  const themeRef = useRef<ThemeMode>(theme);
  const activeTransitionRef = useRef<{ skipTransition?: () => void } | null>(null);
  const activeAnimRef = useRef<Animation | null>(null);
  const activeVeilRef = useRef<{ el: HTMLDivElement; timer: number } | null>(null);
  const vtIdRef = useRef(0);
  themeRef.current = theme;

  // Smooth scrolling across wheel & anchor navigation
  useSmoothScroll();

  // Modals & popovers
  const [searchOpen, setSearchOpen] = useState(false);
  const [hirePopoverOpen, setHirePopoverOpen] = useState(false);
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [activeResearch, setActiveResearch] = useState<ResearchItem | null>(null);
  const [activeResearchPdf, setActiveResearchPdf] = useState<ResearchItem | null>(null);
  const [pdfReturnToOverview, setPdfReturnToOverview] = useState(false);
  const [projectsArchiveOpen, setProjectsArchiveOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [drawModalOpen, setDrawModalOpen] = useState(false);
  const [drawGalleryOpen, setDrawGalleryOpen] = useState(false);

  // Quiet toast feedback
  const [toast, setToast] = useState<string | null>(null);
  const notify = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(id);
  }, [toast]);

  // Apply theme class, color-scheme, and browser toolbar theme-color to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    syncBrowserChromeTheme(theme);
    try {
      window.localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  // Global Cmd/Ctrl + K shortcut for Search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    return () => {
      vtIdRef.current += 1;
      document.documentElement.classList.remove('vt-active');
      if (activeVeilRef.current) {
        window.clearTimeout(activeVeilRef.current.timer);
        activeVeilRef.current.el.remove();
        activeVeilRef.current = null;
      }
      try {
        activeAnimRef.current?.cancel();
      } catch {
        // ignore
      }
      activeAnimRef.current = null;
      try {
        activeTransitionRef.current?.skipTransition?.();
      } catch {
        // ignore
      }
      activeTransitionRef.current = null;
    };
  }, []);

  const handleToggleTheme = useCallback((origin?: { x: number; y: number }) => {
    const previous = themeRef.current;
    const next: ThemeMode = previous === 'dark' ? 'light' : 'dark';
    themeRef.current = next;
    const root = document.documentElement;
    const myId = ++vtIdRef.current;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouchOrMobile =
      typeof window !== 'undefined' &&
      (window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768);

    // Cleanly cancel any in-flight veil, WAAPI animation, or View Transition
    // so rapid clicks stay responsive and crisp
    if (activeVeilRef.current) {
      window.clearTimeout(activeVeilRef.current.timer);
      activeVeilRef.current.el.remove();
      activeVeilRef.current = null;
    }
    try {
      activeAnimRef.current?.cancel();
    } catch {
      // ignore
    }
    activeAnimRef.current = null;
    try {
      activeTransitionRef.current?.skipTransition?.();
    } catch {
      // ignore
    }
    activeTransitionRef.current = null;

    const applyDomAndState = (sync: boolean) => {
      root.classList.toggle('dark', next === 'dark');
      syncBrowserChromeTheme(next);
      if (sync) {
        flushSync(() => {
          setTheme(next);
        });
      } else {
        setTheme(next);
      }
    };

    const doc = document as Document & {
      startViewTransition?: (updateCallback: () => void) => {
        ready: Promise<void>;
        finished: Promise<void>;
        skipTransition?: () => void;
      };
    };

    if (prefersReduced) {
      root.classList.remove('vt-active');
      applyDomAndState(false);
      return;
    }

    // Fallback crisp fade veil for touch/mobile or browsers without View Transitions
    if (isTouchOrMobile || !doc.startViewTransition) {
      root.classList.remove('vt-active');
      const veil = document.createElement('div');
      veil.className = 'theme-veil';
      veil.setAttribute('aria-hidden', 'true');
      veil.style.backgroundColor = previous === 'dark' ? '#08090c' : '#fafbfc';
      document.body.appendChild(veil);
      applyDomAndState(true);

      const timer = window.setTimeout(() => {
        veil.remove();
        if (activeVeilRef.current?.el === veil) {
          activeVeilRef.current = null;
        }
      }, 220);
      activeVeilRef.current = { el: veil, timer };
      return;
    }

    // Resolve exact circular reveal origin (center of theme toggle button by default)
    let x = origin?.x;
    let y = origin?.y;
    if (x === undefined || y === undefined) {
      const toggleBtn = document.querySelector<HTMLButtonElement>('[data-theme-toggle="true"]');
      if (toggleBtn) {
        const rect = toggleBtn.getBoundingClientRect();
        x = rect.left + rect.width / 2;
        y = rect.top + rect.height / 2;
      } else {
        x = window.innerWidth * 0.5;
        y = 0;
      }
    }

    const endRadius = Math.ceil(
      Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      )
    );

    // Signature circular reveal with a crisper 340ms curve (removes the sluggish half-second tail)
    // while canvas physics keep advancing smoothly so animations never stall or jump afterward.
    const duration = 340;
    const easing = 'cubic-bezier(0.25, 0.9, 0.32, 1)';

    root.classList.add('vt-active');

    try {
      const transition = doc.startViewTransition(() => {
        applyDomAndState(true);
      });
      activeTransitionRef.current = transition;

      transition.ready
        .then(() => {
          if (vtIdRef.current !== myId) return;
          const anim = root.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration,
              easing,
              pseudoElement: '::view-transition-new(root)',
              fill: 'both',
            }
          );
          activeAnimRef.current = anim;
        })
        .catch(() => {
          // ignore aborted transitions from rapid clicks
        });

      transition.finished
        .catch(() => {
          // ignore aborted transitions from rapid clicks
        })
        .finally(() => {
          if (vtIdRef.current !== myId) return;
          root.classList.remove('vt-active');
          activeTransitionRef.current = null;
          activeAnimRef.current = null;
        });
    } catch {
      root.classList.remove('vt-active');
      applyDomAndState(false);
    }
  }, []);

  const loadPage = useCallback(async (before?: Parameters<typeof database.loadDrawings>[0]) => {
    setLoadingDrawings(true);
    setGalleryError(false);
    try {
      const { entries, next } = await database.loadDrawings(before);
      // A visitor may have posted while the first page was loading.
      setDrawings(current => {
        const seen = new Set(current.map(entry => entry.id));
        return [...current, ...entries.filter(entry => !seen.has(entry.id))];
      });
      setCursor(next);
    } catch {
      setGalleryError(true);
    } finally {
      setLoadingDrawings(false);
    }
  }, []);

  useEffect(() => { void loadPage(); }, [loadPage]);

  const handleAddDrawing = useCallback((entry: DrawboardEntry) => {
    setDrawings(current => [entry, ...current.filter(item => item.id !== entry.id)]);
    notify('Your sketch is on the Drawboard.');
  }, [notify]);

  const handleSearchSelect = useCallback(
    (entry: SearchEntry) => {
      switch (entry.actionType) {
        case 'scroll': {
          const el = document.getElementById(entry.target);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
          break;
        }
        case 'project': {
          const proj = config.projects.find((p) => p.id === entry.target);
          if (proj) setActiveProject(proj);
          break;
        }
        case 'research': {
          const res = config.research.find((r) => r.id === entry.target);
          if (res) setActiveResearch(res);
          break;
        }
        case 'theme':
          handleToggleTheme();
          break;
        case 'modal':
          if (entry.target === 'hire') {
            document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
            window.setTimeout(() => setHirePopoverOpen(true), 260);
          } else if (entry.target === 'resume') setResumeOpen(true);
          else if (entry.target === 'draw') setDrawModalOpen(true);
          break;
      }
    },
    [config.projects, config.research, handleToggleTheme]
  );

  return (
    <>
      <div id="top" className="no-print min-h-screen portfolio-backdrop">
        {/* Shared SVG displacement filter for sketchy uneven card borders */}
        <SketchInkDefs />

        {/* Inverted premium glowing cursor (desktop fine pointer only) */}
        <PremiumCursor theme={theme} />

        {/* Smooth ambient snowfall (white in dark mode, small black flakes in light mode) */}
        <SnowfallOverlay theme={theme} />

        <Header
          wordmark={config.brandWordmark}
          theme={theme}
          ambientAudioUrl={config.ambientAudioUrl}
          ambientYoutubeId={config.ambientYoutubeId}
          showScrollProgress={ENABLE_SCROLL_PROGRESS}
          onToggleTheme={handleToggleTheme}
          onOpenSearch={() => setSearchOpen(true)}
          onNotify={notify}
        />

        {/* Centered flagship architectural column */}
        <main
          className="relative z-10 mx-auto max-w-[920px] min-h-screen border-x overflow-x-clip"
          style={{
            paddingTop: 'calc(4rem + env(safe-area-inset-top))',
            backgroundColor: 'var(--bg-canvas)',
            borderColor: 'var(--border-hairline)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <DitherBanner theme={theme} position="top" />

          <ProfileHero
            config={config}
            hirePopoverOpen={hirePopoverOpen}
            onToggleHirePopover={setHirePopoverOpen}
            onOpenResume={() => setResumeOpen(true)}
            onNotify={notify}
          />

          <div
            className="mx-5 sm:mx-10 border-t"
            style={{ borderColor: 'var(--border-hairline)' }}
          />

          <ProjectsSection
            projects={config.projects}
            onSelectProject={setActiveProject}
            onViewAll={() => setProjectsArchiveOpen(true)}
          />

          <div
            className="mx-5 sm:mx-10 border-t"
            style={{ borderColor: 'var(--border-hairline)' }}
          />

          <ResearchSection
            items={config.research}
            onSelectResearch={setActiveResearch}
            onOpenPdf={(item) => {
              setPdfReturnToOverview(false);
              setActiveResearchPdf(item);
            }}
          />

          <div
            className="mx-5 sm:mx-10 border-t"
            style={{ borderColor: 'var(--border-hairline)' }}
          />

          <CodingActivitySection />

          <div
            className="mx-5 sm:mx-10 border-t"
            style={{ borderColor: 'var(--border-hairline)' }}
          />

          <SkillsSection skillGroups={config.skillGroups} />

          <ExperienceEducation
            experience={config.experience}
            education={config.education}
            closingHeadline={config.closingHeadline}
            email={config.email}
            onNotify={notify}
          />

          <DrawboardSection
            entries={drawings.slice(0, 24)}
            loading={loadingDrawings}
            loadError={galleryError}
            onOpenDraw={() => setDrawModalOpen(true)}
            onOpenGallery={() => setDrawGalleryOpen(true)}
          />

          <footer className="relative">
            <div
              className="px-5 sm:px-10 py-6 border-t flex items-center justify-between gap-4 text-[13px]"
              style={{
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-muted)',
              }}
            >
              <p>{config.footerCopyright}</p>
              <a
                href="#top"
                className="inline-flex items-center gap-1 transition-colors hover:text-[var(--text-primary)] whitespace-nowrap"
              >
                <span>Back to top</span>
                <ArrowUp className="w-3.5 h-3.5" />
              </a>
            </div>
            <DitherBanner theme={theme} position="bottom" />
          </footer>
        </main>

        {/* Modals */}
        <SearchPalette
          open={searchOpen}
          config={config}
          onClose={() => setSearchOpen(false)}
          onSelectEntry={handleSearchSelect}
        />

        <CaseStudyModal
          project={activeProject}
          allProjects={config.projects}
          onClose={() => setActiveProject(null)}
          onSelectProject={setActiveProject}
        />

        <ResearchModal
          item={activeResearch}
          onClose={() => setActiveResearch(null)}
          onOpenPdf={(item) => {
            setActiveResearch(null);
            setPdfReturnToOverview(true);
            setActiveResearchPdf(item);
          }}
        />

        <ResearchPdfModal
          item={activeResearchPdf}
          onClose={() => {
            setActiveResearchPdf(null);
            setPdfReturnToOverview(false);
          }}
          onBackToOverview={
            pdfReturnToOverview && activeResearchPdf
              ? () => {
                  const target = activeResearchPdf;
                  setActiveResearchPdf(null);
                  setPdfReturnToOverview(false);
                  setActiveResearch(target);
                }
              : undefined
          }
        />

        <ProjectsArchiveModal
          open={projectsArchiveOpen}
          projects={config.projects}
          onClose={() => setProjectsArchiveOpen(false)}
          onSelectProject={setActiveProject}
        />

        <ResumeModal
          open={resumeOpen}
          config={config}
          onClose={() => setResumeOpen(false)}
        />

        <DrawCanvasModal
          open={drawModalOpen}
          onClose={() => setDrawModalOpen(false)}
          onSubmitDrawing={handleAddDrawing}
        />

        <DrawGalleryModal
          open={drawGalleryOpen}
          entries={drawings}
          onClose={() => setDrawGalleryOpen(false)}
          onOpenDraw={() => setDrawModalOpen(true)}
          loading={loadingDrawings}
          loadError={galleryError}
          hasMore={Boolean(cursor)}
          onLoadMore={() => void loadPage(cursor)}
        />

        {/* Subtle accessible toast */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="animate-popover-in fixed bottom-5 left-1/2 -translate-x-1/2 z-[130] px-4 py-2.5 rounded-full border text-[13px] font-medium shadow-xl whitespace-nowrap"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          >
            {toast}
          </div>
        )}
      </div>

      {/* Dedicated 1-page themed PDF resume (visible only during print / Save PDF) */}
      <PrintableResumeSheet config={config} />
    </>
  );
}

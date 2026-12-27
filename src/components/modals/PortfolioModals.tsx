import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Download,
  FileText,
  Github,
  Globe,
  Linkedin,
  Mail,
  MapPin,
  Printer,
  X,
} from 'lucide-react';
import type { PortfolioConfig, ProjectItem, ResearchItem } from '../../types/portfolio';
import { ProjectSketchArt, ResearchSketchArt } from '../sections/ProjectSketchArt';
import { PdfViewer } from './PdfViewer';

let activeModalLockCount = 0;

function ModalShell({
  title,
  subtitle,
  maxWidth = 'max-w-[820px]',
  onClose,
  children,
}: {
  title: string;
  subtitle?: string;
  maxWidth?: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    activeModalLockCount += 1;
    if (activeModalLockCount === 1) {
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', onKey);
      activeModalLockCount = Math.max(0, activeModalLockCount - 1);
      if (activeModalLockCount === 0) {
        document.documentElement.style.overflow = '';
        document.body.style.overflow = '';
      }
    };
  }, [onClose]);

  return (
    <div
      className="no-print fixed inset-0 z-[110] flex items-center justify-center p-3 sm:p-6 bg-black/72 backdrop-blur-sm overscroll-contain"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative z-10 animate-dialog-in w-full ${maxWidth} max-h-[90dvh] rounded-2xl border flex flex-col overflow-hidden`}
        style={{
          backgroundColor: 'var(--bg-canvas)',
          borderColor: 'var(--border-strong)',
          boxShadow: 'var(--shadow-elevated)',
        }}
      >
        <div
          className="px-5 sm:px-6 py-4 border-b flex items-center justify-between gap-4 shrink-0"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <div className="min-w-0">
            <h2
              className="font-display text-[18px] sm:text-[20px] font-semibold tracking-tight truncate"
              style={{ color: 'var(--text-primary)' }}
            >
              {title}
            </h2>
            {subtitle && (
              <p className="text-[12.5px] truncate mt-0.5" style={{ color: 'var(--text-muted)' }}>
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title}`}
            className="w-9 h-9 rounded-lg border flex items-center justify-center cursor-pointer shrink-0 hover:border-[var(--border-strong)]"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-primary)',
            }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto overscroll-contain p-5 sm:p-8">{children}</div>
      </div>
    </div>
  );
}

function MetricValue({ value }: { value: string }) {
  const parts = value.split(/(\s[→+/]\s)/g);
  return (
    <>
      {parts.map((part, idx) =>
        /^\s[→+/]\s$/.test(part) ? (
          <span key={idx} className="font-normal opacity-45">
            {part}
          </span>
        ) : (
          <span key={idx}>{part}</span>
        )
      )}
    </>
  );
}

export function CaseStudyModal({
  project,
  allProjects,
  onClose,
  onSelectProject,
}: {
  project: ProjectItem | null;
  allProjects: ProjectItem[];
  onClose: () => void;
  onSelectProject: (p: ProjectItem) => void;
}) {
  if (!project) return null;

  const currentIdx = allProjects.findIndex((p) => p.id === project.id);
  const prevProject = allProjects[(currentIdx - 1 + allProjects.length) % allProjects.length];
  const nextProject = allProjects[(currentIdx + 1) % allProjects.length];

  return (
    <ModalShell
      title={project.title}
      subtitle={`${project.category} · ${project.year} · ${project.timeline}`}
      onClose={onClose}
    >
      <div className="space-y-8">
        <div className="sketch-art-frame w-full aspect-[16/9] group">
          <ProjectSketchArt project={project} className="p-6 sm:p-8" />
        </div>

        <div
          className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <div className="space-y-1">
            <p className="text-[16px] font-medium" style={{ color: 'var(--text-primary)' }}>
              {project.tagline}
            </p>
            <p className="text-[13px]" style={{ color: 'var(--text-muted)' }}>
              Role: {project.role} <span aria-hidden="true">·</span> {project.stack.join(' / ')}
            </p>
          </div>
          {(project.liveUrl || project.repoUrl || project.inProgress) && (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {project.inProgress && (
                <span className="inline-flex items-center gap-2 h-9 px-3.5 rounded-[7px] border border-amber-500/45 bg-amber-500/12 text-amber-700 dark:text-amber-300 font-tile text-[10.5px] leading-none whitespace-nowrap shrink-0">
                  <span className="relative flex w-2 h-2 shrink-0" aria-hidden="true">
                    <span className="motion-safe:animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                    <span className="motion-safe:animate-pulse relative inline-flex rounded-full w-2 h-2 bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.85)]" />
                  </span>
                  <span>{project.statusLabel || 'In Progress'}</span>
                </span>
              )}
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 h-10 px-5 rounded-full text-[13.5px] font-medium whitespace-nowrap transition-opacity hover:opacity-90"
                  style={{ backgroundColor: 'var(--text-primary)', color: 'var(--bg-canvas)' }}
                >
                  <span>Visit live site</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              )}
              {project.repoUrl && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1.5 h-10 px-5 rounded-full text-[13.5px] font-medium whitespace-nowrap transition-opacity hover:opacity-90 ${project.liveUrl ? 'border' : ''}`}
                  style={
                    project.liveUrl
                      ? {
                          backgroundColor: 'var(--bg-surface)',
                          borderColor: 'var(--border-strong)',
                          color: 'var(--text-primary)',
                        }
                      : {
                          backgroundColor: 'var(--text-primary)',
                          color: 'var(--bg-canvas)',
                        }
                  }
                >
                  <Github className="w-4 h-4" aria-hidden="true" />
                  <span>Visit repo</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              )}
            </div>
          )}
        </div>

        <div className="case-spec-strip overflow-hidden">
          <span className="case-spec-tick top-2 left-2 border-t border-l rounded-tl-[2px]" aria-hidden="true" />
          <span className="case-spec-tick top-2 right-2 border-t border-r rounded-tr-[2px]" aria-hidden="true" />
          <span className="case-spec-tick bottom-2 left-2 border-b border-l rounded-bl-[2px]" aria-hidden="true" />
          <span className="case-spec-tick bottom-2 right-2 border-b border-r rounded-br-[2px]" aria-hidden="true" />

          <dl className="grid grid-cols-1 sm:grid-cols-3">
            {project.metrics.map((metric, idx) => (
              <div
                key={metric.label}
                className="case-spec-cell px-5 py-4 sm:py-[18px] flex flex-col justify-between gap-2.5"
              >
                <dt className="flex items-baseline justify-between gap-3">
                  <span
                    className="text-[12px] font-medium leading-none tracking-[0.01em]"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {metric.label}
                  </span>
                  <span
                    className="font-mono-tabular text-[11px] leading-none opacity-45"
                    style={{ color: 'var(--text-muted)' }}
                    aria-hidden="true"
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </dt>
                <dd
                  className="font-display text-[17.5px] sm:text-[18.5px] font-semibold tracking-[-0.01em] leading-[1.2] tabular-nums"
                  style={{ color: 'var(--text-primary)' }}
                >
                  <MetricValue value={metric.value} />
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="space-y-6 text-[15px] leading-[1.7]" style={{ color: 'var(--text-secondary)' }}>
          <div>
            <h3 className="font-display text-[15px] font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
              Overview
            </h3>
            <p>{project.summary}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-display text-[15px] font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
                Challenge
              </h3>
              <p>{project.challenge}</p>
            </div>
            <div>
              <h3 className="font-display text-[15px] font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
                Approach
              </h3>
              <p>{project.solution}</p>
            </div>
          </div>

          <div>
            <h3 className="font-display text-[15px] font-semibold mb-2.5" style={{ color: 'var(--text-primary)' }}>
              Key Highlights
            </h3>
            <ul className="space-y-2">
              {project.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span
                    className="mt-2 w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: 'var(--text-primary)' }}
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div
          className="pt-6 border-t flex items-center justify-between gap-4"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <button
            type="button"
            onClick={() => onSelectProject(prevProject)}
            className="inline-flex items-center gap-2 text-[13.5px] font-medium cursor-pointer transition-colors hover:text-[var(--text-primary)]"
            style={{ color: 'var(--text-secondary)' }}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{prevProject.title}</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectProject(nextProject)}
            className="inline-flex items-center gap-2 text-[13.5px] font-medium cursor-pointer transition-colors hover:text-[var(--text-primary)]"
            style={{ color: 'var(--text-secondary)' }}
          >
            <span>{nextProject.title}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

export function ResearchModal({
  item,
  onClose,
  onOpenPdf,
}: {
  item: ResearchItem | null;
  onClose: () => void;
  onOpenPdf: (item: ResearchItem) => void;
}) {
  if (!item) return null;

  return (
    <ModalShell
      title={item.title}
      subtitle={`${item.institution} · ${item.period} · ${item.role}`}
      onClose={onClose}
    >
      <div className="space-y-8">
        <div className="sketch-art-frame w-full aspect-[16/9] group">
          <ResearchSketchArt alt={item.imageAlt} className="p-6 sm:p-8" />
        </div>

        <div
          className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <div className="space-y-1.5 min-w-0">
            <p className="text-[16px] font-medium leading-snug" style={{ color: 'var(--text-primary)' }}>
              {item.subtitle}
            </p>
            <p className="text-[13px]" style={{ color: 'var(--text-muted)' }}>
              {item.department} <span aria-hidden="true">·</span> {item.tools.join(' / ')}
            </p>
          </div>
          {(item.pdfUrl || item.repoUrl) && (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {item.pdfUrl && (
                <button
                  type="button"
                  onClick={() => onOpenPdf(item)}
                  className="inline-flex items-center gap-1.5 h-10 px-5 rounded-full text-[13.5px] font-medium whitespace-nowrap cursor-pointer transition-opacity hover:opacity-90"
                  style={{ backgroundColor: 'var(--text-primary)', color: 'var(--bg-canvas)' }}
                >
                  <FileText className="w-4 h-4" aria-hidden="true" />
                  <span>Read PDF{item.pdfPages ? ` (${item.pdfPages}p)` : ''}</span>
                </button>
              )}
              {item.repoUrl && (
                <a
                  href={item.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 h-10 px-5 rounded-full border text-[13.5px] font-medium whitespace-nowrap transition-opacity hover:opacity-85"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <Github className="w-4 h-4" aria-hidden="true" />
                  <span>Visit repo</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              )}
            </div>
          )}
        </div>

        <div className="case-spec-strip overflow-hidden">
          <span className="case-spec-tick top-2 left-2 border-t border-l rounded-tl-[2px]" aria-hidden="true" />
          <span className="case-spec-tick top-2 right-2 border-t border-r rounded-tr-[2px]" aria-hidden="true" />
          <span className="case-spec-tick bottom-2 left-2 border-b border-l rounded-bl-[2px]" aria-hidden="true" />
          <span className="case-spec-tick bottom-2 right-2 border-b border-r rounded-br-[2px]" aria-hidden="true" />

          <dl className="grid grid-cols-1 sm:grid-cols-3">
            {item.specs.map((spec, idx) => (
              <div
                key={spec.label}
                className="case-spec-cell px-5 py-4 sm:py-[18px] flex flex-col justify-between gap-2.5"
              >
                <dt className="flex items-baseline justify-between gap-3">
                  <span
                    className="text-[12px] font-medium leading-none tracking-[0.01em]"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {spec.label}
                  </span>
                  <span
                    className="font-mono-tabular text-[11px] leading-none opacity-45"
                    style={{ color: 'var(--text-muted)' }}
                    aria-hidden="true"
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </dt>
                <dd
                  className="font-display text-[17.5px] sm:text-[18.5px] font-semibold tracking-[-0.01em] leading-[1.2] tabular-nums"
                  style={{ color: 'var(--text-primary)' }}
                >
                  <MetricValue value={spec.value} />
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="space-y-6 text-[15px] leading-[1.7]" style={{ color: 'var(--text-secondary)' }}>
          <div>
            <h3 className="font-display text-[15px] font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
              Abstract & Overview
            </h3>
            <p>{item.summary}</p>
          </div>

          <div>
            <h3 className="font-display text-[15px] font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
              Methodology & Workflow
            </h3>
            <p>{item.methodology}</p>
          </div>

          <div>
            <h3 className="font-display text-[15px] font-semibold mb-2.5" style={{ color: 'var(--text-primary)' }}>
              Key Contributions & Findings
            </h3>
            <ul className="space-y-2">
              {item.highlights.map((highlight) => (
                <li key={highlight} className="flex items-start gap-2.5">
                  <span
                    className="mt-2 w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: 'var(--text-primary)' }}
                    aria-hidden="true"
                  />
                  <span>{highlight}</span>
                </li>
              ))}
            </ul>
          </div>

          <div
            className="pt-5 border-t text-[13px]"
            style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-muted)' }}
          >
            <strong className="font-medium" style={{ color: 'var(--text-primary)' }}>
              Keywords:{' '}
            </strong>
            <span>{item.keywords.join(' · ')}</span>
          </div>
        </div>
      </div>
    </ModalShell>
  );
}

export function ProjectsArchiveModal({
  open,
  projects,
  onClose,
  onSelectProject,
}: {
  open: boolean;
  projects: ProjectItem[];
  onClose: () => void;
  onSelectProject: (p: ProjectItem) => void;
}) {
  const [filter, setFilter] = useState<string>('All');
  if (!open) return null;

  const categories = ['All', ...Array.from(new Set(projects.map((p) => p.category)))];
  const filtered = filter === 'All' ? projects : projects.filter((p) => p.category === filter);

  return (
    <ModalShell
      title="All Projects"
      subtitle={`${projects.length} selected builds & experiments`}
      maxWidth="max-w-[920px]"
      onClose={onClose}
    >
      <div className="flex flex-wrap items-center gap-1.5 mb-6">
        {categories.map((cat) => {
          const active = cat === filter;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className="h-8 px-3.5 rounded-lg text-[13px] font-medium cursor-pointer transition-colors whitespace-nowrap"
              style={{
                backgroundColor: active ? 'var(--text-primary)' : 'var(--bg-subtle)',
                color: active ? 'var(--bg-canvas)' : 'var(--text-secondary)',
              }}
            >
              {cat}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-3">
        {filtered.map((project) => (
          <article key={project.id} className="sketchy-card group flex flex-col p-3.5">
            {project.id === 'memoport' && (
              <div
                className="pointer-events-none absolute -top-5 -left-2 z-20 inline-flex flex-col items-center -rotate-[11deg] select-none"
                aria-label="Top project"
              >
                <svg
                  viewBox="0 0 100 84"
                  className="w-[30px] h-[25px] drop-shadow-[0_3px_8px_rgba(245,158,11,0.4)]"
                  fill="none"
                  aria-hidden="true"
                >
                  <path d="M14 68 L10 30 L32 45 L50 18 L68 45 L90 30 L86 68 Z" fill="#FCD34D" />
                  <path d="M14 68 L10 30 L21 37 L24 68 Z" fill="#FDE68A" opacity="0.85" />
                  <path d="M32 45 L50 18 L43 44 L34 50 Z" fill="#FDE68A" opacity="0.7" />
                  <path d="M86 68 L90 30 L79 37 L76 68 Z" fill="#D97706" opacity="0.28" />
                  <rect x="9" y="64" width="82" height="16" rx="8" fill="#F59E0B" />
                  <path d="M17 64 H32 C26 64 22 68 22 72 C22 75 24 78 27 80 H17 A8 8 0 0 1 17 64 Z" fill="#FBBF24" opacity="0.85" />
                  <circle cx="10" cy="27" r="10.5" fill="#FFA000" />
                  <path d="M5.2 26.5 A5.8 5.8 0 0 1 10.6 20.8" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" />
                  <circle cx="50" cy="12" r="11" fill="#FFA000" />
                  <path d="M45 11.4 A6 6 0 0 1 50.8 5.4" stroke="#FFFFFF" strokeWidth="3.4" strokeLinecap="round" />
                  <circle cx="90" cy="27" r="10.5" fill="#FFA000" />
                  <path d="M85.2 26.5 A5.8 5.8 0 0 1 90.6 20.8" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" />
                </svg>
                <span className="-mt-[1px] inline-flex items-center px-1.5 py-[2.5px] rounded-[5px] border border-amber-500/50 dark:border-amber-400/55 bg-amber-50 dark:bg-[#191408] text-amber-700 dark:text-amber-300 font-tile text-[9px] tracking-[0.11em] leading-none">
                  TOP
                </span>
              </div>
            )}
            <button
              type="button"
              onClick={() => {
                onClose();
                onSelectProject(project);
              }}
              className="sketch-art-frame w-full aspect-[16/10] text-left cursor-pointer"
            >
              <ProjectSketchArt project={project} />
            </button>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 px-0.5">
              <h3
                className="font-display text-[16px] font-semibold flex flex-wrap items-center gap-1.5 min-w-0"
                style={{ color: 'var(--text-primary)' }}
              >
                {project.liveUrl && !project.liveUrl.includes('example.com') ? (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:opacity-80 min-w-0"
                  >
                    <span
                      className="w-2 h-2 rounded-full bg-emerald-500 shrink-0 shadow-[0_0_8px_rgba(16,185,129,0.65)]"
                      aria-hidden="true"
                    />
                    <span className="truncate">{project.title}</span>
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-[3.5px] rounded-[5px] border border-emerald-500/35 bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 font-tile text-[9.5px] leading-none shrink-0">
                      <span>LIVE</span>
                      <ArrowUpRight className="w-2.5 h-2.5 stroke-[2.4]" aria-hidden="true" />
                    </span>
                  </a>
                ) : project.repoUrl ? (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:opacity-80 min-w-0"
                  >
                    <span className="truncate">{project.title}</span>
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-[3.5px] rounded-[5px] border border-zinc-500/35 dark:border-zinc-400/30 bg-zinc-500/10 dark:bg-zinc-400/12 text-zinc-700 dark:text-zinc-300 font-tile text-[9.5px] leading-none shrink-0">
                      <span>REPO</span>
                      <ArrowUpRight className="w-2.5 h-2.5 stroke-[2.4]" aria-hidden="true" />
                    </span>
                  </a>
                ) : project.inProgress ? (
                  <span className="inline-flex items-center gap-1.5 min-w-0">
                    <span className="relative flex w-2 h-2 shrink-0" aria-hidden="true">
                      <span className="motion-safe:animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                      <span className="motion-safe:animate-pulse relative inline-flex rounded-full w-2 h-2 bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.85)]" />
                    </span>
                    <span className="truncate">{project.title}</span>
                    <span className="inline-flex items-center px-1.5 py-[3.5px] rounded-[5px] border border-amber-500/45 bg-amber-500/12 text-amber-700 dark:text-amber-300 font-tile text-[9.5px] leading-none whitespace-nowrap shrink-0">
                      {project.statusLabel || 'In Progress'}
                    </span>
                  </span>
                ) : (
                  <span className="truncate">{project.title}</span>
                )}
              </h3>
              <span className="text-[12px] font-mono-tabular shrink-0" style={{ color: 'var(--text-muted)' }}>
                {project.category} · {project.year}
              </span>
            </div>
            <p className="mt-1 px-0.5 pb-1 text-[13.5px]" style={{ color: 'var(--text-secondary)' }}>
              {project.tagline}
            </p>
          </article>
        ))}
      </div>
    </ModalShell>
  );
}

/**
 * Shared classic black-on-white LaTeX / academic serif 1-page resume layout
 * matching the attached reference PDF: centered name + icon contact row,
 * small-caps section headings with full-width horizontal rules, bold/italic
 * two-column entries, tight disc bullets, and clean category skill rows.
 */
function ClassicResumeDocument({
  config,
  className = '',
}: {
  config: PortfolioConfig;
  className?: string;
}) {
  const linkedinUrl =
    config.socials.find((s) => s.id === 'linkedin')?.url || 'https://www.linkedin.com/in/iamaryanp';
  const githubUrl =
    config.socials.find((s) => s.id === 'github')?.url || 'https://github.com/AryanExE-x';
  const portfolioUrl = 'https://aryanp.dev';
  const formattedLocation = config.location.replace(/\s*·\s*/g, ', ');

  const resumeProjects = config.projects.map((project) => {
    const hasRealLiveUrl =
      Boolean(project.liveUrl) && !project.liveUrl.includes('example.com');
    const bullets =
      project.resumeBullets && project.resumeBullets.length > 0
        ? project.resumeBullets
        : project.highlights.length > 0
          ? project.highlights.slice(0, 2)
          : [project.summary];
    return { project, hasRealLiveUrl, bullets };
  });

  return (
    <div className={`resume-latex-sheet ${className}`}>
      {/* Centered Name & Contact Row */}
      <header className="print-section text-center mb-[7.5pt]">
        <h1 className="resume-latex-name text-[23.5pt] font-normal leading-[1.06]">
          {config.fullName}
        </h1>
        <div className="mt-[3pt] flex flex-wrap items-center justify-center gap-x-[4.5pt] gap-y-[2pt] text-[8.9pt] font-normal leading-[1.2] text-[#000000]">
          <span className="inline-flex items-center gap-[2.5pt] whitespace-nowrap">
            <MapPin className="w-[8.2pt] h-[8.2pt] stroke-[1.9] shrink-0 text-[#000000]" aria-hidden="true" />
            <span>{formattedLocation}</span>
          </span>
          <span className="text-[#000000] select-none" aria-hidden="true">
            |
          </span>
          <a
            href={`mailto:${config.email}`}
            className="inline-flex items-center gap-[2.5pt] whitespace-nowrap"
          >
            <Mail className="w-[8.2pt] h-[8.2pt] stroke-[1.9] shrink-0 text-[#000000]" aria-hidden="true" />
            <span>{config.email}</span>
          </a>
          <span className="text-[#000000] select-none" aria-hidden="true">
            |
          </span>
          <a
            href={linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-[2.5pt] whitespace-nowrap"
          >
            <Linkedin className="w-[8.2pt] h-[8.2pt] stroke-[1.9] shrink-0 text-[#000000]" aria-hidden="true" />
            <span>LinkedIn</span>
          </a>
          <span className="text-[#000000] select-none" aria-hidden="true">
            |
          </span>
          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-[2.5pt] whitespace-nowrap"
          >
            <Github className="w-[8.2pt] h-[8.2pt] stroke-[1.9] shrink-0 text-[#000000]" aria-hidden="true" />
            <span>GitHub</span>
          </a>
          <span className="text-[#000000] select-none" aria-hidden="true">
            |
          </span>
          <a
            href={portfolioUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-[2.5pt] whitespace-nowrap"
          >
            <Globe className="w-[8.2pt] h-[8.2pt] stroke-[1.9] shrink-0 text-[#000000]" aria-hidden="true" />
            <span>Portfolio</span>
          </a>
        </div>
      </header>

      {/* Summary */}
      <section className="print-section mb-[6.5pt]">
        <h2 className="resume-latex-heading text-[11pt] mb-[3pt]">Summary</h2>
        <p className="text-[8.9pt] font-normal leading-[1.28] text-[#000000]">{config.resumeSummary}</p>
      </section>

      {/* Experience */}
      <section className="print-section mb-[6.5pt]">
        <h2 className="resume-latex-heading text-[11pt] mb-[3.5pt]">Experience</h2>
        <div className="space-y-[4.5pt]">
          {config.experience.map((exp) => (
            <div key={exp.id}>
              <div className="flex items-baseline justify-between gap-4">
                <p className="text-[9.1pt] font-bold leading-[1.16] text-[#000000]">
                  {exp.company}
                </p>
                <p className="text-[8.9pt] font-bold leading-[1.16] text-[#000000] whitespace-nowrap">
                  {exp.period}
                </p>
              </div>
              <div className="flex items-baseline justify-between gap-4 mt-[0.5pt]">
                <p className="text-[8.8pt] italic font-normal leading-[1.16] text-[#000000]">
                  {exp.role}
                </p>
                <p className="text-[8.8pt] italic font-normal leading-[1.16] text-[#000000] text-right">
                  {exp.location}
                </p>
              </div>
              <ul className="mt-[1.8pt] pl-[12.5pt] list-disc marker:text-[#000000] space-y-[1pt] text-[8.85pt] font-normal leading-[1.24] text-[#000000]">
                <li>{exp.description}</li>
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Projects */}
      <section className="print-section mb-[6.5pt]">
        <h2 className="resume-latex-heading text-[11pt] mb-[3.5pt]">Projects</h2>
        <div className="space-y-[4.8pt]">
          {resumeProjects.map(({ project, hasRealLiveUrl, bullets }) => (
            <div key={project.id}>
              <div className="flex items-baseline justify-between gap-4">
                <p className="text-[9.1pt] font-bold leading-[1.16] text-[#000000]">
                  {project.title}
                  <span className="font-normal"> — </span>
                  <span className="font-bold">{project.category}</span>
                  {project.inProgress && (
                    <span className="font-normal italic text-[8.4pt]"> (In Progress)</span>
                  )}
                </p>
                <div className="flex items-center gap-[4pt] text-[8.8pt] leading-[1.16] text-[#000000] whitespace-nowrap">
                  {project.repoUrl && (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      GitHub
                    </a>
                  )}
                  {project.repoUrl && hasRealLiveUrl && (
                    <span className="select-none" aria-hidden="true">
                      |
                    </span>
                  )}
                  {hasRealLiveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Live
                    </a>
                  )}
                  {!project.repoUrl && !hasRealLiveUrl && (
                    <span className="font-normal">{project.year}</span>
                  )}
                </div>
              </div>
              <p className="mt-[0.4pt] text-[8.65pt] italic font-normal leading-[1.15] text-[#000000]">
                {project.stack.join(', ')}
              </p>
              <ul className="mt-[1.6pt] pl-[12.5pt] list-disc marker:text-[#000000] space-y-[1pt] text-[8.75pt] font-normal leading-[1.22] text-[#000000]">
                {bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Education */}
      <section className="print-section mb-[6.5pt]">
        <h2 className="resume-latex-heading text-[11pt] mb-[3.5pt]">Education</h2>
        <div className="space-y-[4pt]">
          {config.education.map((edu) => (
            <div key={edu.id}>
              <div className="flex items-baseline justify-between gap-4">
                <p className="text-[9.1pt] font-bold leading-[1.16] text-[#000000]">
                  {edu.institution}
                </p>
                <p className="text-[8.9pt] font-bold leading-[1.16] text-[#000000] whitespace-nowrap">
                  {edu.location.replace('-', ', ')}
                </p>
              </div>
              <div className="flex items-baseline justify-between gap-4 mt-[0.5pt]">
                <p className="text-[8.8pt] italic font-normal leading-[1.16] text-[#000000]">
                  {edu.degree.replace(/\s*·\s*/g, ' in ')}
                </p>
                {edu.period && (
                  <p className="text-[8.8pt] italic font-normal leading-[1.16] text-[#000000] whitespace-nowrap">
                    {edu.period}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Technical Skills */}
      <section className="print-section">
        <h2 className="resume-latex-heading text-[11pt] mb-[3pt]">Technical Skills</h2>
        <div className="space-y-[1.6pt] text-[8.85pt] leading-[1.24] text-[#000000]">
          {config.skillGroups.map((group) => (
            <p key={group.id}>
              <strong className="font-bold text-[#000000]">
                {group.title.replace(/^\d+\.\s*/, '')}:{' '}
              </strong>
              <span className="font-normal">{group.items.join(', ')}</span>
            </p>
          ))}
        </div>
      </section>
    </div>
  );
}

/**
 * Single-page A4 resume rendered exclusively during Print / Save PDF.
 * Always prints crisp pure black-on-white academic LaTeX serif styling
 * regardless of whether the site is currently in dark or light mode.
 */
export function PrintableResumeSheet({ config }: { config: PortfolioConfig }) {
  return (
    <div className="print-only-resume">
      <ClassicResumeDocument config={config} className="print-resume-frame" />
    </div>
  );
}

export function ResumeModal({
  open,
  config,
  onClose,
}: {
  open: boolean;
  config: PortfolioConfig;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <ModalShell
      title={`${config.fullName} — Resume`}
      subtitle="Classic 1-page A4 format · Ready to print or save as PDF"
      maxWidth="max-w-[820px]"
      onClose={onClose}
    >
      <div className="space-y-5">
        <div
          className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <p className="text-[13.5px]" style={{ color: 'var(--text-secondary)' }}>
            {config.email} <span aria-hidden="true">·</span> {config.location}
          </p>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 h-9 px-4 rounded-full text-[13px] font-medium cursor-pointer"
            style={{ backgroundColor: 'var(--text-primary)', color: 'var(--bg-canvas)' }}
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / Save PDF (1 Page)</span>
          </button>
        </div>

        {/* Exact live preview of the printable white 1-page resume */}
        <div
          className="rounded-lg border overflow-hidden shadow-md"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <ClassicResumeDocument
            config={config}
            className="p-6 sm:p-10"
          />
        </div>
      </div>
    </ModalShell>
  );
}

export function ResearchPdfModal({
  item,
  onClose,
  onBackToOverview,
}: {
  item: ResearchItem | null;
  onClose: () => void;
  onBackToOverview?: () => void;
}) {
  if (!item || !item.pdfUrl) return null;

  return (
    <ModalShell
      title={`${item.title} — Paper PDF`}
      subtitle={`${item.institution} · ${item.period}${item.pdfPages ? ` · ${item.pdfPages} pages` : ''}`}
      maxWidth="max-w-[900px]"
      onClose={onClose}
    >
      <div className="space-y-4">
        <div
          className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <div className="flex flex-wrap items-center gap-3 min-w-0">
            {onBackToOverview && (
              <button
                type="button"
                onClick={onBackToOverview}
                className="inline-flex items-center gap-1.5 text-[13px] font-medium cursor-pointer transition-colors hover:text-[var(--text-primary)] whitespace-nowrap"
                style={{ color: 'var(--text-secondary)' }}
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Back to overview</span>
              </button>
            )}
            <p className="text-[13px] truncate" style={{ color: 'var(--text-muted)' }}>
              {item.role} <span aria-hidden="true">·</span> {item.department}
            </p>
          </div>
          <a
            href={item.pdfUrl}
            download
            className="inline-flex items-center gap-2 h-9 px-4 rounded-full text-[13px] font-medium whitespace-nowrap shrink-0 transition-opacity hover:opacity-90"
            style={{ backgroundColor: 'var(--text-primary)', color: 'var(--bg-canvas)' }}
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Download PDF</span>
          </a>
        </div>

        <PdfViewer url={item.pdfUrl} title={item.title} />
      </div>
    </ModalShell>
  );
}

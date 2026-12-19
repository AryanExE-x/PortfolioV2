import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Printer,
  X,
} from 'lucide-react';
import type { PortfolioConfig, ProjectItem } from '../../types/portfolio';
import { ProjectSketchArt } from '../sections/ProjectSketchArt';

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
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  return (
    <div
      className="no-print fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6 bg-black/72 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative z-10 animate-dialog-in w-full ${maxWidth} max-h-[90vh] rounded-2xl border flex flex-col overflow-hidden`}
        style={{
          backgroundColor: 'var(--bg-canvas)',
          borderColor: 'var(--border-strong)',
          boxShadow: 'var(--shadow-elevated)',
        }}
      >
        <div
          className="px-6 py-4 border-b flex items-center justify-between gap-4 shrink-0"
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

        <div className="overflow-y-auto p-6 sm:p-8">{children}</div>
      </div>
    </div>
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
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 h-10 px-5 rounded-full text-[13.5px] font-medium whitespace-nowrap"
              style={{ backgroundColor: 'var(--text-primary)', color: 'var(--bg-canvas)' }}
            >
              <span>Visit live site</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {project.metrics.map((metric) => (
            <div
              key={metric.label}
              className="pb-4 border-b"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <p className="text-[12.5px]" style={{ color: 'var(--text-muted)' }}>
                {metric.label}
              </p>
              <p
                className="mt-1 font-display text-[22px] font-semibold font-mono-tabular tracking-tight"
                style={{ color: 'var(--text-primary)' }}
              >
                {metric.value}
              </p>
            </div>
          ))}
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((project) => (
          <article key={project.id} className="sketchy-card group flex flex-col p-3.5">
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
            <div className="mt-3 flex items-baseline justify-between gap-2 px-0.5">
              <h3 className="font-display text-[16px] font-semibold" style={{ color: 'var(--text-primary)' }}>
                {project.title}
              </h3>
              <span className="text-[12px] font-mono-tabular" style={{ color: 'var(--text-muted)' }}>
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
 * Single-page A4 minimalistic resume rendered exclusively during Print / Save PDF.
 * Always prints in a warm light beige/cream theme using JetBrains Mono and a shadowed outer border,
 * regardless of whether the site is currently in dark or light mode.
 */
export function PrintableResumeSheet({ config }: { config: PortfolioConfig }) {
  const monoFont = '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace';
  const ink = '#161614';
  const body = '#36342f';
  const muted = '#635e54';
  const line = 'rgba(22, 22, 20, 0.16)';
  const lineStrong = 'rgba(22, 22, 20, 0.34)';

  return (
    <div
      className="print-only-resume"
      style={{
        backgroundColor: '#f6f2e9',
        color: ink,
        fontFamily: monoFont,
      }}
    >
      <div
        className="print-resume-frame"
        style={{
          backgroundColor: '#fbf9f4',
          color: ink,
          fontFamily: monoFont,
          border: `1px solid ${lineStrong}`,
          boxShadow: '0 10px 28px rgba(22, 22, 20, 0.14), 0 2px 6px rgba(22, 22, 20, 0.08)',
        }}
      >
        <div className="space-y-5">
          {/* Header */}
          <div
            className="print-section flex items-end justify-between gap-6 pb-3.5 border-b"
            style={{ borderColor: lineStrong }}
          >
            <div>
              <h1
                className="text-[22px] font-bold tracking-tight leading-none"
                style={{ color: ink, fontFamily: monoFont }}
              >
                {config.fullName}
              </h1>
              <p className="mt-1.5 text-[10.5px] font-medium" style={{ color: muted }}>
                {config.role}
              </p>
            </div>
            <div className="text-right text-[9.5px] leading-[1.6]" style={{ color: body }}>
              <p>{config.email}</p>
              <p>{config.location}</p>
              <p>
                {(config.socials.find((s) => s.id === 'github')?.url || 'https://github.com/AryanExE-x').replace(
                  /^https?:\/\//,
                  ''
                )}
              </p>
            </div>
          </div>

          {/* Summary */}
          <div className="print-section">
            <h2
              className="text-[9.5px] font-semibold tracking-[0.14em] uppercase mb-1.5"
              style={{ color: muted, fontFamily: monoFont }}
            >
              01 / Summary
            </h2>
            <p className="text-[9.5px] leading-[1.6]" style={{ color: body }}>
              {config.resumeSummary}
            </p>
          </div>

          {/* Experience */}
          <div className="print-section">
            <h2
              className="text-[9.5px] font-semibold tracking-[0.14em] uppercase mb-2 pb-1 border-b"
              style={{ color: muted, borderColor: line, fontFamily: monoFont }}
            >
              02 / Experience
            </h2>
            <div className="space-y-2.5">
              {config.experience.map((exp) => (
                <div key={exp.id}>
                  <div className="flex justify-between items-baseline gap-2">
                    <p className="text-[10.5px] font-semibold" style={{ color: ink }}>
                      {exp.role} <span style={{ color: muted }}>·</span> {exp.company}
                    </p>
                    <span className="text-[9px] whitespace-nowrap" style={{ color: muted }}>
                      {exp.period}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[8.8px]" style={{ color: muted }}>
                    {exp.location}
                  </p>
                  <p className="mt-0.5 text-[9.2px] leading-[1.55]" style={{ color: body }}>
                    {exp.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Selected Projects */}
          <div className="print-section">
            <h2
              className="text-[9.5px] font-semibold tracking-[0.14em] uppercase mb-2 pb-1 border-b"
              style={{ color: muted, borderColor: line, fontFamily: monoFont }}
            >
              03 / Selected Projects
            </h2>
            <div className="space-y-2.5">
              {config.projects.slice(0, 4).map((p) => (
                <div key={p.id}>
                  <div className="flex justify-between items-baseline gap-2">
                    <p className="text-[10.2px] font-semibold" style={{ color: ink }}>
                      {p.title}{' '}
                      <span className="font-normal text-[8.8px]" style={{ color: muted }}>
                        [{p.stack.join(' / ')}]
                      </span>
                    </p>
                    <span className="text-[9px] whitespace-nowrap" style={{ color: muted }}>
                      {p.year}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[9.2px] leading-[1.5]" style={{ color: body }}>
                    {p.tagline}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Skills */}
          <div className="print-section">
            <h2
              className="text-[9.5px] font-semibold tracking-[0.14em] uppercase mb-2 pb-1 border-b"
              style={{ color: muted, borderColor: line, fontFamily: monoFont }}
            >
              04 / Skills
            </h2>
            <div className="grid grid-cols-2 gap-x-6 gap-y-2">
              {config.skillGroups.map((group, idx) => (
                <div
                  key={group.id}
                  className={
                    config.skillGroups.length % 2 === 1 && idx === config.skillGroups.length - 1
                      ? 'col-span-2'
                      : undefined
                  }
                >
                  <p className="text-[9.5px] font-semibold" style={{ color: ink }}>
                    {group.title.replace(/^\d+\.\s*/, '')}
                  </p>
                  <p className="mt-0.5 text-[8.8px] leading-[1.5]" style={{ color: body }}>
                    {group.items.join(' · ')}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Education */}
          <div className="print-section">
            <h2
              className="text-[9.5px] font-semibold tracking-[0.14em] uppercase mb-1.5 pb-1 border-b"
              style={{ color: muted, borderColor: line, fontFamily: monoFont }}
            >
              05 / Education
            </h2>
            <div className="space-y-1.5">
              {config.education.map((edu) => (
                <div key={edu.id} className="flex justify-between items-baseline gap-2">
                  <p className="text-[10px] font-semibold" style={{ color: ink }}>
                    {edu.institution} — <span className="font-normal">{edu.degree}</span>
                  </p>
                  <span className="text-[9px] whitespace-nowrap" style={{ color: muted }}>
                    {[edu.period, edu.location].filter(Boolean).join(' · ')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer note */}
        <div
          className="pt-2.5 border-t flex justify-between items-center text-[8.5px] tracking-wide"
          style={{ borderColor: line, color: muted }}
        >
          <span>{config.fullName.toUpperCase()} · RESUME</span>
          <span>{config.email}</span>
        </div>
      </div>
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
      subtitle={`${config.role} · ${config.location}`}
      maxWidth="max-w-[740px]"
      onClose={onClose}
    >
      <div className="space-y-8">
        <div
          className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <div>
            <p className="text-[14px]" style={{ color: 'var(--text-secondary)' }}>
              {config.email} <span aria-hidden="true">·</span> {config.location}
            </p>
          </div>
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

        <div>
          <h3 className="font-display text-[14px] font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
            Summary
          </h3>
          <p className="text-[14.5px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {config.resumeSummary}
          </p>
        </div>

        <div>
          <h3 className="font-display text-[14px] font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
            Experience
          </h3>
          <div className="space-y-4">
            {config.experience.map((exp) => (
              <div
                key={exp.id}
                className="pb-4 border-b last:border-b-0"
                style={{ borderColor: 'var(--border-hairline)' }}
              >
                <div className="flex flex-wrap justify-between gap-2">
                  <h4 className="font-semibold text-[14.5px]" style={{ color: 'var(--text-primary)' }}>
                    {exp.role} · {exp.company}
                  </h4>
                  <span className="text-[12.5px] font-mono-tabular" style={{ color: 'var(--text-muted)' }}>
                    {exp.period}
                  </span>
                </div>
                <p className="mt-1 text-[13.5px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {exp.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-display text-[14px] font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
            Selected Projects
          </h3>
          <div className="space-y-2.5">
            {config.projects.slice(0, 4).map((p) => (
              <div key={p.id} className="flex flex-wrap items-baseline justify-between gap-2 text-[13.5px]">
                <span style={{ color: 'var(--text-primary)' }}>
                  <strong>{p.title}</strong> — {p.tagline}
                </span>
                <span className="font-mono-tabular text-[12px]" style={{ color: 'var(--text-muted)' }}>
                  {p.year}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-display text-[14px] font-semibold mb-2.5" style={{ color: 'var(--text-primary)' }}>
            Skills
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px]">
            {config.skillGroups.map((group, idx) => (
              <div
                key={group.id}
                className={
                  config.skillGroups.length % 2 === 1 && idx === config.skillGroups.length - 1
                    ? 'sm:col-span-2'
                    : undefined
                }
              >
                <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {group.title.replace(/^\d+\.\s*/, '')}
                </p>
                <p style={{ color: 'var(--text-secondary)' }}>{group.items.join(' · ')}</p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-display text-[14px] font-semibold mb-2.5" style={{ color: 'var(--text-primary)' }}>
            Education
          </h3>
          <div className="space-y-3">
            {config.education.map((edu) => (
              <div key={edu.id} className="flex flex-wrap justify-between gap-2 text-[14px]">
                <div>
                  <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {edu.institution}
                  </p>
                  <p style={{ color: 'var(--text-secondary)' }}>
                    {[edu.degree, edu.location].filter(Boolean).join(' · ')}
                  </p>
                </div>
                {edu.period && (
                  <span className="text-[12.5px] font-mono-tabular" style={{ color: 'var(--text-muted)' }}>
                    {edu.period}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </ModalShell>
  );
}

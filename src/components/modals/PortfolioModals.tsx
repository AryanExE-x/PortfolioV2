import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Github,
  Globe,
  Linkedin,
  Mail,
  MapPin,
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
    config.socials.find((s) => s.id === 'linkedin')?.url || 'https://www.linkedin.com/';
  const githubUrl =
    config.socials.find((s) => s.id === 'github')?.url || 'https://github.com/AryanExE-x';
  const portfolioUrl = 'https://aryannn.vercel.app';
  const formattedLocation = config.location.replace(/\s*·\s*/g, ', ');

  const resumeProjects = config.projects.slice(0, 4).map((project, idx) => {
    const hasRealLiveUrl =
      Boolean(project.liveUrl) && !project.liveUrl.includes('example.com');
    const bulletLimit = idx < 2 ? 3 : 2;
    const bullets =
      project.highlights.length > 0
        ? project.highlights.slice(0, bulletLimit)
        : [project.summary];
    return { project, hasRealLiveUrl, bullets };
  });

  return (
    <div className={`resume-latex-sheet ${className}`}>
      {/* Centered Name & Contact Row */}
      <header className="print-section text-center mb-[8.5pt]">
        <h1 className="resume-latex-name text-[24pt] font-normal leading-[1.06]">
          {config.fullName}
        </h1>
        <div className="mt-[3.5pt] flex flex-wrap items-center justify-center gap-x-[4.5pt] gap-y-[2pt] text-[9pt] font-normal leading-[1.2] text-[#000000]">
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
      <section className="print-section mb-[7.5pt]">
        <h2 className="resume-latex-heading text-[11.2pt] mb-[3.5pt]">Summary</h2>
        <p className="text-[9pt] font-normal leading-[1.3] text-[#000000]">{config.resumeSummary}</p>
      </section>

      {/* Experience */}
      <section className="print-section mb-[7.5pt]">
        <h2 className="resume-latex-heading text-[11.2pt] mb-[4pt]">Experience</h2>
        <div className="space-y-[5.5pt]">
          {config.experience.map((exp) => (
            <div key={exp.id}>
              <div className="flex items-baseline justify-between gap-4">
                <p className="text-[9.2pt] font-bold leading-[1.18] text-[#000000]">
                  {exp.company}
                </p>
                <p className="text-[9pt] font-bold leading-[1.18] text-[#000000] whitespace-nowrap">
                  {exp.period}
                </p>
              </div>
              <div className="flex items-baseline justify-between gap-4 mt-[0.5pt]">
                <p className="text-[8.9pt] italic font-normal leading-[1.18] text-[#000000]">
                  {exp.role}
                </p>
                <p className="text-[8.9pt] italic font-normal leading-[1.18] text-[#000000] text-right">
                  {exp.location}
                </p>
              </div>
              <ul className="mt-[2pt] pl-[12.5pt] list-disc marker:text-[#000000] space-y-[1.2pt] text-[8.95pt] font-normal leading-[1.26] text-[#000000]">
                <li>{exp.description}</li>
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Projects */}
      <section className="print-section mb-[7.5pt]">
        <h2 className="resume-latex-heading text-[11.2pt] mb-[4pt]">Projects</h2>
        <div className="space-y-[6pt]">
          {resumeProjects.map(({ project, hasRealLiveUrl, bullets }) => (
            <div key={project.id}>
              <div className="flex items-baseline justify-between gap-4">
                <p className="text-[9.2pt] font-bold leading-[1.18] text-[#000000]">
                  {project.title}
                  <span className="font-normal"> — </span>
                  <span className="font-bold">{project.category}</span>
                </p>
                <div className="flex items-center gap-[4pt] text-[8.9pt] leading-[1.18] text-[#000000] whitespace-nowrap">
                  {hasRealLiveUrl ? (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Live
                    </a>
                  ) : (
                    <span className="font-normal">{project.year}</span>
                  )}
                </div>
              </div>
              <p className="mt-[0.5pt] text-[8.85pt] italic font-normal leading-[1.18] text-[#000000]">
                {project.stack.join(', ')}
              </p>
              <ul className="mt-[2pt] pl-[12.5pt] list-disc marker:text-[#000000] space-y-[1.2pt] text-[8.9pt] font-normal leading-[1.25] text-[#000000]">
                {bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Education */}
      <section className="print-section mb-[7.5pt]">
        <h2 className="resume-latex-heading text-[11.2pt] mb-[4pt]">Education</h2>
        <div className="space-y-[4.5pt]">
          {config.education.map((edu) => (
            <div key={edu.id}>
              <div className="flex items-baseline justify-between gap-4">
                <p className="text-[9.2pt] font-bold leading-[1.18] text-[#000000]">
                  {edu.institution}
                </p>
                <p className="text-[9pt] font-bold leading-[1.18] text-[#000000] whitespace-nowrap">
                  {edu.location.replace('-', ', ')}
                </p>
              </div>
              <div className="flex items-baseline justify-between gap-4 mt-[0.5pt]">
                <p className="text-[8.9pt] italic font-normal leading-[1.18] text-[#000000]">
                  {edu.degree.replace(/\s*·\s*/g, ' in ')}
                </p>
                {edu.period && (
                  <p className="text-[8.9pt] italic font-normal leading-[1.18] text-[#000000] whitespace-nowrap">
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
        <h2 className="resume-latex-heading text-[11.2pt] mb-[3.5pt]">Technical Skills</h2>
        <div className="space-y-[1.8pt] text-[8.95pt] leading-[1.26] text-[#000000]">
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

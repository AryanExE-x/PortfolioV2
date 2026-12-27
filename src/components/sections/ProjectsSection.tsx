import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { ProjectItem } from '../../types/portfolio';
import { ProjectSketchArt } from './ProjectSketchArt';

interface ProjectsSectionProps {
  projects: ProjectItem[];
  onSelectProject: (project: ProjectItem) => void;
  onViewAll: () => void;
}

export function ProjectsSection({
  projects,
  onSelectProject,
  onViewAll,
}: ProjectsSectionProps) {
  const featured = projects.filter((p) => p.featured);
  const displayProjects = featured.length > 0 ? featured : projects.slice(0, 4);

  return (
    <section id="projects" className="px-5 sm:px-10 py-12 scroll-mt-20">
      <div className="flex items-baseline justify-between gap-4 mb-8">
        <h2
          className="font-display text-[22px] sm:text-[24px] font-semibold tracking-tight"
          style={{ color: 'var(--text-primary)' }}
        >
          Projects
        </h2>
        <button
          type="button"
          onClick={onViewAll}
          className="inline-flex items-center gap-1 text-[13.5px] font-medium cursor-pointer transition-colors hover:text-[var(--text-primary)] whitespace-nowrap"
          style={{ color: 'var(--text-secondary)' }}
        >
          <span>View all</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-9">
        {displayProjects.map((project, idx) => {
          const isHeroCard =
            (displayProjects.length === 5 && project.id === 'after') ||
            (displayProjects.length % 2 === 1 &&
              displayProjects.length !== 5 &&
              idx === displayProjects.length - 1);
          return (
          <article
            key={project.id}
            className={`sketchy-card group flex flex-col p-3.5 sm:p-4 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 ${isHeroCard ? 'md:col-span-2' : ''}`}
          >
            {(project.topPick || project.id === 'memoport') && (
              <div
                className="pointer-events-none absolute -top-6 -left-2 z-20 inline-flex flex-col items-center -rotate-[11deg] select-none"
                aria-label="Top project"
              >
                <svg
                  viewBox="0 0 100 84"
                  className="w-[34px] h-[29px] drop-shadow-[0_3px_10px_rgba(245,158,11,0.42)]"
                  fill="none"
                  aria-hidden="true"
                >
                  {/* Golden crown body */}
                  <path
                    d="M14 68 L10 30 L32 45 L50 18 L68 45 L90 30 L86 68 Z"
                    fill="#FCD34D"
                  />
                  {/* Left soft highlight facet */}
                  <path
                    d="M14 68 L10 30 L21 37 L24 68 Z"
                    fill="#FDE68A"
                    opacity="0.85"
                  />
                  <path
                    d="M32 45 L50 18 L43 44 L34 50 Z"
                    fill="#FDE68A"
                    opacity="0.7"
                  />
                  {/* Right subtle shade facet */}
                  <path
                    d="M86 68 L90 30 L79 37 L76 68 Z"
                    fill="#D97706"
                    opacity="0.28"
                  />
                  <path
                    d="M50 18 L68 45 L66 68 L52 68 Z"
                    fill="#F59E0B"
                    opacity="0.22"
                  />
                  {/* Bottom rounded amber base band */}
                  <rect x="9" y="64" width="82" height="16" rx="8" fill="#F59E0B" />
                  <path
                    d="M17 64 H32 C26 64 22 68 22 72 C22 75 24 78 27 80 H17 A8 8 0 0 1 17 64 Z"
                    fill="#FBBF24"
                    opacity="0.85"
                  />
                  <path
                    d="M44 72 H83 C83 76.4 79.4 80 75 80 H40 C40 75.6 41.8 72 44 72 Z"
                    fill="#D97706"
                    opacity="0.45"
                  />
                  {/* Three glossy amber crown balls */}
                  <circle cx="10" cy="27" r="10.5" fill="#FFA000" />
                  <path
                    d="M5.2 26.5 A5.8 5.8 0 0 1 10.6 20.8"
                    stroke="#FFFFFF"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                  />
                  <circle cx="50" cy="12" r="11" fill="#FFA000" />
                  <path
                    d="M45 11.4 A6 6 0 0 1 50.8 5.4"
                    stroke="#FFFFFF"
                    strokeWidth="3.4"
                    strokeLinecap="round"
                  />
                  <circle cx="90" cy="27" r="10.5" fill="#FFA000" />
                  <path
                    d="M85.2 26.5 A5.8 5.8 0 0 1 90.6 20.8"
                    stroke="#FFFFFF"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                  />
                </svg>
                <span className="-mt-[1px] inline-flex items-center px-1.5 py-[3px] rounded-[5px] border border-amber-500/50 dark:border-amber-400/55 bg-amber-50 dark:bg-[#191408] text-amber-700 dark:text-amber-300 font-tile text-[9.5px] tracking-[0.11em] leading-none shadow-[0_2px_10px_rgba(245,158,11,0.22)]">
                  TOP
                </span>
              </div>
            )}
            <button
              type="button"
              onClick={() => onSelectProject(project)}
              aria-label={`Read the ${project.title} case study`}
              className={`sketch-art-frame w-full text-left cursor-pointer ${isHeroCard ? 'aspect-[16/10] md:aspect-[21/9]' : 'aspect-[16/10]'}`}
            >
              <ProjectSketchArt project={project} />
            </button>

            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 px-0.5">
              <h3 className="font-display text-[17px] font-semibold tracking-tight flex flex-wrap items-center gap-2 min-w-0">
                {project.liveUrl ? (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 transition-opacity hover:opacity-80 min-w-0"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {!project.liveUrl.includes('example.com') && (
                      <span
                        className="w-2 h-2 rounded-full bg-emerald-500 shrink-0 shadow-[0_0_8px_rgba(16,185,129,0.65)]"
                        aria-hidden="true"
                      />
                    )}
                    <span className="truncate">{project.title}</span>
                    {!project.liveUrl.includes('example.com') ? (
                      <span className="inline-flex items-center gap-1 px-2 py-[3.5px] rounded-[5px] border border-emerald-500/35 bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 font-tile text-[10px] leading-none shrink-0">
                        <span>LIVE</span>
                        <ArrowUpRight className="w-2.5 h-2.5 stroke-[2.4]" aria-hidden="true" />
                      </span>
                    ) : (
                      <ArrowUpRight className="w-3.5 h-3.5 opacity-60 shrink-0" />
                    )}
                  </a>
                ) : project.repoUrl ? (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 transition-opacity hover:opacity-80 min-w-0"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    <span className="truncate">{project.title}</span>
                    <span className="inline-flex items-center gap-1 px-2 py-[3.5px] rounded-[5px] border border-zinc-500/35 dark:border-zinc-400/30 bg-zinc-500/10 dark:bg-zinc-400/12 text-zinc-700 dark:text-zinc-300 font-tile text-[10px] leading-none shrink-0">
                      <span>REPO</span>
                      <ArrowUpRight className="w-2.5 h-2.5 stroke-[2.4]" aria-hidden="true" />
                    </span>
                  </a>
                ) : project.inProgress ? (
                  <button
                    type="button"
                    onClick={() => onSelectProject(project)}
                    className="inline-flex items-center gap-2 cursor-pointer transition-opacity hover:opacity-80 min-w-0"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    <span className="relative flex w-2 h-2 shrink-0" aria-hidden="true">
                      <span className="motion-safe:animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                      <span className="motion-safe:animate-pulse relative inline-flex rounded-full w-2 h-2 bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.85)]" />
                    </span>
                    <span className="truncate">{project.title}</span>
                    <span className="inline-flex items-center px-2 py-[3.5px] rounded-[5px] border border-amber-500/45 bg-amber-500/12 text-amber-700 dark:text-amber-300 font-tile text-[10px] leading-none whitespace-nowrap shrink-0">
                      {project.statusLabel || 'In Progress'}
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onSelectProject(project)}
                    className="inline-flex items-center gap-1 cursor-pointer transition-opacity hover:opacity-75"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    <span>{project.title}</span>
                  </button>
                )}
              </h3>

              <button
                type="button"
                onClick={() => onSelectProject(project)}
                className="inline-flex items-center gap-1 text-[13px] font-medium cursor-pointer transition-colors hover:text-[var(--text-primary)] whitespace-nowrap shrink-0"
                style={{ color: 'var(--text-muted)' }}
              >
                <span>Case study</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
              </button>
            </div>

            <p className="mt-1 px-0.5 pb-1 text-[13.5px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {project.tagline}
            </p>
          </article>
          );
        })}
      </div>
    </section>
  );
}

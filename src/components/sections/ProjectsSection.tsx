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
      <div className="flex items-baseline justify-between gap-4 mb-6">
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
        {displayProjects.map((project) => (
          <article
            key={project.id}
            className="sketchy-card group flex flex-col p-3.5 sm:p-4 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5"
          >
            <button
              type="button"
              onClick={() => onSelectProject(project)}
              aria-label={`Read the ${project.title} case study`}
              className="sketch-art-frame w-full aspect-[16/10] text-left cursor-pointer"
            >
              <ProjectSketchArt project={project} />
            </button>

            <div className="mt-3.5 flex items-baseline justify-between gap-3 px-0.5">
              <h3 className="font-display text-[17px] font-semibold tracking-tight">
                {project.liveUrl ? (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 transition-opacity hover:opacity-75"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    <span>{project.title}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
                  </a>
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
        ))}
      </div>
    </section>
  );
}

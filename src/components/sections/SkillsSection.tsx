import type { SkillGroup } from '../../types/portfolio';

interface SkillsSectionProps {
  skillGroups: SkillGroup[];
}

export function SkillsSection({ skillGroups }: SkillsSectionProps) {
  return (
    <section id="skills" className="px-5 sm:px-10 py-12 scroll-mt-20">
      <div className="mb-7">
        <h2
          className="font-display text-[22px] sm:text-[24px] font-semibold tracking-tight"
          style={{ color: 'var(--text-primary)' }}
        >
          Skills
        </h2>
        <p className="mt-1.5 text-[14px]" style={{ color: 'var(--text-muted)' }}>
          Core technologies, design craft, and engineering stack I work with daily.
        </p>
      </div>

      <div
        className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8 border-t pt-8"
        style={{ borderColor: 'var(--border-hairline)' }}
      >
        {skillGroups.map((group, groupIdx) => {
          const isOrphanLast =
            skillGroups.length % 2 === 1 && groupIdx === skillGroups.length - 1;
          return (
            <div
              key={group.id}
              className={`min-w-0 pb-6 border-b ${isOrphanLast ? 'md:col-span-2' : ''}`}
              style={{ borderColor: 'var(--border-hairline)' }}
            >
            <h3
              className="font-display text-[15px] font-semibold tracking-tight mb-3"
              style={{ color: 'var(--text-primary)' }}
            >
              {group.title}
            </h3>

            <p
              className="flex flex-wrap items-baseline gap-x-2 gap-y-1.5 text-[14.5px] leading-[1.7]"
              style={{ color: 'var(--text-secondary)' }}
            >
              {group.items.map((item, idx) => (
                <span key={item} className="inline-flex items-baseline gap-2">
                  <span>{item}</span>
                  {idx < group.items.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="opacity-40 select-none"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      ·
                    </span>
                  )}
                </span>
              ))}
            </p>
          </div>
          );
        })}
      </div>
    </section>
  );
}

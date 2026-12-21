import { ArrowRight, ArrowUpRight, FileText } from 'lucide-react';
import type { ResearchItem } from '../../types/portfolio';
import { ResearchSketchArt } from './ProjectSketchArt';

interface ResearchSectionProps {
  items: ResearchItem[];
  onSelectResearch: (item: ResearchItem) => void;
  onOpenPdf: (item: ResearchItem) => void;
}

export function ResearchSection({ items, onSelectResearch, onOpenPdf }: ResearchSectionProps) {
  if (items.length === 0) return null;

  return (
    <section id="research" className="px-5 sm:px-10 py-12 scroll-mt-20">
      <div className="flex items-baseline justify-between gap-4 mb-8">
        <h2
          className="font-display text-[22px] sm:text-[24px] font-semibold tracking-tight"
          style={{ color: 'var(--text-primary)' }}
        >
          My Research
        </h2>
        <span
          className="font-mono-tabular text-[12px] tracking-[0.02em] whitespace-nowrap"
          style={{ color: 'var(--text-muted)' }}
        >
          {items.length} {items.length === 1 ? 'report' : 'reports'}
        </span>
      </div>

      <div className={items.length === 1 ? 'grid grid-cols-1 gap-6' : 'grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-9'}>
        {items.map((item) => {
          const isSingle = items.length === 1;
          return (
            <article
              key={item.id}
              className={`sketchy-card group flex flex-col p-3.5 sm:p-4 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 ${
                isSingle ? 'md:grid md:grid-cols-[minmax(0,1.02fr)_minmax(0,1fr)] md:gap-6 md:items-center' : ''
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectResearch(item)}
                aria-label={`Read the ${item.title} research overview`}
                className="sketch-art-frame w-full aspect-[16/10] text-left cursor-pointer"
              >
                <ResearchSketchArt alt={item.imageAlt} />
              </button>

              <div className={`flex flex-col ${isSingle ? 'mt-4 md:mt-0 px-0.5 md:pr-2' : 'mt-3.5 px-0.5'}`}>
                <p
                  className="font-mono-tabular text-[11.5px] leading-snug"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {item.institution} <span aria-hidden="true">·</span> {item.period}
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-[18px] sm:text-[19px] font-semibold tracking-tight leading-snug">
                    <button
                      type="button"
                      onClick={() => onSelectResearch(item)}
                      className="text-left cursor-pointer transition-opacity hover:opacity-80"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {item.title}
                    </button>
                  </h3>

                  {(item.repoUrl || item.pdfUrl) && (
                    <div className="inline-flex items-center gap-1.5 shrink-0">
                      {item.repoUrl && (
                        <a
                          href={item.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2 py-[3.5px] rounded-[5px] border border-zinc-500/35 dark:border-zinc-400/30 bg-zinc-500/10 dark:bg-zinc-400/12 text-zinc-700 dark:text-zinc-300 font-tile text-[10px] leading-none shrink-0 transition-opacity hover:opacity-80"
                        >
                          <span>REPO</span>
                          <ArrowUpRight className="w-2.5 h-2.5 stroke-[2.4]" aria-hidden="true" />
                        </a>
                      )}

                      {item.pdfUrl && (
                        <button
                          type="button"
                          onClick={() => onOpenPdf(item)}
                          className="inline-flex items-center gap-1 px-2 py-[3.5px] rounded-[5px] border font-tile text-[10px] leading-none shrink-0 cursor-pointer transition-opacity hover:opacity-80"
                          style={{
                            backgroundColor: 'var(--bg-subtle)',
                            borderColor: 'var(--border-strong)',
                            color: 'var(--text-primary)',
                          }}
                        >
                          <span>PDF</span>
                          <FileText className="w-2.5 h-2.5 stroke-[2.2]" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <p
                  className="mt-1.5 text-[13.5px] leading-relaxed"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {item.tagline}
                </p>

                <p
                  className="mt-2.5 font-mono-tabular text-[11.5px] leading-relaxed"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {item.tools.slice(0, 5).join(' · ')}
                </p>

                <div
                  className="mt-4 pt-3.5 border-t flex flex-wrap items-center justify-between gap-x-4 gap-y-2"
                  style={{ borderColor: 'var(--border-hairline)' }}
                >
                  <button
                    type="button"
                    onClick={() => onSelectResearch(item)}
                    className="inline-flex items-center gap-1.5 text-[13.5px] font-medium cursor-pointer transition-colors hover:text-[var(--text-primary)] whitespace-nowrap"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    <span>Read overview</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                  </button>

                  {item.pdfUrl && (
                    <button
                      type="button"
                      onClick={() => onOpenPdf(item)}
                      className="inline-flex items-center gap-1.5 text-[13px] font-medium cursor-pointer transition-colors hover:text-[var(--text-primary)] whitespace-nowrap"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        Paper PDF{item.pdfPages ? ` (${item.pdfPages}p)` : ''}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

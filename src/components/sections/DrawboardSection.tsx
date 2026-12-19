import { useState } from 'react';
import { Pause, Play } from 'lucide-react';
import type { DrawboardEntry } from '../../types/portfolio';

interface DrawboardSectionProps {
  entries: DrawboardEntry[];
  loading: boolean;
  loadError: boolean;
  onOpenDraw: () => void;
  onOpenGallery: () => void;
}

export function DrawingPreview({ entry }: { entry: DrawboardEntry }) {
  return (
    <img
      src={entry.dataUrl}
      alt={`Sketch by ${entry.author}`}
      referrerPolicy="no-referrer"
      className="w-full h-full object-contain bg-[#f7f4ee]"
    />
  );
}

export function DrawboardSection({
  entries,
  loading,
  loadError,
  onOpenDraw,
  onOpenGallery,
}: DrawboardSectionProps) {
  const [paused, setPaused] = useState(false);
  // A loop needs a full row of sketches before the first one repeats.
  const scrolls = entries.length >= 5;
  const cards = scrolls ? [...entries, ...entries] : entries;

  return (
    <section
      id="drawboard"
      className="py-12 border-t scroll-mt-20"
      style={{ borderColor: 'var(--border-hairline)' }}
    >
      <div className="px-5 sm:px-10 flex items-baseline justify-between gap-4 mb-6">
        <h2
          className="text-[14px] font-medium"
          style={{ color: 'var(--text-secondary)' }}
        >
          Drawboard · Leave a Memory
        </h2>

        <div className="flex items-center gap-4 text-[13.5px]">
          <button
            type="button"
            onClick={onOpenDraw}
            className="font-semibold cursor-pointer transition-opacity hover:opacity-75 whitespace-nowrap"
            style={{ color: 'var(--text-primary)' }}
          >
            Draw one
          </button>
          <button
            type="button"
            onClick={onOpenGallery}
            className="cursor-pointer transition-colors hover:text-[var(--text-primary)] whitespace-nowrap"
            style={{ color: 'var(--text-muted)' }}
          >
            View gallery
          </button>
        </div>
      </div>

      {entries.length === 0 ? (
        <p className="px-5 sm:px-10 text-[13px]" style={{ color: 'var(--text-muted)' }} role="status">
          {loading ? 'Loading sketches…' : loadError ? 'Couldn’t load sketches. Open the gallery to retry.' : 'Be the first to draw something.'}
        </p>
      ) : (
        <div className={`marquee-wrap relative w-full overflow-hidden ${paused ? 'marquee-paused' : ''}`}>
          <div className={scrolls
            ? 'marquee-track animate-marquee-slow flex w-max gap-4 pr-4'
            : 'flex flex-wrap gap-4 px-5 sm:px-10'
          }>
            {cards.map((entry, idx) => (
              <button
                key={`${entry.id}-${idx}`}
                type="button"
                onClick={onOpenGallery}
                aria-hidden={idx >= entries.length}
                tabIndex={idx >= entries.length ? -1 : 0}
                className={`w-[186px] shrink-0 text-left cursor-pointer group ${scrolls ? '' : 'max-w-[calc(50%-0.5rem)]'}`}
              >
                <div
                  className="w-full aspect-[186/106] rounded-xl overflow-hidden border transition-transform duration-200 group-hover:-translate-y-0.5"
                  style={{ borderColor: 'var(--border-hairline)' }}
                >
                  <DrawingPreview entry={entry} />
                </div>
                <p className="mt-2 text-[12px] truncate" style={{ color: 'var(--text-muted)' }}>
                  {entry.author}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}

      {scrolls && (
        <div className="px-5 sm:px-10 mt-5">
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="inline-flex items-center gap-1.5 text-[12.5px] cursor-pointer transition-colors hover:text-[var(--text-primary)]"
            style={{ color: 'var(--text-muted)' }}
          >
            {paused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
            <span>{paused ? 'Resume gallery' : 'Pause gallery'}</span>
          </button>
        </div>
      )}
    </section>
  );
}

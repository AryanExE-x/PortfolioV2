import { useEffect, useMemo, useRef, useState } from 'react';
import { CornerDownLeft, Search, X } from 'lucide-react';
import type { PortfolioConfig, SearchEntry } from '../../types/portfolio';
import { buildSearchEntries, filterSearchEntries } from '../../utils/portfolioLogic';

interface SearchPaletteProps {
  open: boolean;
  config: PortfolioConfig;
  onClose: () => void;
  onSelectEntry: (entry: SearchEntry) => void;
}

export function SearchPalette({
  open,
  config,
  onClose,
  onSelectEntry,
}: SearchPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const allEntries = useMemo(() => buildSearchEntries(config), [config]);
  const results = useMemo(
    () => filterSearchEntries(allEntries, query),
    [allEntries, query]
  );

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (results.length ? (prev + 1) % results.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          results.length ? (prev - 1 + results.length) % results.length : 0
        );
      } else if (e.key === 'Enter' && results[activeIndex]) {
        e.preventDefault();
        onSelectEntry(results[activeIndex]);
        onClose();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, results, activeIndex, onClose, onSelectEntry]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center pt-[12vh] px-4 bg-black/65 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search portfolio"
        className="animate-dialog-in w-full max-w-[540px] rounded-2xl border overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderColor: 'var(--border-strong)',
          boxShadow: 'var(--shadow-elevated)',
        }}
      >
        <div
          className="px-5 pt-4 pb-3 flex items-center justify-between"
        >
          <h2 className="font-display text-[17px] font-semibold" style={{ color: 'var(--text-primary)' }}>
            Search
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer transition-colors hover:border-[var(--border-strong)]"
            style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 pb-3">
          <div className="relative">
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none"
              style={{ color: 'var(--text-muted)' }}
            />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search the portfolio"
              aria-label="Search the portfolio"
              className="w-full h-11 pl-10 pr-4 rounded-xl border text-[14px] outline-none transition-colors focus:border-[var(--text-primary)]"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            />
          </div>
        </div>

        <div className="max-h-[52vh] overflow-y-auto px-2.5 pb-3">
          {results.length === 0 ? (
            <p className="px-3 py-8 text-center text-[13.5px]" style={{ color: 'var(--text-muted)' }}>
              No matching sections, projects, or actions for &ldquo;{query}&rdquo;.
            </p>
          ) : (
            <ul role="listbox" className="space-y-0.5">
              {results.map((entry, idx) => {
                const active = idx === activeIndex;
                return (
                  <li key={entry.id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={active}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => {
                        onSelectEntry(entry);
                        onClose();
                      }}
                      className={`w-full px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-3 text-left cursor-pointer transition-colors ${
                        active ? 'bg-black/6 dark:bg-white/10' : 'hover:bg-black/5 dark:hover:bg-white/5'
                      }`}
                    >
                      <div className="min-w-0">
                        <p
                          className="text-[14px] font-medium truncate"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {entry.label}
                        </p>
                        {query.trim() && (
                          <p
                            className="text-[12px] truncate mt-0.5"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            {entry.subtitle}
                          </p>
                        )}
                      </div>
                      <span
                        className="text-[11.5px] shrink-0 flex items-center gap-1"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        {active && <CornerDownLeft className="w-3 h-3" style={{ color: 'var(--text-primary)' }} />}
                        <span>{entry.group}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

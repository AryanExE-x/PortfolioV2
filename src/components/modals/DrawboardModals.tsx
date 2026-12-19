import { useEffect, useRef, useState } from 'react';
import { Eraser, Undo2, X } from 'lucide-react';
import type { DrawboardEntry, DrawingStroke } from '../../types/portfolio';
import { sanitizeAuthorName } from '../../utils/portfolioLogic';
import { database } from '../../services/drawboardStorage';
import { createSubmissionId } from '../../utils/submissionId';
import { DrawingPreview } from '../sections/DrawboardSection';

const BRUSH_COLORS = ['#111827', '#2563eb', '#dc2626', '#059669', '#d97706'];

export function DrawCanvasModal({
  open,
  onClose,
  onSubmitDrawing,
}: {
  open: boolean;
  onClose: () => void;
  onSubmitDrawing: (entry: DrawboardEntry) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [strokes, setStrokes] = useState<DrawingStroke[]>([]);
  const [currentStroke, setCurrentStroke] = useState<DrawingStroke | null>(null);
  const [color, setColor] = useState(BRUSH_COLORS[0]);
  const [width, setWidth] = useState(3);
  const [author, setAuthor] = useState('');
  const [error, setError] = useState('');
  const [posting, setPosting] = useState(false);
  const pendingId = useRef<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setStrokes([]);
    setCurrentStroke(null);
    setAuthor('');
    setError('');
    pendingId.current = null;
  }, [open]);

  useEffect(() => {
    if (!open || posting) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose, posting]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#f7f4ee';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const all = currentStroke ? [...strokes, currentStroke] : strokes;
    for (const s of all) {
      if (s.points.length === 0) continue;
      ctx.strokeStyle = s.color;
      ctx.fillStyle = s.color;
      ctx.lineWidth = s.width;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (s.points.length === 1) {
        ctx.beginPath();
        ctx.arc(s.points[0].x, s.points[0].y, s.width / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        s.points.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.stroke();
      }
    }
  }, [strokes, currentStroke, open]);

  if (!open) return null;

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = e.currentTarget.width / rect.width;
    const scaleY = e.currentTarget.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (posting) return;
    pendingId.current = null;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setError('');
    setCurrentStroke({ points: [getPoint(e)], color, width });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!currentStroke) return;
    const pt = getPoint(e);
    setCurrentStroke((prev) =>
      prev ? { ...prev, points: [...prev.points, pt] } : null
    );
  };

  const handlePointerUp = () => {
    if (!currentStroke) return;
    setStrokes((prev) => [...prev, currentStroke]);
    setCurrentStroke(null);
  };

  const handlePost = async () => {
    if (posting || !canvasRef.current) return;
    if (strokes.length === 0) {
      setError('Draw at least one stroke before posting.');
      return;
    }
    setPosting(true);
    setError('');
    try {
      pendingId.current ??= createSubmissionId();
      const entry = await database.postDrawing(
        pendingId.current, sanitizeAuthorName(author), canvasRef.current.toDataURL('image/png')
      );
      onSubmitDrawing(entry);
      onClose();
    } catch {
      setError('Couldn’t post your sketch. It’s still here. Please try again.');
    } finally {
      setPosting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/72 backdrop-blur-md"
      onMouseDown={(e) => {
        if (!posting && e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Draw on Drawboard"
        className="animate-dialog-in w-full max-w-[580px] max-h-[94dvh] overflow-y-auto rounded-2xl border p-6"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderColor: 'var(--border-strong)',
          boxShadow: 'var(--shadow-elevated)',
        }}
      >
        <div className="flex items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="font-display text-[19px] font-semibold" style={{ color: 'var(--text-primary)' }}>
              Drawboard
            </h2>
            <p className="text-[13px]" style={{ color: 'var(--text-muted)' }}>
              Your sketch and display name will be public.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={posting}
            aria-label="Close drawing studio"
            className="w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer"
            style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <canvas
          ref={canvasRef}
          width={520}
          height={280}
          data-testid="drawboard-canvas"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="w-full aspect-[520/280] rounded-xl border touch-none cursor-crosshair bg-[#f7f4ee]"
          style={{ borderColor: 'var(--border-strong)' }}
        />

        {error && <p role="alert" className="mt-2 text-[12.5px] text-rose-500">{error}</p>}

        {/* Brush controls */}
        <fieldset disabled={posting} className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {BRUSH_COLORS.map((swatch) => (
              <button
                key={swatch}
                type="button"
                aria-label={`Select brush color ${swatch}`}
                onClick={() => setColor(swatch)}
                className={`w-6 h-6 rounded-full cursor-pointer transition-transform ${
                  color === swatch ? 'scale-115 ring-2 ring-zinc-700 dark:ring-zinc-200 ring-offset-2 ring-offset-[var(--bg-elevated)]' : ''
                }`}
                style={{ backgroundColor: swatch }}
              />
            ))}
            <input
              type="range"
              min={2}
              max={10}
              value={width}
              onChange={(e) => setWidth(Number(e.target.value))}
              aria-label="Brush stroke width"
              className="w-20 ml-2 accent-zinc-900 dark:accent-zinc-100 cursor-pointer"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                pendingId.current = null;
                setStrokes(prev => prev.slice(0, -1));
              }}
              disabled={strokes.length === 0}
              className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border text-[12.5px] cursor-pointer disabled:opacity-40"
              style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
            >
              <Undo2 className="w-3.5 h-3.5" />
              <span>Undo</span>
            </button>
            <button
              type="button"
              onClick={() => setStrokes([])}
              disabled={strokes.length === 0}
              className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border text-[12.5px] cursor-pointer disabled:opacity-40"
              style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
            >
              <Eraser className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          </div>
        </fieldset>

        <div className="mt-5 pt-4 border-t flex flex-col sm:flex-row sm:items-center gap-3" style={{ borderColor: 'var(--border-hairline)' }}>
          <input
            type="text"
            value={author}
            maxLength={28}
            disabled={posting}
            onChange={(e) => {
              pendingId.current = null;
              setAuthor(e.target.value);
            }}
            placeholder="Your name (optional)"
            aria-label="Your name"
            className="flex-1 h-10 px-3.5 rounded-lg border text-[13.5px] bg-transparent outline-none focus:border-[var(--text-primary)]"
            style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-primary)' }}
          />
          <button
            type="button"
            onClick={handlePost}
            disabled={posting || Boolean(currentStroke)}
            className="h-10 px-5 rounded-full text-[13.5px] font-medium cursor-pointer whitespace-nowrap"
            style={{ backgroundColor: 'var(--text-primary)', color: 'var(--bg-canvas)' }}
          >
            {posting ? 'Posting…' : 'Post to gallery'}
          </button>
        </div>
      </div>
    </div>
  );
}

export function DrawGalleryModal({
  open,
  entries,
  onClose,
  onOpenDraw,
  loading,
  loadError,
  hasMore,
  onLoadMore,
}: {
  open: boolean;
  entries: DrawboardEntry[];
  onClose: () => void;
  onOpenDraw: () => void;
  loading: boolean;
  loadError: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/72 backdrop-blur-md"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Drawboard Gallery"
        className="animate-dialog-in w-full max-w-[820px] max-h-[88vh] rounded-2xl border flex flex-col overflow-hidden"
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
          <div>
            <h2 className="font-display text-[19px] font-semibold" style={{ color: 'var(--text-primary)' }}>
              Drawboard Gallery
            </h2>
            <p className="text-[12.5px]" style={{ color: 'var(--text-muted)' }}>
              {loading ? 'Loading sketches…' : `${entries.length} ${entries.length === 1 ? 'sketch' : 'sketches'} shown`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenDraw();
              }}
              className="h-9 px-4 rounded-full text-[13px] font-medium cursor-pointer"
              style={{ backgroundColor: 'var(--text-primary)', color: 'var(--bg-canvas)' }}
            >
              Draw one
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close gallery"
              className="w-9 h-9 rounded-lg border flex items-center justify-center cursor-pointer"
              style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto p-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
          {!loading && !loadError && !hasMore && entries.length === 0 && (
            <p className="col-span-full text-center text-[13px]" style={{ color: 'var(--text-muted)' }}>
              No sketches yet. Be the first to draw something.
            </p>
          )}
          {entries.map((entry) => (
            <div key={entry.id} className="flex flex-col">
              <div
                className="w-full aspect-[260/140] rounded-xl overflow-hidden border"
                style={{ borderColor: 'var(--border-hairline)' }}
              >
                <DrawingPreview entry={entry} />
              </div>
              <div className="mt-2 flex items-center justify-between gap-2">
                <p className="text-[13px] font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                  {entry.author}
                </p>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[11.5px] font-mono-tabular" style={{ color: 'var(--text-muted)' }}>
                    {entry.createdAt}
                  </span>
                </div>
              </div>
            </div>
          ))}
          {!loading && (hasMore || loadError) && (
            <div className="col-span-full text-center text-[13px]">
              {loadError && <p role="alert">Couldn’t load shared sketches.</p>}
              <button type="button" onClick={onLoadMore} className="mt-2 cursor-pointer underline">
                {loadError ? 'Try again' : 'Load older sketches'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

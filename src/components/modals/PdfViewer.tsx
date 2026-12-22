import { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import type { PDFDocumentProxy } from 'pdfjs-dist';

interface PdfViewerProps {
  url: string;
  title: string;
}

interface PdfPageCanvasProps {
  pdf: PDFDocumentProxy;
  pageNumber: number;
  totalPages: number;
  containerWidth: number;
  scrollRoot: HTMLElement | null;
}

function PdfPageCanvas({
  pdf,
  pageNumber,
  totalPages,
  containerWidth,
  scrollRoot,
}: PdfPageCanvasProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [shouldRender, setShouldRender] = useState(pageNumber <= 2);
  const [rendered, setRendered] = useState(false);

  useEffect(() => {
    if (shouldRender || !wrapperRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldRender(true);
          observer.disconnect();
        }
      },
      {
        root: scrollRoot,
        rootMargin: '500px 0px',
      },
    );
    observer.observe(wrapperRef.current);
    return () => observer.disconnect();
  }, [shouldRender, scrollRoot]);

  useEffect(() => {
    if (!shouldRender || !canvasRef.current || containerWidth <= 0) return;

    let cancelled = false;
    let renderTask: { cancel: () => void; promise: Promise<void> } | null = null;

    pdf
      .getPage(pageNumber)
      .then((page) => {
        if (cancelled || !canvasRef.current) return;
        const baseViewport = page.getViewport({ scale: 1 });
        const targetCssWidth = Math.max(240, containerWidth);
        const scale = targetCssWidth / baseViewport.width;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const viewport = page.getViewport({ scale: scale * dpr });

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        canvas.style.width = `${targetCssWidth}px`;
        canvas.style.height = `${Math.floor((baseViewport.height / baseViewport.width) * targetCssWidth)}px`;

        renderTask = page.render({
          canvas,
          canvasContext: ctx,
          viewport,
        });

        return renderTask.promise.then(() => {
          if (!cancelled) setRendered(true);
        });
      })
      .catch((err) => {
        if (!cancelled && err?.name !== 'RenderingCancelledException') {
          setRendered(false);
        }
      });

    return () => {
      cancelled = true;
      renderTask?.cancel();
    };
  }, [pdf, pageNumber, containerWidth, shouldRender]);

  // Approximate A4 aspect ratio before render so scrolling doesn't jump
  const estimatedHeight = Math.round(Math.max(240, containerWidth) * 1.414);

  return (
    <div ref={wrapperRef} className="flex flex-col items-center gap-1.5 w-full">
      <div
        className="relative bg-white rounded-[4px] overflow-hidden shadow-[0_6px_22px_-6px_rgba(0,0,0,0.28)] border border-black/8 dark:border-white/10"
        style={{
          width: containerWidth > 0 ? `${Math.max(240, containerWidth)}px` : '100%',
          minHeight: rendered ? undefined : `${estimatedHeight}px`,
        }}
      >
        <canvas
          ref={canvasRef}
          aria-label={`Page ${pageNumber} of ${totalPages}`}
          className={`block mx-auto transition-opacity duration-200 ${rendered ? 'opacity-100' : 'opacity-0'}`}
        />
        {!rendered && (
          <div className="absolute inset-0 flex items-center justify-center bg-white text-zinc-400">
            <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
          </div>
        )}
      </div>
      <span
        className="font-mono-tabular text-[11px] select-none"
        style={{ color: 'var(--text-muted)' }}
      >
        {pageNumber} / {totalPages}
      </span>
    </div>
  );
}

export function PdfViewer({ url, title }: PdfViewerProps) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [containerWidth, setContainerWidth] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const measure = () => {
      const style = getComputedStyle(el);
      const padX = parseFloat(style.paddingLeft || '0') + parseFloat(style.paddingRight || '0');
      const available = Math.min(780, Math.max(240, el.clientWidth - padX));
      setContainerWidth(Math.floor(available));
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;
    let loadingTask: { destroy: () => Promise<void>; promise: Promise<PDFDocumentProxy> } | null = null;
    setError(null);
    setPdf(null);
    setPageCount(0);

    Promise.all([
      import('pdfjs-dist'),
      import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
    ])
      .then(([pdfjsLib, workerMod]) => {
        if (cancelled) return;
        pdfjsLib.GlobalWorkerOptions.workerSrc = workerMod.default;
        loadingTask = pdfjsLib.getDocument({ url });
        return loadingTask.promise;
      })
      .then((doc) => {
        if (!doc || cancelled) return;
        setPdf(doc);
        setPageCount(doc.numPages);
      })
      .catch(() => {
        if (!cancelled) {
          setError('Unable to preview this PDF right now. You can use the Download PDF button above.');
        }
      });

    return () => {
      cancelled = true;
      loadingTask?.destroy().catch(() => {});
    };
  }, [url]);

  return (
    <div
      ref={scrollContainerRef}
      role="region"
      aria-label={`${title} document viewer`}
      className="w-full h-[65dvh] sm:h-[70dvh] min-h-[300px] max-h-[780px] overflow-y-auto overflow-x-hidden overscroll-contain rounded-lg border px-3 sm:px-6 py-5 sm:py-6 flex flex-col items-center gap-5"
      style={{
        backgroundColor: 'var(--bg-subtle)',
        borderColor: 'var(--border-hairline)',
      }}
    >
      {error ? (
        <div className="my-auto text-center px-6 py-10 max-w-md space-y-2">
          <p className="text-[14px] font-medium" style={{ color: 'var(--text-primary)' }}>
            Preview unavailable
          </p>
          <p className="text-[13px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {error}
          </p>
        </div>
      ) : !pdf ? (
        <div
          className="my-auto flex flex-col items-center gap-3 py-12"
          style={{ color: 'var(--text-muted)' }}
        >
          <Loader2 className="w-6 h-6 animate-spin" aria-hidden="true" />
          <p className="text-[13px] font-medium">Loading PDF pages…</p>
        </div>
      ) : (
        Array.from({ length: pageCount }, (_, idx) => (
          <PdfPageCanvas
            key={`${url}-p${idx + 1}`}
            pdf={pdf}
            pageNumber={idx + 1}
            totalPages={pageCount}
            containerWidth={containerWidth}
            scrollRoot={scrollContainerRef.current}
          />
        ))
      )}
    </div>
  );
}

import { useEffect, useLayoutEffect, useRef } from 'react';
import type { ThemeMode } from '../../types/portfolio';

interface SnowfallOverlayProps {
  theme: ThemeMode;
}

interface Flake {
  x: number;
  y: number;
  r: number;
  speedY: number;
  driftPhase: number;
  driftSpeed: number;
  driftAmp: number;
  bucket: 0 | 1; // 0 = faint, 1 = crisp (batched draw calls for 60fps+ scroll)
}

/**
 * Lightweight full-viewport ambient snowfall.
 * Batches draw calls into 2 opacity layers and caps DPR at 1.25 so scrolling stays silky smooth.
 */
export function SnowfallOverlay({ theme }: SnowfallOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeRef = useRef<ThemeMode>(theme);
  const colorMixRef = useRef(theme === 'dark' ? 1 : 0);
  const renderOnceRef = useRef<(() => void) | null>(null);

  useLayoutEffect(() => {
    themeRef.current = theme;
    if (document.documentElement.classList.contains('vt-active')) {
      colorMixRef.current = theme === 'dark' ? 1 : 0;
      renderOnceRef.current?.();
    }
  }, [theme]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const isCompact = width < 768;
    const count = isCompact
      ? Math.min(26, Math.max(16, Math.round(width / 20)))
      : Math.min(64, Math.max(32, Math.round(width / 26)));
    const flakes: Flake[] = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.9 + Math.random() * 1.25,
      speedY: 16 + Math.random() * 24,
      driftPhase: Math.random() * Math.PI * 2,
      driftSpeed: 0.45 + Math.random() * 0.65,
      driftAmp: 10 + Math.random() * 16,
      bucket: i % 2 === 0 ? 1 : 0,
    }));

    const drawBatch = (mix: number) => {
      const r = Math.round(15 + (248 - 15) * mix);
      const g = Math.round(23 + (250 - 23) * mix);
      const b = Math.round(42 + (252 - 42) * mix);
      const faintAlpha = (0.34 * (mix * 0.88 + (1 - mix) * 0.6)).toFixed(2);
      const crispAlpha = (0.68 * (mix * 0.88 + (1 - mix) * 0.6)).toFixed(2);

      ctx.clearRect(0, 0, width, height);

      for (let bucket = 0; bucket < 2; bucket++) {
        ctx.fillStyle = `rgba(${r},${g},${b},${bucket === 0 ? faintAlpha : crispAlpha})`;
        ctx.beginPath();
        for (let i = 0; i < flakes.length; i++) {
          const f = flakes[i];
          if (f.bucket !== bucket) continue;
          const drawX = f.x + Math.sin(f.driftPhase) * f.driftAmp;
          ctx.moveTo(drawX + f.r, f.y);
          ctx.arc(drawX, f.y, f.r, 0, Math.PI * 2);
        }
        ctx.fill();
      }
    };

    let rafId = 0;
    let lastTime = performance.now();

    const animate = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const targetMix = themeRef.current === 'dark' ? 1 : 0;
      colorMixRef.current += (targetMix - colorMixRef.current) * Math.min(1, dt * 6.5);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.speedY * dt;
        f.driftPhase += f.driftSpeed * dt;
        if (f.y > height + 8) {
          f.y = -8;
          f.x = Math.random() * width;
        }
      }

      drawBatch(colorMixRef.current);
      rafId = window.requestAnimationFrame(animate);
    };

    renderOnceRef.current = () => drawBatch(colorMixRef.current);
    drawBatch(colorMixRef.current);
    rafId = window.requestAnimationFrame(animate);

    return () => {
      renderOnceRef.current = null;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-symbiote-invert="true"
      className="no-print fixed inset-0 z-[15] w-screen h-screen pointer-events-none"
      style={{ willChange: 'transform', transform: 'translateZ(0)' }}
    />
  );
}

import { useEffect, useRef, useState } from 'react';
import type { ThemeMode } from '../../types/portfolio';

interface PremiumCursorProps {
  theme: ThemeMode;
}

const INTERACTIVE_SELECTOR =
  'a, button, input, textarea, select, label, [role="button"], [role="option"], article';

/**
 * Bespoke sculpted monochrome architectural blade cursor with:
 * - Zero-latency precision arrow nib inverted cleanly for dark and light themes
 * - Velocity-reactive micro-tilt while gliding
 * - Soft trailing ambient spotlight glow / shadow halo
 * - Minimal corner-bracket viewfinder cue when hovering interactive controls
 * - Idle-sleeping rAF loop so zero CPU is consumed when the mouse rests
 */
export function PremiumCursor({ theme }: PremiumCursorProps) {
  const [enabled, setEnabled] = useState(false);
  const pointerRef = useRef<HTMLDivElement | null>(null);
  const reticleRef = useRef<HTMLDivElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({
    targetX: -200,
    targetY: -200,
    glowX: -200,
    glowY: -200,
    retX: -200,
    retY: -200,
    lastX: -200,
    tilt: 0,
    visible: false,
    hovering: false,
    pressed: false,
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || prefersReduced) return;

    setEnabled(true);
    document.documentElement.classList.add('has-premium-cursor');

    let rafId = 0;
    let sleeping = true;

    const applyPointer = () => {
      const s = stateRef.current;
      const el = pointerRef.current;
      if (!el) return;
      const scale = s.pressed ? 0.84 : s.hovering ? 1.08 : 1;
      el.style.opacity = s.visible ? '1' : '0';
      el.style.transform = `translate3d(${s.targetX}px, ${s.targetY}px, 0) rotate(${s.tilt.toFixed(2)}deg) scale(${scale})`;
    };

    const tick = () => {
      const s = stateRef.current;
      s.glowX += (s.targetX - s.glowX) * 0.14;
      s.glowY += (s.targetY - s.glowY) * 0.14;
      s.retX += (s.targetX - s.retX) * 0.28;
      s.retY += (s.targetY - s.retY) * 0.28;
      s.tilt *= 0.84;

      if (Math.abs(s.tilt) < 0.08) s.tilt = 0;

      applyPointer();

      if (glowRef.current) {
        glowRef.current.style.opacity = s.visible ? (s.hovering ? '0.92' : '0.68') : '0';
        glowRef.current.style.transform = `translate3d(${s.glowX}px, ${s.glowY}px, 0) translate(-50%, -50%)`;
      }

      if (reticleRef.current) {
        const retScale = s.pressed ? 0.72 : s.hovering ? 1 : 0.45;
        reticleRef.current.style.opacity = s.visible && s.hovering ? '0.92' : '0';
        reticleRef.current.style.transform = `translate3d(${s.retX}px, ${s.retY}px, 0) translate(-50%, -50%) scale(${retScale})`;
      }

      const settled =
        Math.abs(s.targetX - s.glowX) < 0.25 &&
        Math.abs(s.targetY - s.glowY) < 0.25 &&
        Math.abs(s.targetX - s.retX) < 0.15 &&
        Math.abs(s.targetY - s.retY) < 0.15 &&
        s.tilt === 0;

      if (settled) {
        sleeping = true;
        rafId = 0;
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const wake = () => {
      if (sleeping) {
        sleeping = false;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const updateHover = (target: EventTarget | null) => {
      stateRef.current.hovering =
        target instanceof Element && Boolean(target.closest(INTERACTIVE_SELECTOR));
    };

    const onMove = (e: PointerEvent) => {
      const s = stateRef.current;
      const dx = s.visible ? e.clientX - s.lastX : 0;
      s.lastX = e.clientX;
      s.targetX = e.clientX;
      s.targetY = e.clientY;
      s.tilt = Math.max(-14, Math.min(14, s.tilt * 0.5 + dx * 0.42));

      if (!s.visible) {
        s.visible = true;
        s.glowX = s.targetX;
        s.glowY = s.targetY;
        s.retX = s.targetX;
        s.retY = s.targetY;
      }

      updateHover(e.target);
      applyPointer();
      wake();
    };

    const onDown = () => {
      stateRef.current.pressed = true;
      applyPointer();
      wake();
    };

    const onUp = () => {
      stateRef.current.pressed = false;
      applyPointer();
      wake();
    };

    const onLeave = () => {
      stateRef.current.visible = false;
      stateRef.current.hovering = false;
      applyPointer();
      if (glowRef.current) glowRef.current.style.opacity = '0';
      if (reticleRef.current) reticleRef.current.style.opacity = '0';
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('pointerleave', onLeave, { passive: true });

    return () => {
      document.documentElement.classList.remove('has-premium-cursor');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('pointerleave', onLeave);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  if (!enabled) return null;

  const isDark = theme === 'dark';
  const bodyFill = isDark ? '#f8f8fa' : '#0b0c10';
  const strokeColor = isDark ? 'rgba(9, 9, 11, 0.72)' : 'rgba(255, 255, 255, 0.92)';
  const spineHighlight = isDark ? 'rgba(255, 255, 255, 0.95)' : 'rgba(255, 255, 255, 0.4)';
  const bracketColor = isDark ? 'rgba(248, 248, 250, 0.85)' : 'rgba(11, 12, 16, 0.85)';

  return (
    <div className="no-print pointer-events-none fixed inset-0 z-[200]" aria-hidden="true">
      {/* Ambient soft spotlight glow / shadow aura */}
      <div
        ref={glowRef}
        className="fixed left-0 top-0 rounded-full opacity-0 transition-opacity duration-200 will-change-transform"
        style={{
          width: isDark ? 190 : 165,
          height: isDark ? 190 : 165,
          background: isDark
            ? 'radial-gradient(circle, rgba(255,255,255,0.13) 0%, rgba(212,212,216,0.045) 42%, transparent 72%)'
            : 'radial-gradient(circle, rgba(0,0,0,0.09) 0%, rgba(24,24,27,0.03) 45%, transparent 72%)',
        }}
      />

      {/* Minimal architectural corner-bracket hover reticle (no basic circle/dot) */}
      <div
        ref={reticleRef}
        className="fixed left-0 top-0 w-9 h-9 opacity-0 transition-opacity duration-150 will-change-transform"
      >
        <span
          className="absolute left-0 top-0 w-2.5 h-2.5 border-l-[1.5px] border-t-[1.5px] rounded-tl-[2px]"
          style={{ borderColor: bracketColor }}
        />
        <span
          className="absolute right-0 top-0 w-2.5 h-2.5 border-r-[1.5px] border-t-[1.5px] rounded-tr-[2px]"
          style={{ borderColor: bracketColor }}
        />
        <span
          className="absolute left-0 bottom-0 w-2.5 h-2.5 border-l-[1.5px] border-b-[1.5px] rounded-bl-[2px]"
          style={{ borderColor: bracketColor }}
        />
        <span
          className="absolute right-0 bottom-0 w-2.5 h-2.5 border-r-[1.5px] border-b-[1.5px] rounded-br-[2px]"
          style={{ borderColor: bracketColor }}
        />
      </div>

      {/* Sculpted monochrome blade pointer */}
      <div
        ref={pointerRef}
        className="fixed left-0 top-0 opacity-0 transition-opacity duration-150 will-change-transform"
        style={{
          transformOrigin: '3px 2px',
          filter: isDark
            ? 'drop-shadow(0 0 8px rgba(255,255,255,0.48)) drop-shadow(0 4px 10px rgba(0,0,0,0.65))'
            : 'drop-shadow(0 3px 8px rgba(0,0,0,0.34)) drop-shadow(0 0 5px rgba(0,0,0,0.16))',
        }}
      >
        <svg width="26" height="28" viewBox="0 0 26 28" fill="none">
          <path
            d="M3 2L22 12.2L12.6 14.3L8.8 23.5L3 2Z"
            fill={bodyFill}
            stroke={strokeColor}
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
          <path
            d="M4.6 4.4L12.1 13.7"
            stroke={spineHighlight}
            strokeWidth="0.9"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
}

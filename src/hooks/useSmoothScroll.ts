import { useEffect } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

/**
 * Silky 60-120fps smooth scrolling powered by Lenis.
 * Uses Lenis's lightweight lerp integration and avoids expensive getComputedStyle
 * traversal on every wheel tick for zero scroll lag.
 */
export function useSmoothScroll() {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      lerp: 0.095,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.25,
      syncTouch: false,
      autoRaf: true,
      prevent: (node) => {
        if (document.body.style.overflow === 'hidden') return true;
        let el: HTMLElement | null = node;
        while (el && el !== document.body) {
          if (el.hasAttribute('data-lenis-prevent')) return true;
          const cls = typeof el.className === 'string' ? el.className : '';
          if (
            (cls.includes('overflow-y-auto') || cls.includes('overflow-auto')) &&
            el.scrollHeight > el.clientHeight + 2
          ) {
            return true;
          }
          el = el.parentElement;
        }
        return false;
      },
    });

    const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);

    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (!href || href.length < 2) return;

      const isCompact =
        window.innerWidth < 880 || window.matchMedia('(pointer: coarse)').matches;
      const duration = isCompact ? 0.28 : 0.42;

      if (href === '#top' || href === '#about') {
        e.preventDefault();
        lenis.scrollTo(0, { duration, easing: easeOutQuart, force: true });
        return;
      }

      const destEl = document.getElementById(href.slice(1));
      if (!destEl) return;

      e.preventDefault();
      const targetY = Math.max(
        0,
        Math.round(destEl.getBoundingClientRect().top + window.scrollY - 68)
      );
      lenis.scrollTo(targetY, { duration, easing: easeOutQuart, force: true });
    };

    document.addEventListener('click', onClick);

    const observer = new MutationObserver(() => {
      if (document.body.style.overflow === 'hidden') {
        lenis.stop();
      } else {
        lenis.start();
      }
    });
    observer.observe(document.body, { attributes: true, attributeFilter: ['style'] });

    return () => {
      document.removeEventListener('click', onClick);
      observer.disconnect();
      lenis.destroy();
    };
  }, []);
}

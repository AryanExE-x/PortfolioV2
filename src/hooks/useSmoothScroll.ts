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

    const isTouchOrCompact =
      window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 880;

    const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);

    if (isTouchOrCompact) {
      // Native hardware-accelerated touch scrolling (120Hz ProMotion) with zero rAF fighting
      const onMobileClick = (e: MouseEvent) => {
        const target = e.target as HTMLElement | null;
        const anchor = target?.closest('a[href^="#"]') as HTMLAnchorElement | null;
        if (!anchor) return;
        const href = anchor.getAttribute('href');
        if (!href || href.length < 2) return;

        if (href === '#top' || href === '#about') {
          e.preventDefault();
          window.requestAnimationFrame(() => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          });
          return;
        }

        const destEl = document.getElementById(href.slice(1));
        if (!destEl) return;

        e.preventDefault();
        window.requestAnimationFrame(() => {
          const targetY = Math.max(
            0,
            Math.round(destEl.getBoundingClientRect().top + window.scrollY - 68)
          );
          window.scrollTo({ top: targetY, behavior: 'smooth' });
        });
      };

      document.addEventListener('click', onMobileClick);
      return () => {
        document.removeEventListener('click', onMobileClick);
      };
    }

    const lenis = new Lenis({
      lerp: 0.095,
      smoothWheel: true,
      wheelMultiplier: 0.95,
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

    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (!href || href.length < 2) return;

      if (href === '#top' || href === '#about') {
        e.preventDefault();
        lenis.scrollTo(0, { duration: 0.42, easing: easeOutQuart, force: true });
        return;
      }

      const destEl = document.getElementById(href.slice(1));
      if (!destEl) return;

      e.preventDefault();
      const targetY = Math.max(
        0,
        Math.round(destEl.getBoundingClientRect().top + window.scrollY - 68)
      );
      lenis.scrollTo(targetY, { duration: 0.42, easing: easeOutQuart, force: true });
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

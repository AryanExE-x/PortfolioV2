import { flushSync } from 'react-dom';
import type { ThemeMode } from '../types/portfolio';

export interface ClassicTransitionRefs {
  activeTransitionRef: { current: { skipTransition?: () => void } | null };
  activeAnimRef: { current: Animation | null };
  activeVeilRef: { current: { el: HTMLDivElement; timer: number } | null };
  vtIdRef: { current: number };
}

export function cancelClassicThemeTransition(refs: ClassicTransitionRefs) {
  refs.vtIdRef.current += 1;
  document.documentElement.classList.remove('vt-active');
  if (refs.activeVeilRef.current) {
    window.clearTimeout(refs.activeVeilRef.current.timer);
    refs.activeVeilRef.current.el.remove();
    refs.activeVeilRef.current = null;
  }
  try {
    refs.activeAnimRef.current?.cancel();
  } catch {
    // ignore
  }
  refs.activeAnimRef.current = null;
  try {
    refs.activeTransitionRef.current?.skipTransition?.();
  } catch {
    // ignore
  }
  refs.activeTransitionRef.current = null;
}

/**
 * Saved copy of the previous theme change effect:
 * - Desktop: circular View Transition reveal expanding from the theme toggle button (340ms)
 * - Touch/mobile or unsupported browsers: lightweight GPU-composited fade veil (200ms)
 *
 * Kept intact so switching ACTIVE_THEME_TRANSITION in `themeTransitions.ts` back to 'classic'
 * restores the exact previous behavior in one line.
 */
export function runClassicThemeTransition(params: {
  previous: ThemeMode;
  next: ThemeMode;
  origin?: { x: number; y: number };
  refs: ClassicTransitionRefs;
  applyTheme: (mode: ThemeMode, sync: boolean) => void;
}) {
  const { previous, next, origin, refs, applyTheme } = params;
  const root = document.documentElement;
  const myId = ++refs.vtIdRef.current;

  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchOrMobile =
    typeof window !== 'undefined' &&
    (window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768);

  // Cleanly cancel any in-flight veil, WAAPI animation, or View Transition
  if (refs.activeVeilRef.current) {
    window.clearTimeout(refs.activeVeilRef.current.timer);
    refs.activeVeilRef.current.el.remove();
    refs.activeVeilRef.current = null;
  }
  try {
    refs.activeAnimRef.current?.cancel();
  } catch {
    // ignore
  }
  refs.activeAnimRef.current = null;
  try {
    refs.activeTransitionRef.current?.skipTransition?.();
  } catch {
    // ignore
  }
  refs.activeTransitionRef.current = null;

  const doc = document as Document & {
    startViewTransition?: (updateCallback: () => void) => {
      ready: Promise<void>;
      finished: Promise<void>;
      skipTransition?: () => void;
    };
  };

  if (prefersReduced) {
    root.classList.remove('vt-active');
    applyTheme(next, false);
    return;
  }

  // Fallback crisp fade veil for touch/mobile or browsers without View Transitions
  if (isTouchOrMobile || !doc.startViewTransition) {
    root.classList.remove('vt-active');
    const veil = document.createElement('div');
    veil.className = 'theme-veil';
    veil.setAttribute('aria-hidden', 'true');
    veil.style.backgroundColor = previous === 'dark' ? '#08090c' : '#fafbfc';
    document.body.appendChild(veil);
    applyTheme(next, true);

    const timer = window.setTimeout(() => {
      veil.remove();
      if (refs.activeVeilRef.current?.el === veil) {
        refs.activeVeilRef.current = null;
      }
    }, 220);
    refs.activeVeilRef.current = { el: veil, timer };
    return;
  }

  // Resolve exact circular reveal origin (center of theme toggle button by default)
  let x = origin?.x;
  let y = origin?.y;
  if (x === undefined || y === undefined) {
    const toggleBtn = document.querySelector<HTMLButtonElement>('[data-theme-toggle="true"]');
    if (toggleBtn) {
      const rect = toggleBtn.getBoundingClientRect();
      x = rect.left + rect.width / 2;
      y = rect.top + rect.height / 2;
    } else {
      x = window.innerWidth * 0.5;
      y = 0;
    }
  }

  const endRadius = Math.ceil(
    Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    )
  );

  const duration = 340;
  const easing = 'cubic-bezier(0.25, 0.9, 0.32, 1)';

  root.classList.add('vt-active');

  try {
    const transition = doc.startViewTransition(() => {
      applyTheme(next, true);
    });
    refs.activeTransitionRef.current = transition;

    transition.ready
      .then(() => {
        if (refs.vtIdRef.current !== myId) return;
        const anim = root.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration,
            easing,
            pseudoElement: '::view-transition-new(root)',
            fill: 'both',
          }
        );
        refs.activeAnimRef.current = anim;
      })
      .catch(() => {
        // ignore aborted transitions from rapid clicks
      });

    transition.finished
      .catch(() => {
        // ignore aborted transitions from rapid clicks
      })
      .finally(() => {
        if (refs.vtIdRef.current !== myId) return;
        root.classList.remove('vt-active');
        refs.activeTransitionRef.current = null;
        refs.activeAnimRef.current = null;
      });
  } catch {
    root.classList.remove('vt-active');
    flushSync(() => {
      applyTheme(next, false);
    });
  }
}

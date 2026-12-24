// Symbiote · Copyright (c) 2026 Vishal Kaithoju · MIT License
// Faithful TypeScript port from https://github.com/AryanExE-x/symbiote.git
// Adapted cleanly for React state synchronization and monochrome ambient canvases.

const { min, max, hypot, sin, cos, PI } = Math;
const tau = 2 * PI;

export const clamp = (u: number): number => max(0, min(1, u));

export function smooth(u: number): number {
  const s = clamp(u);
  return s * s * (3 - 2 * s);
}

export interface SymbioteOrigin {
  x: number;
  y: number;
}

export interface SymbioteOptions {
  /** Milliseconds per sweep. Use 0 to switch instantly. Omit for exact responsive defaults. */
  duration?: number;
  /** Optional localStorage key for cross-tab sync. Pass null when managed externally. */
  storageKey?: string | null;
  /** Optional single class to toggle on document.documentElement (e.g. 'dark'). */
  darkClass?: string | null;
  /** Called immediately when the user toggles (even mid-sweep) so persistence & aria stay in sync. */
  onIntent?: (dark: boolean) => void;
  /** Called once when the sweep finishes (or immediately if reduced-motion/instant). */
  onApply?: (dark: boolean) => void;
  /** Optional selector or getter returning the toggle button for origin + aria-pressed sync. */
  getButton?: () => HTMLElement | null;
}

export interface SymbioteController {
  /** Switch themes or reverse the current in-flight symbiote sweep. */
  toggle: (origin?: SymbioteOrigin) => void;
  /** True while a symbiote sweep is currently animating. */
  isRunning: () => boolean;
  /** Finish any active sweep immediately and detach all listeners. */
  destroy: () => void;
}

interface RibbonPoint {
  x: number;
  y: number;
  r: number;
  phase: number;
  nx?: number;
  ny?: number;
  light?: number;
  glint?: number;
}

interface SymbioteArm {
  angle: number;
  seed: number;
  dx: number;
  dy: number;
  length: number;
  size: number;
  speed: number;
  side: 1 | -1;
}

interface RunningState {
  dark: boolean;
  finish: (value?: boolean) => void;
  resetTimeout: () => void;
}

export function computeSymbioteDuration(
  dark: boolean,
  mobile: boolean,
  overrideDuration?: number
): number {
  if (overrideDuration !== undefined) return overrideDuration;
  return mobile ? (dark ? 1280 : 1140) : dark ? 1780 : 1620;
}

export function computeSymbioteScale(
  width: number,
  height: number,
  far: number,
  mobile: boolean
): number {
  return min(mobile ? min(width, height) / 530 : 1.55, far / 1110);
}

export function computeSymbioteDpr(
  width: number,
  height: number,
  devicePixelRatio: number,
  mobile: boolean
): number {
  const budget = mobile ? 540000 : 1250000;
  return min(1.25, devicePixelRatio || 1, Math.sqrt(budget / max(1, width * height)));
}

/**
 * Determines whether a media element should be cut out of the difference inversion wash
 * so photos, videos, PDFs, and interactive sketches preserve their true colors during the sweep.
 * Monochrome ambient canvases marked with `data-symbiote-invert="true"` return false so they
 * invert seamlessly along with the rest of the page.
 */
export function shouldPunchSymbioteHole(attributes: {
  hasInvertAttr: boolean;
}): boolean {
  return !attributes.hasInvertAttr;
}

export function resolveSymbioteOrigin(
  viewportWidth: number,
  viewportHeight: number,
  explicitOrigin?: SymbioteOrigin,
  buttonRect?: { left: number; top: number; width: number; height: number } | null
): SymbioteOrigin {
  if (
    explicitOrigin &&
    Number.isFinite(explicitOrigin.x) &&
    Number.isFinite(explicitOrigin.y)
  ) {
    return explicitOrigin;
  }
  if (buttonRect && buttonRect.width > 0 && buttonRect.height > 0) {
    return {
      x: buttonRect.left + buttonRect.width / 2,
      y: buttonRect.top + buttonRect.height / 2,
    };
  }
  return {
    x: viewportWidth * 0.5,
    y: min(32, viewportHeight * 0.05),
  };
}

function layer(name: 'wash' | 'ink'): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.dataset.symbiote = name;
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {
    position: 'fixed',
    inset: '0',
    display: 'block',
    width: '100%',
    height: '100%',
    maxWidth: 'none',
    maxHeight: 'none',
    pointerEvents: 'none',
    zIndex: '2147483647',
    margin: '0',
    border: '0',
    padding: '0',
    background: 'transparent',
    mixBlendMode: name === 'wash' ? 'difference' : 'normal',
  });
  return canvas;
}

// Keep artwork in its original colors. Measure visible rectangles once per sweep.
function makeWash(
  canvas: HTMLCanvasElement,
  spreading: boolean,
  w: number,
  h: number
): ((boundary: Path2D) => void) | null {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  ctx.scale(canvas.width / w, canvas.height / h);
  const holes: Array<[number, number, number, number]> = [];
  for (const el of document.querySelectorAll('img,video,canvas,[data-symbiote-ignore]')) {
    if (!shouldPunchSymbioteHole({ hasInvertAttr: el.hasAttribute('data-symbiote-invert') })) {
      continue;
    }
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) continue;
    if (r.bottom <= 0 || r.top >= h || r.right <= 0 || r.left >= w) continue;
    holes.push([r.left, r.top, r.width, r.height]);
  }
  return (boundary: Path2D) => {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    if (!spreading) boundary.rect(0, 0, w, h);
    ctx.clip(boundary, 'evenodd');
    ctx.fillStyle = spreading ? '#f5f5f5' : '#ffffff';
    ctx.fillRect(0, 0, w, h);
    for (const hole of holes) ctx.clearRect(hole[0], hole[1], hole[2], hole[3]);
    ctx.restore();
  };
}

// Draw contours with a changing cross section instead of constant-width strokes.
// Highlights follow the normals of the strand and break up around each bend.
function ribbon(
  c: CanvasRenderingContext2D,
  points: RibbonPoint[],
  color: string,
  offset: number,
  thickness: number | ((p: RibbonPoint) => number),
  closed = false
) {
  const count = points.length;
  const path = new Path2D();
  for (const side of [1, -1] as const) {
    for (let j = 0; j <= count; j++) {
      const n = closed ? j % count : min(j, count - 1);
      const p = points[side === 1 ? n : count - 1 - n];
      const half = typeof thickness === 'number' ? thickness : thickness(p);
      const d = p.r * (offset + side * half);
      path.lineTo(p.x + (p.nx ?? 0) * d, p.y + (p.ny ?? 0) * d);
    }
  }
  c.fillStyle = color;
  c.fill(path);
}

function coat(c: CanvasRenderingContext2D, points: RibbonPoint[], closed = false) {
  // Round tight turns before offsetting the spine into two edges.
  if (!closed) {
    for (let pass = 0; pass < 2; pass++) {
      let prev = points[0];
      for (let i = 1; i < points.length - 1; i++) {
        const p = points[i];
        const next = points[i + 1];
        const x = (prev.x + 2 * p.x + next.x) / 4;
        const y = (prev.y + 2 * p.y + next.y) / 4;
        prev = p;
        points[i] = { ...p, x, y };
      }
    }
  }
  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    const prev = points[i - 1] || (closed ? points[points.length - 1] : p);
    const next = points[i + 1] || (closed ? points[0] : p);
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const length = hypot(dx, dy) || 1;
    p.nx = -dy / length;
    p.ny = dx / length;
    const facing = 0.55 * p.nx + 0.83 * p.ny;
    p.light = smooth(0.57 + 0.48 * facing + 0.34 * sin(p.phase));
    p.glint = smooth(2.8 * (p.light - 0.67) + 0.27 * cos(1.7 * p.phase));
  }
  // Paint a narrow contact shadow along the body, avoiding a full-screen blur.
  c.save();
  c.translate(0, 2);
  ribbon(c, points, '#00091a14', 0, 1.2, closed);
  ribbon(c, points, '#00091a1a', 0, 1.07, closed);
  c.restore();
  ribbon(c, points, '#040508', 0, 1, closed);
  ribbon(c, points, '#11151d', -0.29, (p) => 0.31 * (p.light ?? 0), closed);
  ribbon(c, points, '#28313e', -0.44, (p) => 0.16 * (p.light ?? 0), closed);
  ribbon(c, points, '#627589', -0.49, (p) => 0.07 * (p.glint ?? 0), closed);
  ribbon(c, points, '#c1d4e5', -0.51, (p) => 0.026 * (p.glint ?? 0) * (p.glint ?? 0), closed);
  ribbon(c, points, '#1b232e', 0.69, (p) => 0.14 * (1 - 0.8 * (p.light ?? 0)), closed);
  ribbon(
    c,
    points,
    '#8e9bae',
    0.7,
    (p) => 0.032 * smooth(0.75 - (p.light ?? 0) + 0.32 * cos(p.phase)),
    closed
  );
}

function makeField(
  canvas: HTMLCanvasElement,
  wash: HTMLCanvasElement,
  x: number,
  y: number,
  spreading: boolean,
  mobile: boolean
): ((t: number) => void) | null {
  const root = document.documentElement;
  const w = root.clientWidth;
  const h = root.clientHeight;
  if (!w || !h) return null;
  const far = hypot(max(x, w - x), max(y, h - y));
  const scale = computeSymbioteScale(w, h, far, mobile);
  // A bounded, CPU-backed drawing surface keeps ribbon tessellation off the GPU.
  const dpr = computeSymbioteDpr(w, h, window.devicePixelRatio || 1, mobile);
  canvas.width = wash.width = Math.ceil(w * dpr);
  canvas.height = wash.height = Math.ceil(h * dpr);
  const c = canvas.getContext('2d', { willReadFrequently: true });
  const shade = makeWash(wash, spreading, w, h);
  if (!c || !shade) return null;
  c.scale(canvas.width / w, canvas.height / h);
  const count = mobile ? 36 : 54;
  const arms: SymbioteArm[] = Array.from({ length: count }, (_, i) => {
    const angle = (tau * (i + 0.31 * sin(i * 31))) / count;
    const seed = 3.71 * i;
    return {
      angle,
      seed,
      dx: cos(angle),
      dy: sin(angle),
      length: 153 + 80 * sin(8.6 * i) + 46 * cos(i * 17),
      size: 20 + 8 * cos(i * 5.6) + 5 * sin(i * 7.8),
      speed: 17 + 4 * sin(i * 7),
      side: i % 2 ? 1 : -1,
    };
  });
  const segments = mobile ? 160 : 352;
  const trunkSteps = mobile ? 26 : 48;
  const forkSteps = mobile ? 12 : 22;
  const rootSteps = mobile ? 6 : 12;
  const angles = Array.from({ length: segments }, (_, i) => {
    const a = (i * tau) / segments;
    return { a, dx: cos(a), dy: sin(a) };
  });

  return (t: number) => {
    c.clearRect(0, 0, w, h);
    const pulse = sin(PI * t);
    const strength = scale * smooth(t * 3.8) * smooth((1 - t) * 4.4);
    const radius = (far + 8) * (0.62 * t + 0.38 * smooth(t));
    const wave = t * 7.5;
    function boundary(a: number): number {
      const folds =
        44 * sin(5 * a + wave * 0.4) +
        33 * cos(9 * a - wave * 0.36) +
        20 * sin(16 * a + wave * 0.7) +
        8 * cos(29 * a - wave) +
        4 * sin(43 * a + wave);
      return radius + folds * strength;
    }
    const rim: RibbonPoint[] = [];
    const path = new Path2D();
    for (const { a, dx, dy } of angles) {
      const r = boundary(a);
      const px = x + dx * r;
      const py = y + dy * r;
      const phase = 23 * a + wave;
      rim.push({
        x: px,
        y: py,
        r: strength * (11 + 4 * sin(phase) + 3 * cos(7 * a - wave)),
        phase,
      });
      path.lineTo(px, py);
    }
    path.closePath();
    shade(path);
    if (strength < 0.01) return;
    coat(c, rim, true);

    for (const { angle, seed, dx, dy, length, size, speed, side } of arms) {
      const base = boundary(angle);
      const bx = x + dx * base;
      const by = y + dy * base;
      if (bx < -90 * scale || bx > w + 90 * scale || by < -90 * scale || by > h + 90 * scale) {
        continue;
      }
      // The tip finds purchase, stretches out and waits while the root catches up.
      // On release, adhesion holds each tip a little longer before it lets go.
      const cycle = t * speed + seed;
      const grip = smooth(0.5 + 0.5 * sin(cycle));
      const pull = spreading ? 1 : 0.88 + 0.34 * smooth(0.45 + 0.65 * sin(cycle - 1));
      const reach = strength * (length * (0.74 + 0.32 * grip) + 14 * sin(cycle * 0.63)) * pull;
      const thickness = (size * strength * (0.91 - 0.24 * grip)) / Math.sqrt(pull);
      const bend = 0.55 + 0.45 * pulse;
      // Sample along a trail fixed in page coordinates. As the root advances,
      // the same bends travel down the body rather than sliding over the page.
      function trail(distance: number): number {
        const k = distance / scale;
        return (
          (25 * sin(k * 0.025 + seed) +
            10 * cos(k * 0.049 + seed * 3) +
            22 * sin(k * 0.014 - seed)) *
          strength *
          bend
        );
      }
      const start = trail(base);
      function center(u: number): { x: number; y: number } {
        const distance = base + reach * u;
        const offset =
          trail(distance) -
          start * (1 - smooth(u * 1.4)) +
          strength * u * (11 * sin(cycle - 5 * u) + 18 * side * cos(cycle * 0.52 - 6 * u));
        return { x: x + dx * distance - dy * offset, y: y + dy * distance + dx * offset };
      }
      const points: RibbonPoint[] = [];
      // A submerged root narrows into the dark surface behind the advancing rim.
      for (let i = rootSteps; i > 0; i--) {
        const v = i / rootSteps;
        const distance = base - 58 * strength * v;
        const offset = (trail(distance) - start) * 0.56;
        points.push({
          x: x + distance * dx - offset * dy,
          y: y + distance * dy + offset * dx,
          r: thickness * (1 - smooth(v)),
          phase: (distance / scale) * 0.064 - wave + seed,
        });
      }
      for (let i = 0; i <= trunkSteps; i++) {
        const u = i / trunkSteps;
        const phase = ((base + reach * u) / scale) * 0.064 - wave + seed;
        const taper = 0.72 * (1 - u) ** 2 + 0.28 * (1 - u) + 0.08;
        const bulge = (0.15 * sin(phase) + 0.09 * cos(phase * 1.86)) * smooth(u * 6);
        const tip = 0.11 * grip * smooth((u - 0.84) * 9);
        const r = thickness * (taper * (1 + bulge) + tip) * Math.sqrt(clamp((1 - u) * 18));
        points.push({ ...center(u), r, phase });
      }
      // Smaller filaments split away from the trunk on their own rhythm.
      const forks = length > (mobile ? 205 : 140) ? 2 : 1;
      for (let j = 0; j < forks; j++) {
        const fork: RibbonPoint[] = [];
        const origin = j ? 0.53 : 0.25;
        const sign = j ? -side : side;
        const split = seed + j * 2 + wave * 1.43;
        const span = 0.53 + 0.2 * sin(split);
        for (let i = 0; i <= forkSteps; i++) {
          const u = i / forkSteps;
          const p = center(origin + u * span);
          const spread =
            sign * strength * u * (49 + 22 * sin(split + 4 * u) + 13 * sin(seed - u * 9));
          fork.push({
            x: p.x - dy * spread,
            y: p.y + dx * spread,
            r: thickness * (j ? 0.16 : 0.25) * (1 - u) ** 1.25,
            phase: split + u * 9,
          });
        }
        coat(c, fork);
      }
      coat(c, points);
    }
  };
}

export function createSymbioteController(options: SymbioteOptions = {}): SymbioteController {
  const {
    duration,
    storageKey = null,
    darkClass = 'dark',
    onIntent,
    onApply,
    getButton,
  } = options;

  if (duration !== undefined && (!Number.isFinite(duration) || duration < 0)) {
    throw new RangeError('duration must be a non-negative number of milliseconds.');
  }
  if (darkClass !== null && (typeof darkClass !== 'string' || !darkClass || /\s/.test(darkClass))) {
    throw new TypeError('darkClass must be a single class name.');
  }

  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const listeners = new AbortController();
  const { signal } = listeners;
  let running: RunningState | null = null;
  let graphicsLost = false;
  let snapRaf = 0;

  function syncButtonPressed(dark: boolean) {
    const button = getButton?.();
    if (button) button.setAttribute('aria-pressed', String(dark));
  }

  function apply(dark: boolean, snap = false) {
    if (snap) {
      root.classList.add('vt-active');
      if (snapRaf) window.cancelAnimationFrame(snapRaf);
    }
    root.dataset.theme = dark ? 'dark' : 'light';
    if (darkClass) root.classList.toggle(darkClass, dark);
    syncButtonPressed(dark);
    onApply?.(dark);
    if (snap) {
      snapRaf = window.requestAnimationFrame(() => {
        snapRaf = 0;
        root.classList.remove('vt-active');
      });
    }
  }

  function restore(value: string | null) {
    const currentDark =
      root.dataset.theme === 'dark' || !!(darkClass && root.classList.contains(darkClass));
    const dark = value === 'dark' || (value !== 'light' && currentDark);
    if (running) running.finish(dark);
    else apply(dark, false);
  }

  if (storageKey) {
    window.addEventListener(
      'storage',
      (event) => {
        if (event.key !== storageKey && event.key !== null) return;
        if (event.storageArea === window.localStorage) restore(event.newValue);
      },
      { signal }
    );
  }

  // Keep switching available after a graphics reset.
  function lost() {
    graphicsLost = true;
    running?.finish();
  }

  function toggle(origin?: SymbioteOrigin) {
    if (signal.aborted) return;
    const isCurrentlyDark =
      root.dataset.theme === 'dark' || !!(darkClass && root.classList.contains(darkClass));
    const dark = running ? !running.dark : !isCurrentlyDark;

    // Give immediate feedback, even if the sweep is still moving.
    syncButtonPressed(dark);
    onIntent?.(dark);
    if (storageKey) {
      try {
        window.localStorage.setItem(storageKey, dark ? 'dark' : 'light');
      } catch {
        // ignore storage errors
      }
    }

    if (running) {
      running.dark = dark;
      running.resetTimeout();
      return;
    }

    if (
      duration === 0 ||
      reduced.matches ||
      document.hidden ||
      graphicsLost ||
      typeof window.Path2D === 'undefined' ||
      !window.CSS?.supports('mix-blend-mode', 'difference')
    ) {
      apply(dark, true);
      return;
    }

    const mobile = window.matchMedia('(max-width: 767px), (pointer: coarse)').matches;
    const ms = computeSymbioteDuration(dark, mobile, duration);
    const button = getButton?.() ?? null;
    const pos = resolveSymbioteOrigin(
      root.clientWidth || window.innerWidth,
      root.clientHeight || window.innerHeight,
      origin,
      button ? button.getBoundingClientRect() : null
    );
    const wash = layer('wash');
    const ink = layer('ink');
    const events = new AbortController();
    let frame = 0;
    let timeout = 0;

    const finish = (value = state.dark) => {
      if (running !== state) return;
      running = null;
      events.abort();
      window.clearTimeout(timeout);
      window.cancelAnimationFrame(frame);
      apply(value, true);
      wash.remove();
      ink.remove();
      wash.width = ink.width = 0;
    };

    const resetTimeout = () => {
      window.clearTimeout(timeout);
      timeout = window.setTimeout(() => finish(), ms + 1000);
    };

    const state: RunningState = { dark, finish, resetTimeout };
    running = state;

    try {
      const render = makeField(ink, wash, pos.x, pos.y, dark, mobile);
      if (!render) {
        finish();
        return;
      }
      document.body.append(wash, ink);
      const settle = () => finish();
      const passive: AddEventListenerOptions = { signal: events.signal, passive: true };
      for (const event of ['resize', 'scroll', 'pagehide'] as const) {
        window.addEventListener(event, settle, passive);
      }
      document.addEventListener('visibilitychange', settle, passive);
      reduced.addEventListener('change', settle, passive);
      window.visualViewport?.addEventListener('resize', settle, passive);

      // A second click changes direction without capturing a page or creating new canvases.
      let previous = performance.now();
      let progress = dark ? 0 : 1;
      const paint = (now: number) => {
        if (running !== state) return;
        const elapsed = now - previous;
        if (elapsed > 250) {
          finish();
          return;
        }
        if (elapsed >= 15) {
          previous = now;
          progress = clamp(progress + (state.dark ? elapsed : -elapsed) / ms);
          if (progress === 0 || progress === 1) {
            finish();
            return;
          }
          try {
            render(progress);
          } catch {
            lost();
            return;
          }
        }
        frame = window.requestAnimationFrame(paint);
      };
      resetTimeout();
      frame = window.requestAnimationFrame(paint);
    } catch {
      lost();
    }
  }

  function destroy() {
    if (signal.aborted) return;
    listeners.abort();
    running?.finish();
    if (snapRaf) {
      window.cancelAnimationFrame(snapRaf);
      snapRaf = 0;
    }
    root.classList.remove('vt-active');
  }

  for (const event of ['contextlost', 'webglcontextlost'] as const) {
    document.addEventListener(event, lost, { signal, capture: true });
  }

  return {
    toggle,
    isRunning: () => running !== null,
    destroy,
  };
}

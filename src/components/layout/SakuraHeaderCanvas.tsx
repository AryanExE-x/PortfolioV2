import { useEffect, useLayoutEffect, useRef } from 'react';
import type { ThemeMode } from '../../types/portfolio';

interface SakuraHeaderCanvasProps {
  theme: ThemeMode;
}

interface Petal {
  x: number;
  y: number;
  size: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  tilt: number;
  vTilt: number;
  swayPhase: number;
  swaySpeed: number;
  swayAmp: number;
  alpha: number;
  depth: number;
  filled: boolean;
}

interface BlossomCluster {
  x: number;
  y: number;
  r: number;
  angle: number;
  petals: number;
  tint: number;
}

interface BranchSpec {
  x0: number;
  y0: number;
  cx1: number;
  cy1: number;
  cx2: number;
  cy2: number;
  x1: number;
  y1: number;
  w0: number;
  w1: number;
}

function drawNotchedPetal(
  ctx: CanvasRenderingContext2D,
  size: number,
  filled: boolean
) {
  ctx.beginPath();
  ctx.moveTo(0, size * 0.45);
  ctx.bezierCurveTo(-size * 0.72, size * 0.12, -size * 0.56, -size * 0.68, -size * 0.14, -size * 0.52);
  ctx.quadraticCurveTo(0, -size * 0.28, size * 0.14, -size * 0.52);
  ctx.bezierCurveTo(size * 0.56, -size * 0.68, size * 0.72, size * 0.12, 0, size * 0.45);
  ctx.closePath();
  if (filled) ctx.fill();
  else ctx.stroke();
}

function buildPetalSprite(size: number, isDark: boolean, filled: boolean) {
  const pad = 4;
  const dim = Math.ceil((size + pad) * 2);
  const c = document.createElement('canvas');
  c.width = dim;
  c.height = dim;
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  ctx.translate(dim / 2, dim / 2);
  if (isDark) {
    ctx.fillStyle = 'rgba(246, 246, 250, 0.95)';
    ctx.strokeStyle = 'rgba(220, 224, 232, 0.92)';
  } else {
    ctx.fillStyle = 'rgba(18, 18, 22, 0.92)';
    ctx.strokeStyle = 'rgba(18, 18, 22, 0.85)';
  }
  ctx.lineWidth = 1.05;
  drawNotchedPetal(ctx, size, filled);
  return c;
}

function drawSakuraFlower(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  baseAngle: number,
  petalColor: string,
  outlineColor: string,
  centerColor: string,
  count: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(baseAngle);
  for (let i = 0; i < count; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / count);
    ctx.translate(0, -radius * 0.56);
    ctx.fillStyle = petalColor;
    ctx.strokeStyle = outlineColor;
    ctx.lineWidth = 0.65;
    drawNotchedPetal(ctx, radius * 0.86, true);
    drawNotchedPetal(ctx, radius * 0.86, false);
    ctx.restore();
  }
  ctx.fillStyle = centerColor;
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(1.2, radius * 0.2), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTaperedBranch(
  ctx: CanvasRenderingContext2D,
  b: BranchSpec,
  color: string
) {
  const steps = 18;
  ctx.fillStyle = color;
  ctx.beginPath();
  const leftPts: [number, number][] = [];
  const rightPts: [number, number][] = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const mt = 1 - t;
    const x = mt * mt * mt * b.x0 + 3 * mt * mt * t * b.cx1 + 3 * mt * t * t * b.cx2 + t * t * t * b.x1;
    const y = mt * mt * mt * b.y0 + 3 * mt * mt * t * b.cy1 + 3 * mt * t * t * b.cy2 + t * t * t * b.y1;

    const dx =
      3 * mt * mt * (b.cx1 - b.x0) +
      6 * mt * t * (b.cx2 - b.cx1) +
      3 * t * t * (b.x1 - b.cx2);
    const dy =
      3 * mt * mt * (b.cy1 - b.y0) +
      6 * mt * t * (b.cy2 - b.cy1) +
      3 * t * t * (b.y1 - b.cy2);
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const hw = (b.w0 + (b.w1 - b.w0) * t) * 0.5;

    leftPts.push([x + nx * hw, y + ny * hw]);
    rightPts.push([x - nx * hw, y - ny * hw]);
  }

  ctx.moveTo(leftPts[0][0], leftPts[0][1]);
  for (let i = 1; i < leftPts.length; i++) ctx.lineTo(leftPts[i][0], leftPts[i][1]);
  for (let i = rightPts.length - 1; i >= 0; i--) ctx.lineTo(rightPts[i][0], rightPts[i][1]);
  ctx.closePath();
  ctx.fill();
}

function buildTreeSprite(width: number, height: number, isDark: boolean) {
  const sprite = document.createElement('canvas');
  sprite.width = width;
  sprite.height = height;
  const ctx = sprite.getContext('2d');
  if (!ctx) return { sprite, spawnPts: [] as [number, number][] };

  // Rich sumi-e Japanese black ink branches (moonlit silver rim on dark canvas so the black tree reads boldly)
  const trunkInk = 'rgba(10, 10, 14, 0.98)';
  const twigInk = isDark ? 'rgba(218, 222, 232, 0.34)' : 'rgba(22, 22, 26, 0.84)';
  const rimHighlight = 'rgba(240, 242, 248, 0.28)';

  const w = width;
  const h = height;

  // Expressive gnarled cherry blossom trunk entering from right side + organic sweeping arcs
  const branches: BranchSpec[] = [
    // Primary gnarled trunk arcing gracefully across top-right to center-left
    { x0: w * 1.01, y0: h * 0.56, cx1: w * 0.86, cy1: h * 0.24, cx2: w * 0.68, cy2: h * 0.42, x1: w * 0.43, y1: h * 0.16, w0: 34, w1: 8.5 },
    // Lower drooping blossom bough
    { x0: w * 0.8, y0: h * 0.34, cx1: w * 0.68, cy1: h * 0.56, cx2: w * 0.55, cy2: h * 0.64, x1: w * 0.35, y1: h * 0.48, w0: 14, w1: 2.2 },
    // Reaching high canopy branch sweeping left
    { x0: w * 0.62, y0: h * 0.28, cx1: w * 0.49, cy1: h * 0.08, cx2: w * 0.34, cy2: h * 0.2, x1: w * 0.19, y1: h * 0.32, w0: 9, w1: 1.6 },
    // Delicate left framing bough
    { x0: -w * 0.02, y0: h * 0.18, cx1: w * 0.1, cy1: h * 0.32, cx2: w * 0.17, cy2: h * 0.18, x1: w * 0.3, y1: h * 0.36, w0: 16, w1: 2.0 },
    // Fine secondary descending twigs
    { x0: w * 0.9, y0: h * 0.36, cx1: w * 0.86, cy1: h * 0.58, cx2: w * 0.78, cy2: h * 0.68, x1: w * 0.71, y1: h * 0.74, w0: 6, w1: 1.1 },
    { x0: w * 0.54, y0: h * 0.26, cx1: w * 0.48, cy1: h * 0.42, cx2: w * 0.43, cy2: h * 0.49, x1: w * 0.38, y1: h * 0.56, w0: 4.5, w1: 1.0 },
    { x0: w * 0.34, y0: h * 0.18, cx1: w * 0.31, cy1: h * 0.32, cx2: w * 0.27, cy2: h * 0.4, x1: w * 0.24, y1: h * 0.48, w0: 3.5, w1: 0.9 },
    { x0: w * 0.1, y0: h * 0.26, cx1: w * 0.14, cy1: h * 0.42, cx2: w * 0.17, cy2: h * 0.54, x1: w * 0.14, y1: h * 0.66, w0: 4.8, w1: 1.0 },
    { x0: w * 0.73, y0: h * 0.3, cx1: w * 0.68, cy1: h * 0.1, cx2: w * 0.61, cy2: h * 0.06, x1: w * 0.54, y1: h * 0.14, w0: 5.5, w1: 1.1 },
    { x0: w * 0.93, y0: h * 0.42, cx1: w * 0.94, cy1: h * 0.16, cx2: w * 0.89, cy2: h * 0.04, x1: w * 0.82, y1: h * 0.1, w0: 7, w1: 1.2 },
    { x0: w * 0.04, y0: h * 0.24, cx1: w * 0.05, cy1: h * 0.44, cx2: w * 0.08, cy2: h * 0.58, x1: w * 0.12, y1: h * 0.68, w0: 4, w1: 0.9 },
  ];

  // Crisp silhouette rim so the black sakura trunk reads clearly against matte black too
  if (isDark) {
    for (const b of branches) {
      drawTaperedBranch(ctx, { ...b, w0: b.w0 + 2.8, w1: b.w1 + 1.5 }, rimHighlight);
    }
  }

  branches.forEach((b, idx) => {
    drawTaperedBranch(ctx, b, idx > 4 && isDark ? twigInk : trunkInk);
  });

  // Deterministic placement for lush woodblock blossom canopy
  let seed = 4217;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const clusters: BlossomCluster[] = [];
  const spawnPts: [number, number][] = [];

  branches.forEach((b, bIdx) => {
    const num = bIdx < 4 ? 13 : 6;
    for (let i = 0; i < num; i++) {
      const t = 0.14 + (i / Math.max(1, num - 1)) * 0.86;
      const mt = 1 - t;
      const bx = mt * mt * mt * b.x0 + 3 * mt * mt * t * b.cx1 + 3 * mt * t * t * b.cx2 + t * t * t * b.x1;
      const by = mt * mt * mt * b.y0 + 3 * mt * mt * t * b.cy1 + 3 * mt * t * t * b.cy2 + t * t * t * b.y1;
      const x = bx + (rand() - 0.5) * 34;
      const y = by + (rand() - 0.5) * 26;
      if (y < -12 || y > h * 0.84) continue;

      const r = 5.4 + rand() * 8.0;
      clusters.push({ x, y, r, angle: rand() * Math.PI * 2, petals: 5, tint: rand() });
      if (i % 2 === 0) spawnPts.push([x, y]);
    }
  });

  // Subtle ink-wash blossom mist halo
  for (const c of clusters) {
    const grad = ctx.createRadialGradient(c.x, c.y, 1, c.x, c.y, c.r * 2.1);
    if (isDark) {
      grad.addColorStop(0, `rgba(244, 245, 248, ${(0.08 + c.tint * 0.08).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(244, 245, 248, 0)');
    } else {
      grad.addColorStop(0, `rgba(20, 20, 24, ${(0.06 + c.tint * 0.065).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(20, 20, 24, 0)');
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.r * 2.1, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const c of clusters) {
    let petalFill: string;
    let petalStroke: string;
    let center: string;
    if (isDark) {
      const shade = Math.round(206 + c.tint * 48);
      petalFill = `rgba(${shade}, ${shade}, ${shade + 2}, ${(0.76 + c.tint * 0.22).toFixed(2)})`;
      petalStroke = 'rgba(10, 10, 14, 0.58)';
      center = 'rgba(22, 22, 26, 0.86)';
    } else {
      const shade = c.tint > 0.52 ? Math.round(232 + (c.tint - 0.52) * 44) : Math.round(22 + c.tint * 48);
      petalFill = `rgba(${shade}, ${shade}, ${shade + 2}, ${(0.84 + c.tint * 0.14).toFixed(2)})`;
      petalStroke = 'rgba(12, 12, 16, 0.72)';
      center = c.tint > 0.52 ? 'rgba(16, 16, 20, 0.88)' : 'rgba(248, 248, 250, 0.85)';
    }
    drawSakuraFlower(ctx, c.x, c.y, c.r, c.angle, petalFill, petalStroke, center, c.petals);
  }

  return { sprite, spawnPts };
}

/**
 * Monochrome sumi-e Japanese cherry blossom tree header animation.
 * Offscreen-caches both the intricate tree artwork and notched petal sprites,
 * and stops its rAF loop completely when scrolled out of view for silky 120fps scrolling.
 */
export function SakuraHeaderCanvas({ theme }: SakuraHeaderCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeRef = useRef<ThemeMode>(theme);
  const renderNowRef = useRef<(() => void) | null>(null);

  useLayoutEffect(() => {
    themeRef.current = theme;
    renderNowRef.current?.();
  }, [theme]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 920;
    let height = 234;
    let treeCaches: Record<ThemeMode, ReturnType<typeof buildTreeSprite>> = {
      dark: buildTreeSprite(width, height, true),
      light: buildTreeSprite(width, height, false),
    };
    let petalFilledSprites: Record<ThemeMode, HTMLCanvasElement> = {
      dark: buildPetalSprite(7.5, true, true),
      light: buildPetalSprite(7.5, false, true),
    };
    let petalOutlineSprites: Record<ThemeMode, HTMLCanvasElement> = {
      dark: buildPetalSprite(7.5, true, false),
      light: buildPetalSprite(7.5, false, false),
    };
    let treeCache = treeCaches[themeRef.current];
    let petalFilled = petalFilledSprites[themeRef.current];
    let petalOutline = petalOutlineSprites[themeRef.current];
    let petals: Petal[] = [];

    const createPetal = (randomizeY = false): Petal => {
      const spawns = treeCache.spawnPts;
      const anchor =
        spawns.length > 0 && !randomizeY
          ? spawns[Math.floor(Math.random() * spawns.length)]
          : [Math.random() * width, Math.random() * height * 0.86];
      const depth = 0.25 + Math.random() * 0.75;
      return {
        x: anchor[0] + (Math.random() - 0.5) * 40,
        y: randomizeY ? Math.random() * height : anchor[1],
        size: (0.45 + depth * 0.58) * (0.85 + Math.random() * 0.35),
        vx: -18 - Math.random() * 24 * depth,
        vy: 16 + Math.random() * 24 * depth,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 2.2,
        tilt: Math.random() * Math.PI * 2,
        vTilt: 1.4 + Math.random() * 2.4,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 1.1 + Math.random() * 1.4,
        swayAmp: 12 + Math.random() * 20,
        alpha: 0.38 + depth * 0.56,
        depth,
        filled: Math.random() > 0.22,
      };
    };

    const syncThemeSprites = (mode: ThemeMode) => {
      treeCache = treeCaches[mode];
      petalFilled = petalFilledSprites[mode];
      petalOutline = petalOutlineSprites[mode];
    };

    const rebuildAllCaches = () => {
      treeCaches = {
        dark: buildTreeSprite(width, height, true),
        light: buildTreeSprite(width, height, false),
      };
      petalFilledSprites = {
        dark: buildPetalSprite(7.5, true, true),
        light: buildPetalSprite(7.5, false, true),
      };
      petalOutlineSprites = {
        dark: buildPetalSprite(7.5, true, false),
        light: buildPetalSprite(7.5, false, false),
      };
      syncThemeSprites(themeRef.current);
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(320, Math.round(rect.width || 920));
      height = Math.max(176, Math.round(rect.height || 234));
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      rebuildAllCaches();
      const count = Math.min(36, Math.max(22, Math.round(width / 26)));
      petals = Array.from({ length: count }, () => createPetal(true));
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let rafId = 0;
    let running = false;
    let inView = true;
    let lastTime = performance.now();
    let elapsed = 0;

    const renderFrame = (dt: number) => {
      const isDark = themeRef.current === 'dark';
      syncThemeSprites(themeRef.current);

      elapsed += dt;
      ctx.clearRect(0, 0, width, height);

      // Soft monochrome moon halo behind sweeping cherry blossom branch
      const moonX = width * 0.33;
      const moonY = height * 0.44;
      const moonR = Math.min(width * 0.14, height * 0.44);
      const moonGrad = ctx.createRadialGradient(moonX, moonY, moonR * 0.12, moonX, moonY, moonR * 1.45);
      if (isDark) {
        moonGrad.addColorStop(0, 'rgba(244, 245, 248, 0.16)');
        moonGrad.addColorStop(0.56, 'rgba(212, 212, 216, 0.05)');
        moonGrad.addColorStop(1, 'rgba(212, 212, 216, 0)');
      } else {
        moonGrad.addColorStop(0, 'rgba(18, 18, 22, 0.07)');
        moonGrad.addColorStop(0.58, 'rgba(24, 24, 28, 0.022)');
        moonGrad.addColorStop(1, 'rgba(24, 24, 28, 0)');
      }
      ctx.fillStyle = moonGrad;
      ctx.beginPath();
      ctx.arc(moonX, moonY, moonR * 1.45, 0, Math.PI * 2);
      ctx.fill();

      // Gentle breeze sway on cached tree sprite
      const sway = Math.sin(elapsed * 0.62) * 0.0085 + Math.sin(elapsed * 1.38) * 0.003;
      const shiftX = Math.sin(elapsed * 0.52) * 2.2;
      ctx.save();
      ctx.translate(width * 0.85 + shiftX, 0);
      ctx.rotate(sway);
      ctx.translate(-width * 0.85, 0);
      ctx.drawImage(treeCache.sprite, 0, 0, width, height);
      ctx.restore();

      // Falling & tumbling sakura petals via ultra-fast pre-rendered sprites
      const gust = Math.sin(elapsed * 0.42) * 14 + Math.cos(elapsed * 0.85) * 6;
      const pHalf = petalFilled.width * 0.5;
      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.swayPhase += p.swaySpeed * dt;
        p.x += (p.vx + gust * (0.45 + p.depth * 0.55) + Math.sin(p.swayPhase) * p.swayAmp * 0.6) * dt;
        p.y += p.vy * dt;
        p.rot += p.vRot * dt;
        p.tilt += p.vTilt * dt;

        if (p.y > height + 10 || p.x < -18 || p.x > width + 24) {
          petals[i] = createPetal(false);
          continue;
        }

        const fadeY = Math.max(0, Math.min(1, 1 - Math.max(0, (p.y - height * 0.56) / (height * 0.44))));
        const alpha = p.alpha * fadeY;
        if (alpha <= 0.03) continue;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(p.size * (0.35 + 0.65 * Math.abs(Math.cos(p.tilt))), p.size);
        ctx.drawImage(p.filled ? petalFilled : petalOutline, -pHalf, -pHalf);
        ctx.restore();
      }
    };

    const tick = (now: number) => {
      if (!inView) {
        running = false;
        rafId = 0;
        return;
      }
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (!document.documentElement.classList.contains('vt-active')) {
        renderFrame(dt);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (prefersReduced || running || !inView) return;
      running = true;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? false;
        if (inView) {
          renderFrame(0);
          startLoop();
        } else if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
          running = false;
        }
      },
      { threshold: 0 }
    );
    io.observe(container);

    renderNowRef.current = () => {
      if (inView) renderFrame(0);
    };
    renderFrame(0.016);
    startLoop();

    return () => {
      renderNowRef.current = null;
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="no-print relative w-full h-[182px] sm:h-[234px] overflow-hidden select-none pointer-events-none"
      aria-hidden="true"
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full block"
        style={{ willChange: 'transform', transform: 'translateZ(0)' }}
      />
      {/* Seamless fade blending bottom and sides straight into the main body window */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to bottom, transparent 48%, color-mix(in srgb, var(--bg-canvas) 56%, transparent) 78%, var(--bg-canvas) 100%)',
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to right, var(--bg-canvas) 0%, transparent 5%, transparent 95%, var(--bg-canvas) 100%)',
        }}
      />
    </div>
  );
}

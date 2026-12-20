import { useEffect, useLayoutEffect, useRef } from 'react';
import type { ThemeMode } from '../../types/portfolio';

interface MeadowFooterCanvasProps {
  theme: ThemeMode;
}

interface Blade {
  x: number;
  height: number;
  lean: number;
  phase: number;
  layer: 0 | 1 | 2;
}

interface Wildflower {
  x: number;
  stemHeight: number;
  bloomScale: number;
  phase: number;
  lean: number;
  layer: 1 | 2;
  variant: 0 | 1; // 0 = filled bloom, 1 = crisp ink outline bloom
}

interface WindPetal {
  x: number;
  y: number;
  size: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  tilt: number;
  vTilt: number;
  alpha: number;
  life: number;
  maxLife: number;
  isSeed: boolean;
}

function buildFlowerSprite(radius: number, petals: number, outlineOnly: boolean, isDark: boolean) {
  const dim = Math.ceil(radius * 4.4);
  const c = document.createElement('canvas');
  c.width = dim;
  c.height = dim;
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  ctx.translate(dim / 2, dim / 2);

  const strokeCol = isDark ? 'rgba(244,245,248,0.95)' : 'rgba(18,18,22,0.94)';
  const fillCol = isDark ? 'rgba(232,235,242,0.9)' : 'rgba(22,22,26,0.88)';
  const centerCol = isDark ? 'rgba(12,13,17,0.96)' : 'rgba(248,249,251,0.96)';

  ctx.lineWidth = 1.25;
  ctx.strokeStyle = strokeCol;
  ctx.fillStyle = fillCol;

  for (let i = 0; i < petals; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / petals);
    ctx.beginPath();
    ctx.ellipse(0, -radius * 0.72, radius * 0.34, radius * 0.62, 0, 0, Math.PI * 2);
    if (!outlineOnly) ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.fillStyle = centerCol;
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(2, radius * 0.28), 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = strokeCol;
  ctx.stroke();

  return c;
}

/**
 * Ultra-lightweight monochrome grass meadow footer animation with wildflowers
 * swaying in travelling breeze gusts and petals/seeds drifting away in the wind.
 * Batches all grass blades into just 3 stroke calls, caches flower head sprites,
 * and stops its rAF loop completely when scrolled offscreen.
 */
export function MeadowFooterCanvas({ theme }: MeadowFooterCanvasProps) {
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
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 920;
    let height = 214;
    let flowerFilledSprites: Record<ThemeMode, HTMLCanvasElement> = {
      dark: buildFlowerSprite(11, 5, false, true),
      light: buildFlowerSprite(11, 5, false, false),
    };
    let flowerOutlineSprites: Record<ThemeMode, HTMLCanvasElement> = {
      dark: buildFlowerSprite(11, 6, true, true),
      light: buildFlowerSprite(11, 6, true, false),
    };
    let flowerFilled = flowerFilledSprites[themeRef.current];
    let flowerOutline = flowerOutlineSprites[themeRef.current];

    let blades: Blade[] = [];
    let flowers: Wildflower[] = [];
    let windPetals: WindPetal[] = [];
    let flowerTips: [number, number][] = [];

    const spawnPetal = (initial = false): WindPetal => {
      const tip =
        flowerTips.length > 0
          ? flowerTips[Math.floor(Math.random() * flowerTips.length)]
          : [width * Math.random() * 0.6, height * 0.55];
      const maxLife = 3.2 + Math.random() * 3.2;
      const isSeed = Math.random() < 0.3;
      return {
        x: initial ? Math.random() * width : tip[0] + (Math.random() - 0.5) * 14,
        y: initial ? height * (0.2 + Math.random() * 0.7) : tip[1] + (Math.random() - 0.5) * 10,
        size: isSeed ? 2.5 + Math.random() * 1.8 : 3.2 + Math.random() * 3.8,
        vx: 40 + Math.random() * 58,
        vy: -8 - Math.random() * 18,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 2.8,
        tilt: Math.random() * Math.PI * 2,
        vTilt: 1.5 + Math.random() * 2.5,
        alpha: 0.44 + Math.random() * 0.48,
        life: initial ? Math.random() * maxLife : 0,
        maxLife,
        isSeed,
      };
    };

    const seedScene = () => {
      let s = 9187;
      const rand = () => {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 4294967296;
      };

      const bladeCount = Math.min(110, Math.max(68, Math.round(width / 8.5)));
      blades = Array.from({ length: bladeCount }, (_, i) => {
        const layer: 0 | 1 | 2 = i % 3 === 0 ? 0 : i % 3 === 1 ? 1 : 2;
        const baseH = layer === 0 ? 48 : layer === 1 ? 74 : 98;
        return {
          x: rand() * width,
          height: baseH * (0.58 + rand() * 0.7),
          lean: (rand() - 0.3) * 26,
          phase: rand() * Math.PI * 2,
          layer,
        };
      });

      const flowerCount = Math.min(18, Math.max(11, Math.round(width / 58)));
      flowers = Array.from({ length: flowerCount }, (_, i) => {
        const layer: 1 | 2 = i % 2 === 0 ? 2 : 1;
        const t = i / Math.max(1, flowerCount - 1);
        const x = width * (0.04 + t * 0.8) + (rand() - 0.5) * 28;
        return {
          x,
          stemHeight: (layer === 2 ? 96 : 68) + rand() * 44,
          bloomScale: (layer === 2 ? 0.78 : 0.56) + rand() * 0.28,
          phase: rand() * Math.PI * 2,
          lean: 8 + rand() * 14,
          layer,
          variant: rand() > 0.52 ? 1 : 0,
        };
      });

      flowerTips = flowers.map((f) => [f.x + f.lean, height - f.stemHeight]);

      const petalCount = Math.min(30, Math.max(18, Math.round(width / 32)));
      windPetals = Array.from({ length: petalCount }, () => spawnPetal(true));
    };

    const syncThemeSprites = (mode: ThemeMode) => {
      flowerFilled = flowerFilledSprites[mode];
      flowerOutline = flowerOutlineSprites[mode];
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(320, Math.round(rect.width || 920));
      height = Math.max(160, Math.round(rect.height || 214));
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      syncThemeSprites(themeRef.current);
      seedScene();
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let rafId = 0;
    let running = false;
    let inView = false;
    let lastTime = performance.now();
    let elapsed = 0;

    const renderFrame = (dt: number) => {
      const isDark = themeRef.current === 'dark';
      syncThemeSprites(themeRef.current);

      elapsed += dt;
      ctx.clearRect(0, 0, width, height);

      const globalGust = 0.55 + 0.45 * Math.sin(elapsed * 0.62);

      // Soft horizon ink mist anchored at soil line
      const mistGrad = ctx.createLinearGradient(0, height * 0.48, 0, height);
      if (isDark) {
        mistGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        mistGrad.addColorStop(1, 'rgba(255, 255, 255, 0.06)');
      } else {
        mistGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
        mistGrad.addColorStop(1, 'rgba(0, 0, 0, 0.07)');
      }
      ctx.fillStyle = mistGrad;
      ctx.fillRect(0, height * 0.48, width, height * 0.52);

      const layerColors = isDark
        ? ['rgba(160,164,174,0.28)', 'rgba(210,214,224,0.52)', 'rgba(244,245,248,0.88)']
        : ['rgba(90,92,100,0.28)', 'rgba(42,42,48,0.56)', 'rgba(14,14,18,0.88)'];
      const layerWidths = [1.05, 1.5, 2.05];

      ctx.lineCap = 'round';
      for (let layer = 0; layer < 3; layer++) {
        // Batched grass pass: 1 beginPath + 1 stroke per depth layer!
        ctx.strokeStyle = layerColors[layer];
        ctx.lineWidth = layerWidths[layer];
        ctx.beginPath();
        for (let i = 0; i < blades.length; i++) {
          const b = blades[i];
          if (b.layer !== layer) continue;
          const wave = Math.sin(b.x * 0.011 - elapsed * 1.9 + b.phase);
          const sway = (wave * 11 + globalGust * 15) * (b.height / 85);
          const tipX = b.x + b.lean + sway;
          const tipY = height - b.height + Math.abs(sway) * 0.14;
          const ctrlX = b.x + (b.lean + sway) * 0.36;
          const ctrlY = height - b.height * 0.58;
          ctx.moveTo(b.x, height + 2);
          ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
        }
        ctx.stroke();

        // Stems & cached wildflower head sprites interleaved with midground/foreground grass
        if (layer === 1 || layer === 2) {
          ctx.strokeStyle = layerColors[layer];
          ctx.lineWidth = layer === 2 ? 1.55 : 1.15;
          ctx.beginPath();
          for (let i = 0; i < flowers.length; i++) {
            const f = flowers[i];
            if (f.layer !== layer) continue;
            const wave = Math.sin(f.x * 0.0095 - elapsed * 1.65 + f.phase);
            const bend = (wave * 14 + globalGust * 22) * (f.stemHeight / 100);
            const tipX = f.x + f.lean + bend;
            const tipY = height - f.stemHeight + Math.abs(bend) * 0.16;
            const ctrlX = f.x + (f.lean + bend) * 0.34;
            const ctrlY = height - f.stemHeight * 0.56;
            flowerTips[i] = [tipX, tipY];

            ctx.moveTo(f.x, height + 2);
            ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);

            const leafY = height - f.stemHeight * 0.42;
            const leafX = f.x + bend * 0.25;
            ctx.moveTo(leafX, leafY);
            ctx.quadraticCurveTo(leafX - 10, leafY - 6, leafX - 13, leafY - 12);
            ctx.moveTo(leafX, leafY + 4);
            ctx.quadraticCurveTo(leafX + 11, leafY - 3, leafX + 15, leafY - 8);
          }
          ctx.stroke();

          const fHalf = flowerFilled.width * 0.5;
          for (let i = 0; i < flowers.length; i++) {
            const f = flowers[i];
            if (f.layer !== layer) continue;
            const tip = flowerTips[i];
            const wave = Math.sin(f.x * 0.0095 - elapsed * 1.65 + f.phase);
            const bend = (wave * 14 + globalGust * 22) * (f.stemHeight / 100);

            ctx.save();
            ctx.globalAlpha = layer === 2 ? 0.96 : 0.65;
            ctx.translate(tip[0], tip[1]);
            ctx.rotate((f.lean + bend) * 0.016);
            ctx.scale(f.bloomScale, f.bloomScale);
            ctx.drawImage(f.variant === 0 ? flowerFilled : flowerOutline, -fHalf, -fHalf);
            ctx.restore();
          }
        }
      }

      // Wind-blown petals & floating dandelion seeds moving away toward the right
      const petalFill = isDark ? '#f4f5f8' : '#121216';
      ctx.fillStyle = petalFill;
      ctx.strokeStyle = petalFill;
      ctx.lineWidth = 0.9;

      for (let i = 0; i < windPetals.length; i++) {
        const p = windPetals[i];
        p.life += dt;
        const speedMult = 0.72 + globalGust * 0.75;
        p.x += p.vx * speedMult * dt;
        p.y += (p.vy + Math.sin(elapsed * 2.4 + i) * 14) * dt;
        p.rot += p.vRot * dt;
        p.tilt += p.vTilt * dt;

        if (p.life >= p.maxLife || p.x > width + 24 || p.y < -16) {
          windPetals[i] = spawnPetal(false);
          continue;
        }

        const lifeIn = Math.min(1, p.life / 0.55);
        const lifeOut = Math.min(1, (p.maxLife - p.life) / 0.95);
        const edgeFade = Math.max(0.15, Math.min(1, p.y / (height * 0.24)));
        const alpha = p.alpha * lifeIn * lifeOut * edgeFade;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        if (p.isSeed) {
          ctx.beginPath();
          ctx.moveTo(0, p.size);
          ctx.lineTo(0, -p.size * 0.6);
          ctx.moveTo(0, -p.size * 0.6);
          ctx.lineTo(-p.size * 0.75, -p.size * 1.15);
          ctx.moveTo(0, -p.size * 0.6);
          ctx.lineTo(p.size * 0.75, -p.size * 1.15);
          ctx.moveTo(0, -p.size * 0.6);
          ctx.lineTo(0, -p.size * 1.35);
          ctx.stroke();
        } else {
          ctx.scale(0.35 + 0.65 * Math.abs(Math.cos(p.tilt)), 1);
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 0.45, p.size * 0.92, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      ctx.globalAlpha = 1;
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
      className="no-print relative w-full h-[168px] sm:h-[214px] overflow-hidden select-none pointer-events-none"
      aria-hidden="true"
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full block"
        style={{ willChange: 'transform', transform: 'translateZ(0)' }}
      />
      {/* Seamless fade dissolving top & outer edges straight into the main body window */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to top, transparent 58%, color-mix(in srgb, var(--bg-canvas) 54%, transparent) 84%, var(--bg-canvas) 100%)',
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

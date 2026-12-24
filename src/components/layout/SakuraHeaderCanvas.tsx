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
  variant: 0 | 1 | 2; // 0 = rich filled, 1 = soft translucent, 2 = delicate ink outline
}

interface BlossomCluster {
  x: number;
  y: number;
  r: number;
  angle: number;
  petals: number;
  tint: number;
  layer: 0 | 1 | 2; // back, mid, hero front
  sideView: boolean;
}

interface BudSpec {
  x: number;
  y: number;
  stemDx: number;
  stemDy: number;
  size: number;
  angle: number;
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
  knotAt?: number;
  knotAmp?: number;
  depth: 0 | 1 | 2; // 0 = main trunk, 1 = secondary bough, 2 = fine twig
}

function cubicPoint(b: BranchSpec, t: number): [number, number] {
  const mt = 1 - t;
  return [
    mt * mt * mt * b.x0 + 3 * mt * mt * t * b.cx1 + 3 * mt * t * t * b.cx2 + t * t * t * b.x1,
    mt * mt * mt * b.y0 + 3 * mt * mt * t * b.cy1 + 3 * mt * t * t * b.cy2 + t * t * t * b.y1,
  ];
}

function cubicTangent(b: BranchSpec, t: number): [number, number] {
  const mt = 1 - t;
  const dx =
    3 * mt * mt * (b.cx1 - b.x0) +
    6 * mt * t * (b.cx2 - b.cx1) +
    3 * t * t * (b.x1 - b.cx2);
  const dy =
    3 * mt * mt * (b.cy1 - b.y0) +
    6 * mt * t * (b.cy2 - b.cy1) +
    3 * t * t * (b.y1 - b.cy2);
  const len = Math.hypot(dx, dy) || 1;
  return [dx / len, dy / len];
}

function drawNotchedPetalPath(ctx: CanvasRenderingContext2D, size: number) {
  ctx.beginPath();
  ctx.moveTo(0, size * 0.48);
  ctx.bezierCurveTo(
    -size * 0.72,
    size * 0.16,
    -size * 0.62,
    -size * 0.66,
    -size * 0.16,
    -size * 0.56
  );
  ctx.quadraticCurveTo(0, -size * 0.28, size * 0.16, -size * 0.56);
  ctx.bezierCurveTo(
    size * 0.62,
    -size * 0.66,
    size * 0.72,
    size * 0.16,
    0,
    size * 0.48
  );
  ctx.closePath();
}

function buildPetalSprite(
  size: number,
  dpr: number,
  isDark: boolean,
  variant: 0 | 1 | 2
): HTMLCanvasElement {
  const pad = 4;
  const logicalDim = Math.ceil((size + pad) * 2);
  const c = document.createElement('canvas');
  c.width = Math.round(logicalDim * dpr);
  c.height = Math.round(logicalDim * dpr);
  const ctx = c.getContext('2d');
  if (!ctx) return c;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.translate(logicalDim / 2, logicalDim / 2);

  drawNotchedPetalPath(ctx, size);

  if (variant === 2) {
    ctx.strokeStyle = isDark ? 'rgba(232, 236, 244, 0.85)' : 'rgba(20, 20, 25, 0.76)';
    ctx.lineWidth = 0.95;
    ctx.stroke();
    return c;
  }

  const grad = ctx.createLinearGradient(0, size * 0.45, 0, -size * 0.6);
  if (isDark) {
    if (variant === 0) {
      grad.addColorStop(0, 'rgba(182, 186, 196, 0.86)');
      grad.addColorStop(0.55, 'rgba(244, 246, 250, 0.96)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0.98)');
    } else {
      grad.addColorStop(0, 'rgba(148, 152, 162, 0.56)');
      grad.addColorStop(1, 'rgba(232, 236, 242, 0.8)');
    }
    ctx.strokeStyle = 'rgba(14, 15, 20, 0.45)';
  } else {
    if (variant === 0) {
      grad.addColorStop(0, 'rgba(18, 19, 24, 0.9)');
      grad.addColorStop(0.65, 'rgba(42, 44, 52, 0.82)');
      grad.addColorStop(1, 'rgba(78, 82, 92, 0.76)');
    } else {
      grad.addColorStop(0, 'rgba(220, 224, 230, 0.88)');
      grad.addColorStop(1, 'rgba(250, 251, 252, 0.96)');
    }
    ctx.strokeStyle = variant === 0 ? 'rgba(12, 12, 16, 0.72)' : 'rgba(22, 24, 30, 0.68)';
  }

  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 0.6;
  ctx.stroke();

  // Delicate center vein line
  ctx.beginPath();
  ctx.moveTo(0, size * 0.34);
  ctx.lineTo(0, -size * 0.14);
  ctx.strokeStyle = isDark
    ? 'rgba(105, 110, 122, 0.28)'
    : variant === 0
      ? 'rgba(244, 245, 248, 0.24)'
      : 'rgba(28, 30, 38, 0.22)';
  ctx.lineWidth = 0.5;
  ctx.stroke();

  return c;
}

function drawDetailedFlower(
  ctx: CanvasRenderingContext2D,
  c: BlossomCluster,
  isDark: boolean,
  rand: () => number
) {
  ctx.save();
  ctx.translate(c.x, c.y);
  ctx.rotate(c.angle);

  if (c.sideView) {
    // Graceful half-profile flower emerging from a twig
    const petalCount = 3;
    for (let i = 0; i < petalCount; i++) {
      ctx.save();
      ctx.rotate((i - 1) * 0.52);
      ctx.translate(0, -c.r * 0.42);
      drawNotchedPetalPath(ctx, c.r * 0.88);
      const pg = ctx.createLinearGradient(0, c.r * 0.4, 0, -c.r * 0.55);
      if (isDark) {
        const hi = Math.round(218 + c.tint * 34);
        pg.addColorStop(0, `rgba(110, 114, 124, ${(0.62 + c.layer * 0.12).toFixed(2)})`);
        pg.addColorStop(1, `rgba(${hi}, ${hi}, ${hi + 2}, ${(0.82 + c.tint * 0.16).toFixed(2)})`);
        ctx.strokeStyle = 'rgba(12, 13, 18, 0.55)';
      } else {
        pg.addColorStop(0, 'rgba(182, 186, 196, 0.86)');
        pg.addColorStop(0.55, 'rgba(242, 244, 248, 0.94)');
        pg.addColorStop(1, 'rgba(255, 255, 255, 0.98)');
        ctx.strokeStyle = 'rgba(18, 20, 26, 0.72)';
      }
      ctx.fillStyle = pg;
      ctx.fill();
      ctx.lineWidth = 0.55;
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = isDark ? 'rgba(54, 58, 66, 0.94)' : 'rgba(28, 30, 36, 0.9)';
    ctx.beginPath();
    ctx.ellipse(0, c.r * 0.08, c.r * 0.24, c.r * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // Full 5-petal sakura bloom with soft tonal petal gradients
  for (let i = 0; i < c.petals; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / c.petals + (rand() - 0.5) * 0.08);
    ctx.translate(0, -c.r * 0.52);

    const pSize = c.r * (0.9 + (rand() - 0.5) * 0.08);
    drawNotchedPetalPath(ctx, pSize);

    const grad = ctx.createLinearGradient(0, pSize * 0.45, 0, -pSize * 0.58);
    if (isDark) {
      if (c.layer === 0) {
        grad.addColorStop(0, 'rgba(84, 88, 98, 0.58)');
        grad.addColorStop(0.58, 'rgba(148, 152, 162, 0.7)');
        grad.addColorStop(1, 'rgba(192, 196, 206, 0.78)');
        ctx.strokeStyle = 'rgba(10, 11, 16, 0.52)';
      } else {
        const tip = Math.round(226 + c.tint * 28);
        const mid = Math.round(176 + c.tint * 42);
        grad.addColorStop(0, 'rgba(88, 92, 104, 0.85)');
        grad.addColorStop(0.45, `rgba(${mid}, ${mid}, ${mid + 3}, 0.94)`);
        grad.addColorStop(1, `rgba(${tip}, ${tip}, ${Math.min(255, tip + 2)}, 0.98)`);
        ctx.strokeStyle = 'rgba(12, 13, 18, 0.56)';
      }
    } else {
      if (c.layer === 0) {
        // Soft sumi-e mist wash for distant blossoms behind branches
        grad.addColorStop(0, 'rgba(138, 142, 152, 0.56)');
        grad.addColorStop(0.55, 'rgba(206, 210, 218, 0.72)');
        grad.addColorStop(1, 'rgba(236, 239, 244, 0.8)');
        ctx.strokeStyle = 'rgba(28, 30, 38, 0.42)';
      } else {
        // Authentic suibokuga paper-white bloom with delicate ink-washed core & crisp outline
        grad.addColorStop(0, 'rgba(154, 158, 168, 0.84)');
        grad.addColorStop(0.32, 'rgba(226, 230, 236, 0.94)');
        grad.addColorStop(1, 'rgba(253, 254, 255, 0.98)');
        ctx.strokeStyle = 'rgba(18, 20, 26, 0.76)';
      }
    }

    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = c.layer === 2 ? 0.62 : 0.48;
    ctx.stroke();

    // Subtle delicate inner petal veins near base
    if (c.r >= 7.2) {
      ctx.beginPath();
      ctx.moveTo(0, pSize * 0.32);
      ctx.lineTo(0, -pSize * 0.04);
      ctx.moveTo(-pSize * 0.08, pSize * 0.28);
      ctx.lineTo(-pSize * 0.16, pSize * 0.02);
      ctx.moveTo(pSize * 0.08, pSize * 0.28);
      ctx.lineTo(pSize * 0.16, pSize * 0.02);
      ctx.strokeStyle = isDark ? 'rgba(24, 26, 34, 0.32)' : 'rgba(24, 26, 34, 0.26)';
      ctx.lineWidth = 0.42;
      ctx.stroke();
    }

    ctx.restore();
  }

  // Delicate center disc
  const coreR = Math.max(1.2, c.r * 0.19);
  ctx.fillStyle = isDark ? 'rgba(22, 24, 30, 0.92)' : 'rgba(22, 24, 30, 0.88)';
  ctx.beginPath();
  ctx.arc(0, 0, coreR, 0, Math.PI * 2);
  ctx.fill();

  // Radiating fine sakura stamens with tiny tipped anthers
  if (c.r >= 6.4) {
    const stamenCount = c.r >= 10.5 ? 9 : 7;
    const stColor = isDark ? 'rgba(244, 246, 250, 0.78)' : 'rgba(18, 20, 26, 0.78)';
    const antherColor = isDark ? 'rgba(255, 255, 255, 0.95)' : 'rgba(14, 15, 20, 0.94)';
    ctx.strokeStyle = stColor;
    ctx.fillStyle = antherColor;
    ctx.lineWidth = 0.42;
    for (let s = 0; s < stamenCount; s++) {
      const a = (s * Math.PI * 2) / stamenCount + (rand() - 0.5) * 0.25;
      const len = c.r * (0.34 + rand() * 0.16);
      const tx = Math.cos(a) * len;
      const ty = Math.sin(a) * len;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * coreR * 0.6, Math.sin(a) * coreR * 0.6);
      ctx.lineTo(tx, ty);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(tx, ty, Math.max(0.55, c.r * 0.055), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

function drawBud(ctx: CanvasRenderingContext2D, bud: BudSpec, isDark: boolean) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(bud.x - bud.stemDx, bud.y - bud.stemDy);
  ctx.quadraticCurveTo(
    bud.x - bud.stemDx * 0.4,
    bud.y - bud.stemDy * 0.5 + 2,
    bud.x,
    bud.y
  );
  ctx.strokeStyle = isDark ? 'rgba(176, 180, 192, 0.55)' : 'rgba(22, 24, 30, 0.72)';
  ctx.lineWidth = 0.8;
  ctx.stroke();

  ctx.translate(bud.x, bud.y);
  ctx.rotate(bud.angle);

  ctx.fillStyle = isDark ? 'rgba(68, 72, 82, 0.96)' : 'rgba(24, 26, 32, 0.92)';
  ctx.beginPath();
  ctx.ellipse(0, bud.size * 0.3, bud.size * 0.46, bud.size * 0.36, 0, 0, Math.PI * 2);
  ctx.fill();

  const bg = ctx.createLinearGradient(0, bud.size * 0.2, 0, -bud.size);
  if (isDark) {
    bg.addColorStop(0, 'rgba(150, 154, 166, 0.92)');
    bg.addColorStop(1, 'rgba(248, 250, 252, 0.98)');
    ctx.strokeStyle = 'rgba(14, 15, 20, 0.6)';
  } else {
    bg.addColorStop(0, 'rgba(202, 206, 214, 0.95)');
    bg.addColorStop(1, 'rgba(255, 255, 255, 0.98)');
    ctx.strokeStyle = 'rgba(16, 18, 24, 0.82)';
  }
  ctx.beginPath();
  ctx.moveTo(0, bud.size * 0.22);
  ctx.bezierCurveTo(
    -bud.size * 0.62,
    -bud.size * 0.1,
    -bud.size * 0.42,
    -bud.size * 0.82,
    0,
    -bud.size * 0.98
  );
  ctx.bezierCurveTo(
    bud.size * 0.42,
    -bud.size * 0.82,
    bud.size * 0.62,
    -bud.size * 0.1,
    0,
    bud.size * 0.22
  );
  ctx.closePath();
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = 0.55;
  ctx.stroke();

  ctx.restore();
}

function drawCalligraphyBranch(
  ctx: CanvasRenderingContext2D,
  b: BranchSpec,
  isDark: boolean,
  rand: () => number
) {
  const steps = b.depth === 0 ? 44 : b.depth === 1 ? 28 : 16;
  const leftPts: [number, number][] = [];
  const rightPts: [number, number][] = [];
  const centerPts: [number, number][] = [];
  const topEdgePts: [number, number][] = [];
  const botEdgePts: [number, number][] = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const [x, y] = cubicPoint(b, t);
    const [tx, ty] = cubicTangent(b, t);
    const nx = -ty;
    const ny = tx;

    const gnarl =
      b.depth === 0
        ? Math.sin(t * Math.PI * 4.6) * 1.15 + Math.sin(t * Math.PI * 9.8 + 0.7) * 0.55
        : b.depth === 1
          ? Math.sin(t * Math.PI * 3.8 + 0.4) * 0.5
          : 0;
    const knot =
      b.knotAt !== undefined
        ? Math.exp(-Math.pow((t - b.knotAt) / 0.09, 2)) * (b.knotAmp ?? 3.8)
        : 0;
    const collar = b.depth >= 1 ? Math.exp(-Math.pow(t / 0.11, 2)) * b.w0 * 0.22 : 0;
    const eased = Math.pow(1 - t, b.depth === 0 ? 1.18 : 1.08);
    const baseW = b.w1 + (b.w0 - b.w1) * eased;
    const hw = Math.max(0.24, (baseW + collar + gnarl * (1 - t * 0.55) + knot) * 0.5);

    const lx = x + nx * hw;
    const ly = y + ny * hw;
    const rx = x - nx * hw;
    const ry = y - ny * hw;

    centerPts.push([x, y]);
    leftPts.push([lx, ly]);
    rightPts.push([rx, ry]);

    if (ly <= ry) {
      topEdgePts.push([lx, ly]);
      botEdgePts.push([rx, ry]);
    } else {
      topEdgePts.push([rx, ry]);
      botEdgePts.push([lx, ly]);
    }
  }

  const traceOutline = () => {
    ctx.beginPath();
    ctx.moveTo(leftPts[0][0], leftPts[0][1]);
    for (let i = 1; i < leftPts.length; i++) {
      ctx.lineTo(leftPts[i][0], leftPts[i][1]);
    }
    const [ex, ey] = centerPts[steps];
    ctx.quadraticCurveTo(ex, ey, rightPts[steps][0], rightPts[steps][1]);
    for (let i = steps - 1; i >= 0; i--) {
      ctx.lineTo(rightPts[i][0], rightPts[i][1]);
    }
    ctx.closePath();
  };

  if (isDark) {
    if (b.depth <= 1) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(centerPts[0][0], centerPts[0][1]);
      for (let i = 1; i < centerPts.length; i++) ctx.lineTo(centerPts[i][0], centerPts[i][1]);
      ctx.strokeStyle = b.depth === 0 ? 'rgba(218, 224, 236, 0.14)' : 'rgba(214, 220, 232, 0.1)';
      ctx.lineWidth = b.w0 * 0.92;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();
    }

    traceOutline();
    if (b.depth === 0) {
      const bg = ctx.createLinearGradient(b.x0, b.y0, b.x1, b.y1);
      bg.addColorStop(0, 'rgba(20, 22, 28, 0.98)');
      bg.addColorStop(0.45, 'rgba(34, 37, 45, 0.97)');
      bg.addColorStop(0.85, 'rgba(58, 62, 74, 0.94)');
      bg.addColorStop(1, 'rgba(132, 138, 152, 0.84)');
      ctx.fillStyle = bg;
    } else if (b.depth === 1) {
      const bg = ctx.createLinearGradient(b.x0, b.y0, b.x1, b.y1);
      bg.addColorStop(0, 'rgba(36, 39, 48, 0.96)');
      bg.addColorStop(0.65, 'rgba(72, 76, 88, 0.92)');
      bg.addColorStop(1, 'rgba(168, 174, 188, 0.78)');
      ctx.fillStyle = bg;
    } else {
      ctx.fillStyle = 'rgba(198, 204, 216, 0.62)';
    }
    ctx.fill();

    if (b.depth <= 1) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(topEdgePts[0][0], topEdgePts[0][1]);
      for (let i = 1; i < topEdgePts.length; i++) {
        ctx.lineTo(topEdgePts[i][0], topEdgePts[i][1]);
      }
      const rimGrad = ctx.createLinearGradient(b.x0, b.y0, b.x1, b.y1);
      if (b.depth === 0) {
        rimGrad.addColorStop(0, 'rgba(232, 236, 245, 0.08)');
        rimGrad.addColorStop(0.35, 'rgba(238, 242, 250, 0.34)');
        rimGrad.addColorStop(0.8, 'rgba(244, 247, 252, 0.4)');
        rimGrad.addColorStop(1, 'rgba(244, 247, 252, 0.14)');
      } else {
        rimGrad.addColorStop(0, 'rgba(232, 236, 245, 0.12)');
        rimGrad.addColorStop(0.6, 'rgba(238, 242, 250, 0.28)');
        rimGrad.addColorStop(1, 'rgba(238, 242, 250, 0.06)');
      }
      ctx.strokeStyle = rimGrad;
      ctx.lineWidth = b.depth === 0 ? 1.35 : 0.75;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(botEdgePts[0][0], botEdgePts[0][1]);
      for (let i = 1; i < botEdgePts.length; i++) {
        ctx.lineTo(botEdgePts[i][0], botEdgePts[i][1]);
      }
      ctx.strokeStyle =
        b.depth === 0 ? 'rgba(196, 204, 220, 0.13)' : 'rgba(196, 204, 220, 0.08)';
      ctx.lineWidth = 0.75;
      ctx.stroke();
      ctx.restore();
    }
  } else {
    traceOutline();
    if (b.depth === 0) {
      const bg = ctx.createLinearGradient(b.x0, b.y0, b.x1, b.y1);
      bg.addColorStop(0, 'rgba(15, 16, 21, 0.96)');
      bg.addColorStop(0.5, 'rgba(28, 30, 38, 0.93)');
      bg.addColorStop(0.86, 'rgba(46, 49, 58, 0.88)');
      bg.addColorStop(1, 'rgba(66, 70, 80, 0.78)');
      ctx.fillStyle = bg;
    } else if (b.depth === 1) {
      const bg = ctx.createLinearGradient(b.x0, b.y0, b.x1, b.y1);
      bg.addColorStop(0, 'rgba(22, 24, 30, 0.92)');
      bg.addColorStop(0.7, 'rgba(38, 41, 50, 0.85)');
      bg.addColorStop(1, 'rgba(66, 70, 80, 0.7)');
      ctx.fillStyle = bg;
    } else {
      ctx.fillStyle = 'rgba(36, 38, 48, 0.76)';
    }
    ctx.fill();
  }

  // Lengthwise dry-brush wood grain striations following the branch flow
  if (b.depth === 0) {
    ctx.save();
    ctx.lineCap = 'round';
    const grainOffsets = [-0.28, -0.06, 0.22];
    for (let g = 0; g < grainOffsets.length; g++) {
      const frac = grainOffsets[g];
      ctx.beginPath();
      let drawing = false;
      for (let i = 1; i < steps - 3; i++) {
        const breakChance = rand();
        if (drawing && breakChance < 0.16) {
          drawing = false;
          continue;
        }
        if (!drawing && breakChance < 0.35) continue;
        const [lx, ly] = leftPts[i];
        const [rx, ry] = rightPts[i];
        const mix = 0.5 + frac + (rand() - 0.5) * 0.04;
        const gx = lx + (rx - lx) * mix;
        const gy = ly + (ry - ly) * mix;
        if (!drawing) {
          ctx.moveTo(gx, gy);
          drawing = true;
        } else {
          ctx.lineTo(gx, gy);
        }
      }
      ctx.strokeStyle = isDark
        ? `rgba(218, 224, 236, ${(0.08 + g * 0.025).toFixed(3)})`
        : `rgba(244, 246, 250, ${(0.1 + g * 0.025).toFixed(3)})`;
      ctx.lineWidth = g === 1 ? 1.15 : 0.7;
      ctx.stroke();
    }
    ctx.restore();
  }
}

function buildTreeSprite(width: number, height: number, dpr: number, isDark: boolean) {
  const sprite = document.createElement('canvas');
  sprite.width = Math.round(width * dpr);
  sprite.height = Math.round(height * dpr);
  const ctx = sprite.getContext('2d');
  if (!ctx) return { sprite, spawnPts: [] as [number, number][] };

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const w = width;
  const h = height;

  const mainTrunk: BranchSpec = {
    x0: w * 1.05,
    y0: h * 0.66,
    cx1: w * 0.86,
    cy1: h * 0.24,
    cx2: w * 0.66,
    cy2: h * 0.43,
    x1: w * 0.36,
    y1: h * 0.16,
    w0: Math.max(22, w * 0.032),
    w1: 1.0,
    knotAt: 0.33,
    knotAmp: 4.8,
    depth: 0,
  };

  const spawnFrom = (
    parent: BranchSpec,
    t: number,
    spec: Omit<BranchSpec, 'x0' | 'y0'>
  ): BranchSpec => {
    const [x0, y0] = cubicPoint(parent, t);
    return { x0, y0, ...spec };
  };

  const lowerBough = spawnFrom(mainTrunk, 0.36, {
    cx1: w * 0.68,
    cy1: h * 0.54,
    cx2: w * 0.52,
    cy2: h * 0.66,
    x1: w * 0.31,
    y1: h * 0.5,
    w0: Math.max(8.2, w * 0.0115),
    w1: 0.65,
    knotAt: 0.44,
    knotAmp: 1.8,
    depth: 1,
  });

  const highCanopyBough = spawnFrom(mainTrunk, 0.6, {
    cx1: w * 0.49,
    cy1: h * 0.11,
    cx2: w * 0.33,
    cy2: h * 0.22,
    x1: w * 0.17,
    y1: h * 0.35,
    w0: Math.max(6.2, w * 0.0085),
    w1: 0.55,
    depth: 1,
  });

  const crownRight = spawnFrom(mainTrunk, 0.18, {
    cx1: w * 0.9,
    cy1: h * 0.18,
    cx2: w * 0.85,
    cy2: h * 0.07,
    x1: w * 0.76,
    y1: h * 0.1,
    w0: Math.max(5.8, w * 0.008),
    w1: 0.55,
    depth: 1,
  });

  const leftBough: BranchSpec = {
    x0: -w * 0.05,
    y0: h * 0.18,
    cx1: w * 0.08,
    cy1: h * 0.33,
    cx2: w * 0.17,
    cy2: h * 0.19,
    x1: w * 0.28,
    y1: h * 0.34,
    w0: Math.max(9.5, w * 0.013),
    w1: 0.6,
    knotAt: 0.4,
    knotAmp: 1.8,
    depth: 1,
  };

  const branches: BranchSpec[] = [
    mainTrunk,
    lowerBough,
    highCanopyBough,
    leftBough,
    crownRight,
    spawnFrom(mainTrunk, 0.22, {
      cx1: w * 0.84,
      cy1: h * 0.58,
      cx2: w * 0.77,
      cy2: h * 0.69,
      x1: w * 0.69,
      y1: h * 0.78,
      w0: 4.0,
      w1: 0.45,
      depth: 2,
    }),
    spawnFrom(mainTrunk, 0.45, {
      cx1: w * 0.68,
      cy1: h * 0.14,
      cx2: w * 0.59,
      cy2: h * 0.08,
      x1: w * 0.51,
      y1: h * 0.14,
      w0: 3.8,
      w1: 0.45,
      depth: 2,
    }),
    spawnFrom(mainTrunk, 0.72, {
      cx1: w * 0.49,
      cy1: h * 0.4,
      cx2: w * 0.44,
      cy2: h * 0.51,
      x1: w * 0.38,
      y1: h * 0.59,
      w0: 2.8,
      w1: 0.4,
      depth: 2,
    }),
    spawnFrom(mainTrunk, 0.82, {
      cx1: w * 0.45,
      cy1: h * 0.12,
      cx2: w * 0.4,
      cy2: h * 0.08,
      x1: w * 0.34,
      y1: h * 0.07,
      w0: 2.1,
      w1: 0.38,
      depth: 2,
    }),
    spawnFrom(lowerBough, 0.42, {
      cx1: w * 0.57,
      cy1: h * 0.64,
      cx2: w * 0.52,
      cy2: h * 0.72,
      x1: w * 0.46,
      y1: h * 0.76,
      w0: 2.4,
      w1: 0.38,
      depth: 2,
    }),
    spawnFrom(highCanopyBough, 0.56, {
      cx1: w * 0.31,
      cy1: h * 0.34,
      cx2: w * 0.27,
      cy2: h * 0.44,
      x1: w * 0.23,
      y1: h * 0.53,
      w0: 2.4,
      w1: 0.4,
      depth: 2,
    }),
    spawnFrom(leftBough, 0.46, {
      cx1: w * 0.13,
      cy1: h * 0.43,
      cx2: w * 0.16,
      cy2: h * 0.55,
      x1: w * 0.13,
      y1: h * 0.68,
      w0: 3.1,
      w1: 0.42,
      depth: 2,
    }),
    spawnFrom(leftBough, 0.28, {
      cx1: w * 0.06,
      cy1: h * 0.44,
      cx2: w * 0.085,
      cy2: h * 0.56,
      x1: w * 0.105,
      y1: h * 0.7,
      w0: 2.3,
      w1: 0.38,
      depth: 2,
    }),
    spawnFrom(crownRight, 0.45, {
      cx1: w * 0.81,
      cy1: h * 0.19,
      cx2: w * 0.76,
      cy2: h * 0.15,
      x1: w * 0.71,
      y1: h * 0.19,
      w0: 2.3,
      w1: 0.38,
      depth: 2,
    }),
  ];

  let seed = 4219;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const clusters: BlossomCluster[] = [];
  const buds: BudSpec[] = [];
  const spawnPts: [number, number][] = [];

  branches.forEach((b, bIdx) => {
    const num = b.depth === 0 ? 14 : b.depth === 1 ? 11 : 6;
    for (let i = 0; i < num; i++) {
      const t = 0.14 + (i / Math.max(1, num - 1)) * 0.86;
      const [bx, by] = cubicPoint(b, t);
      const spreadX = b.depth === 0 ? 34 : b.depth === 1 ? 26 : 18;
      const spreadY = b.depth === 0 ? 24 : b.depth === 1 ? 20 : 14;
      const x = bx + (rand() - 0.5) * spreadX;
      const y = by + (rand() - 0.5) * spreadY;
      if (y < -10 || y > h * 0.86) continue;

      const tint = rand();
      const layer = (i % 3 === 0 ? 0 : i % 3 === 1 ? 1 : 2) as 0 | 1 | 2;
      const r =
        (layer === 0 ? 5.2 : layer === 1 ? 6.6 : 7.8) +
        rand() * (layer === 2 ? 5.8 : 4.2);
      clusters.push({
        x,
        y,
        r,
        angle: rand() * Math.PI * 2,
        petals: 5,
        tint,
        layer,
        sideView: rand() < 0.22,
      });

      if (i % 2 === 0) spawnPts.push([x, y]);

      if (t > 0.62 && rand() < 0.38 && bIdx > 0) {
        const ang = rand() * Math.PI * 2;
        const dist = 8 + rand() * 8;
        buds.push({
          x: bx + Math.cos(ang) * dist,
          y: by + Math.sin(ang) * dist,
          stemDx: Math.cos(ang) * dist * 0.85,
          stemDy: Math.sin(ang) * dist * 0.85,
          size: 3.4 + rand() * 1.8,
          angle: ang + Math.PI * 0.5,
        });
      }
    }
  });

  // Soft ink-wash blossom canopy mist halo behind everything
  for (const c of clusters) {
    if (c.layer === 0) continue;
    const grad = ctx.createRadialGradient(c.x, c.y, 1, c.x, c.y, c.r * 2.25);
    if (isDark) {
      grad.addColorStop(0, `rgba(244, 246, 250, ${(0.06 + c.tint * 0.065).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(244, 246, 250, 0)');
    } else {
      grad.addColorStop(0, `rgba(24, 26, 34, ${(0.032 + c.tint * 0.03).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(24, 26, 34, 0)');
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.r * 2.25, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const c of clusters) {
    if (c.layer === 0) drawDetailedFlower(ctx, c, isDark, rand);
  }

  for (const b of branches) {
    drawCalligraphyBranch(ctx, b, isDark, rand);
  }

  for (const bud of buds) {
    drawBud(ctx, bud, isDark);
  }

  for (const c of clusters) {
    if (c.layer === 1) drawDetailedFlower(ctx, c, isDark, rand);
  }
  for (const c of clusters) {
    if (c.layer === 2) drawDetailedFlower(ctx, c, isDark, rand);
  }

  return { sprite, spawnPts };
}

/**
 * High-resolution monochrome Japanese sumi-e cherry blossom tree header animation.
 * Keeps the beloved sweeping trunk, moon, and tumbling petals while supersampling
 * cached offscreen artwork at Retina DPR for razor-sharp parent-anchored calligraphy branches,
 * radial-gradient petals, radiating stamens, and unopened sakura buds — cross-fading smoothly
 * across themes with zero pause or frame freeze.
 */
export function SakuraHeaderCanvas({ theme }: SakuraHeaderCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeRef = useRef<ThemeMode>(theme);
  const snapThemeRef = useRef<(() => void) | null>(null);

  useLayoutEffect(() => {
    themeRef.current = theme;
    if (document.documentElement.classList.contains('vt-active')) {
      snapThemeRef.current?.();
    }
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
    let height = 240;
    let spriteDpr = Math.min(window.devicePixelRatio || 1, 2);

    let treeCaches: Record<ThemeMode, ReturnType<typeof buildTreeSprite>> = {
      dark: buildTreeSprite(width, height, spriteDpr, true),
      light: buildTreeSprite(width, height, spriteDpr, false),
    };
    let petalSprites: Record<ThemeMode, HTMLCanvasElement[]> = {
      dark: [
        buildPetalSprite(7.2, spriteDpr, true, 0),
        buildPetalSprite(7.2, spriteDpr, true, 1),
        buildPetalSprite(7.2, spriteDpr, true, 2),
      ],
      light: [
        buildPetalSprite(7.2, spriteDpr, false, 0),
        buildPetalSprite(7.2, spriteDpr, false, 1),
        buildPetalSprite(7.2, spriteDpr, false, 2),
      ],
    };

    let petals: Petal[] = [];

    const createPetal = (randomizeY = false): Petal => {
      const spawns = treeCaches[themeRef.current].spawnPts;
      const anchor =
        spawns.length > 0 && !randomizeY
          ? spawns[Math.floor(Math.random() * spawns.length)]
          : [Math.random() * width, Math.random() * height * 0.85];
      const depth = 0.25 + Math.random() * 0.75;
      const roll = Math.random();
      const variant: 0 | 1 | 2 = roll < 0.52 ? 0 : roll < 0.82 ? 1 : 2;
      return {
        x: anchor[0] + (Math.random() - 0.5) * 38,
        y: randomizeY ? Math.random() * height : anchor[1],
        size: (0.44 + depth * 0.56) * (0.85 + Math.random() * 0.34),
        vx: -18 - Math.random() * 22 * depth,
        vy: 15 + Math.random() * 22 * depth,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 2.1,
        tilt: Math.random() * Math.PI * 2,
        vTilt: 1.3 + Math.random() * 2.2,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 1.0 + Math.random() * 1.35,
        swayAmp: 12 + Math.random() * 18,
        alpha: 0.42 + depth * 0.54,
        depth,
        variant,
      };
    };

    const rebuildAllCaches = () => {
      spriteDpr = Math.min(window.devicePixelRatio || 1, 2);
      treeCaches = {
        dark: buildTreeSprite(width, height, spriteDpr, true),
        light: buildTreeSprite(width, height, spriteDpr, false),
      };
      petalSprites = {
        dark: [
          buildPetalSprite(7.2, spriteDpr, true, 0),
          buildPetalSprite(7.2, spriteDpr, true, 1),
          buildPetalSprite(7.2, spriteDpr, true, 2),
        ],
        light: [
          buildPetalSprite(7.2, spriteDpr, false, 0),
          buildPetalSprite(7.2, spriteDpr, false, 1),
          buildPetalSprite(7.2, spriteDpr, false, 2),
        ],
      };
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(320, Math.round(rect.width || 920));
      height = Math.max(182, Math.round(rect.height || 240));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      rebuildAllCaches();
      const count = width < 640 ? 18 : Math.min(30, Math.max(22, Math.round(width / 30)));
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
    let darkMix = themeRef.current === 'dark' ? 1 : 0;

    const renderFrame = (dt: number) => {
      const targetMix = themeRef.current === 'dark' ? 1 : 0;
      const mixStep = dt > 0 ? Math.min(1, dt * 8.5) : 1;
      darkMix += (targetMix - darkMix) * mixStep;
      if (Math.abs(targetMix - darkMix) < 0.005) darkMix = targetMix;
      const lightMix = 1 - darkMix;

      elapsed += dt;
      ctx.clearRect(0, 0, width, height);

      const moonX = width * 0.31;
      const moonY = height * 0.44;
      const moonR = Math.min(width * 0.088, height * 0.3);

      const drawMoonLayer = (isDarkLayer: boolean, opacity: number) => {
        if (opacity <= 0.005) return;
        ctx.save();
        ctx.globalAlpha = opacity;

        if (isDarkLayer) {
          // Soft silvery nocturnal halo
          const haloGrad = ctx.createRadialGradient(
            moonX,
            moonY,
            moonR * 0.65,
            moonX,
            moonY,
            moonR * 2.4
          );
          haloGrad.addColorStop(0, 'rgba(244, 247, 252, 0.14)');
          haloGrad.addColorStop(0.48, 'rgba(210, 216, 228, 0.045)');
          haloGrad.addColorStop(1, 'rgba(210, 216, 228, 0)');
          ctx.fillStyle = haloGrad;
          ctx.beginPath();
          ctx.arc(moonX, moonY, moonR * 2.4, 0, Math.PI * 2);
          ctx.fill();

          // Crisp luminous ivory-silver full moon disc
          const discGrad = ctx.createRadialGradient(
            moonX - moonR * 0.22,
            moonY - moonR * 0.24,
            moonR * 0.08,
            moonX,
            moonY,
            moonR
          );
          discGrad.addColorStop(0, 'rgba(252, 253, 255, 0.24)');
          discGrad.addColorStop(0.75, 'rgba(232, 236, 244, 0.15)');
          discGrad.addColorStop(1, 'rgba(220, 226, 236, 0.09)');
          ctx.fillStyle = discGrad;
          ctx.beginPath();
          ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
          ctx.fill();

          // Whisper-thin bright lunar edge
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.26)';
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          // Soft smoky sumi-e ink halo mirroring dark mode's nocturnal glow
          const haloGrad = ctx.createRadialGradient(
            moonX,
            moonY,
            moonR * 0.72,
            moonX,
            moonY,
            moonR * 2.35
          );
          haloGrad.addColorStop(0, 'rgba(24, 28, 36, 0.11)');
          haloGrad.addColorStop(0.48, 'rgba(38, 44, 56, 0.038)');
          haloGrad.addColorStop(1, 'rgba(38, 44, 56, 0)');
          ctx.fillStyle = haloGrad;
          ctx.beginPath();
          ctx.arc(moonX, moonY, moonR * 2.35, 0, Math.PI * 2);
          ctx.fill();

          // Dimensional dark shady full moon disc
          const discGrad = ctx.createRadialGradient(
            moonX - moonR * 0.24,
            moonY - moonR * 0.26,
            moonR * 0.08,
            moonX,
            moonY,
            moonR
          );
          discGrad.addColorStop(0, 'rgba(72, 76, 88, 0.14)');
          discGrad.addColorStop(0.58, 'rgba(30, 34, 44, 0.23)');
          discGrad.addColorStop(0.88, 'rgba(18, 21, 30, 0.31)');
          discGrad.addColorStop(1, 'rgba(14, 16, 24, 0.35)');
          ctx.fillStyle = discGrad;
          ctx.beginPath();
          ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
          ctx.fill();

          // Clipped subtle ink-wash shadows (faint lunar maria & lower-right shade)
          ctx.save();
          ctx.beginPath();
          ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
          ctx.clip();

          const shadeA = ctx.createRadialGradient(
            moonX + moonR * 0.32,
            moonY + moonR * 0.28,
            moonR * 0.04,
            moonX + moonR * 0.28,
            moonY + moonR * 0.24,
            moonR * 0.62
          );
          shadeA.addColorStop(0, 'rgba(16, 18, 26, 0.22)');
          shadeA.addColorStop(0.65, 'rgba(22, 26, 36, 0.09)');
          shadeA.addColorStop(1, 'rgba(22, 26, 36, 0)');
          ctx.fillStyle = shadeA;
          ctx.beginPath();
          ctx.arc(moonX + moonR * 0.28, moonY + moonR * 0.24, moonR * 0.62, 0, Math.PI * 2);
          ctx.fill();

          const shadeB = ctx.createRadialGradient(
            moonX - moonR * 0.18,
            moonY + moonR * 0.34,
            moonR * 0.02,
            moonX - moonR * 0.16,
            moonY + moonR * 0.32,
            moonR * 0.42
          );
          shadeB.addColorStop(0, 'rgba(20, 24, 34, 0.13)');
          shadeB.addColorStop(1, 'rgba(20, 24, 34, 0)');
          ctx.fillStyle = shadeB;
          ctx.beginPath();
          ctx.arc(moonX - moonR * 0.16, moonY + moonR * 0.32, moonR * 0.42, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          // Crisp sumi-e ink lunar edge mirroring dark mode's bright rim
          const rimGrad = ctx.createLinearGradient(
            moonX - moonR,
            moonY - moonR,
            moonX + moonR,
            moonY + moonR
          );
          rimGrad.addColorStop(0, 'rgba(24, 26, 36, 0.26)');
          rimGrad.addColorStop(0.55, 'rgba(18, 20, 28, 0.4)');
          rimGrad.addColorStop(1, 'rgba(14, 16, 24, 0.46)');
          ctx.strokeStyle = rimGrad;
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.restore();
      };

      drawMoonLayer(false, lightMix);
      drawMoonLayer(true, darkMix);

      // Gentle breeze sway on cached high-DPR sumi-e sakura sprites with smooth theme cross-fade
      const sway = Math.sin(elapsed * 0.62) * 0.0075 + Math.sin(elapsed * 1.32) * 0.0026;
      const shiftX = Math.sin(elapsed * 0.5) * 2.0;
      ctx.save();
      ctx.translate(width * 0.88 + shiftX, 0);
      ctx.rotate(sway);
      ctx.translate(-width * 0.88, 0);
      if (lightMix > 0.005) {
        ctx.globalAlpha = lightMix;
        ctx.drawImage(treeCaches.light.sprite, 0, 0, width, height);
      }
      if (darkMix > 0.005) {
        ctx.globalAlpha = darkMix;
        ctx.drawImage(treeCaches.dark.sprite, 0, 0, width, height);
      }
      ctx.restore();

      // Falling & tumbling sakura petals via supersampled pre-rendered sprites
      const gust = Math.sin(elapsed * 0.42) * 14 + Math.cos(elapsed * 0.85) * 6;
      const pLogicalHalf = (petalSprites.dark[0].width / spriteDpr) * 0.5;
      const pLogicalDim = petalSprites.dark[0].width / spriteDpr;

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

        const fadeY = Math.max(
          0,
          Math.min(1, 1 - Math.max(0, (p.y - height * 0.58) / (height * 0.42)))
        );
        const alpha = p.alpha * fadeY;
        if (alpha <= 0.03) continue;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(p.size * (0.35 + 0.65 * Math.abs(Math.cos(p.tilt))), p.size);
        if (lightMix > 0.005) {
          ctx.globalAlpha = alpha * lightMix;
          ctx.drawImage(petalSprites.light[p.variant], -pLogicalHalf, -pLogicalHalf, pLogicalDim, pLogicalDim);
        }
        if (darkMix > 0.005) {
          ctx.globalAlpha = alpha * darkMix;
          ctx.drawImage(petalSprites.dark[p.variant], -pLogicalHalf, -pLogicalHalf, pLogicalDim, pLogicalDim);
        }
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
      renderFrame(dt);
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

    snapThemeRef.current = () => {
      darkMix = themeRef.current === 'dark' ? 1 : 0;
      if (inView) renderFrame(0);
    };
    renderFrame(0.016);
    startLoop();

    return () => {
      snapThemeRef.current = null;
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="no-print relative w-full h-[186px] sm:h-[240px] overflow-hidden select-none pointer-events-none"
      aria-hidden="true"
    >
      <canvas
        ref={canvasRef}
        data-symbiote-invert="true"
        className="w-full h-full block"
        style={{ willChange: 'transform', transform: 'translateZ(0)' }}
      />
      {/* Seamless fade blending bottom and sides straight into the main body window */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to bottom, transparent 50%, color-mix(in srgb, var(--bg-canvas) 54%, transparent) 80%, var(--bg-canvas) 100%)',
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to right, var(--bg-canvas) 0%, color-mix(in srgb, var(--bg-canvas) 45%, transparent) 3.5%, transparent 10%, transparent 90%, color-mix(in srgb, var(--bg-canvas) 45%, transparent) 96.5%, var(--bg-canvas) 100%)',
        }}
      />
    </div>
  );
}

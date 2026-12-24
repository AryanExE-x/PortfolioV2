import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clamp,
  smooth,
  computeSymbioteDuration,
  computeSymbioteDpr,
  computeSymbioteScale,
  shouldPunchSymbioteHole,
  resolveSymbioteOrigin,
} from './symbiote';
import { ACTIVE_THEME_TRANSITION, STORAGE_THEME_KEY } from './themeTransitions';

test('active transition is reverted to classic with saved storage key', () => {
  assert.equal(ACTIVE_THEME_TRANSITION, 'classic');
  assert.equal(STORAGE_THEME_KEY, 'flagship_portfolio_theme_v1');
});

test('clamp and smooth bound and ease values accurately', () => {
  assert.equal(clamp(-2), 0);
  assert.equal(clamp(0.4), 0.4);
  assert.equal(clamp(3), 1);

  assert.equal(smooth(-1), 0);
  assert.equal(smooth(0), 0);
  assert.equal(smooth(0.5), 0.5);
  assert.equal(smooth(1), 1);
  assert.equal(smooth(2), 1);
  assert.ok(smooth(0.25) < 0.25);
  assert.ok(smooth(0.75) > 0.75);
});

test('computeSymbioteDuration matches exact repo defaults for desktop and mobile', () => {
  assert.equal(computeSymbioteDuration(true, false), 1780);
  assert.equal(computeSymbioteDuration(false, false), 1620);
  assert.equal(computeSymbioteDuration(true, true), 1280);
  assert.equal(computeSymbioteDuration(false, true), 1140);
  assert.equal(computeSymbioteDuration(true, true, 0), 0);
  assert.equal(computeSymbioteDuration(false, false, 900), 900);
});

test('computeSymbioteDpr caps pixel budget smoothly on desktop and phone', () => {
  const desktopDpr = computeSymbioteDpr(1440, 900, 2, false);
  const mobileDpr = computeSymbioteDpr(390, 844, 3, true);
  const hugeDesktopDpr = computeSymbioteDpr(2560, 1440, 2, false);

  assert.ok(desktopDpr <= 1.25 && desktopDpr > 0.9);
  assert.ok(mobileDpr <= 1.25 && mobileDpr > 1.0);
  assert.ok(hugeDesktopDpr < desktopDpr);
});

test('computeSymbioteScale adapts to viewport size and far distance', () => {
  const desktop = computeSymbioteScale(1440, 900, 1600, false);
  const mobile = computeSymbioteScale(390, 844, 900, true);
  assert.ok(desktop > mobile);
  assert.ok(desktop <= 1.55);
  assert.ok(mobile <= 390 / 530 + 0.001);
});

test('shouldPunchSymbioteHole protects media while letting ambient monochrome canvases invert', () => {
  assert.equal(shouldPunchSymbioteHole({ hasInvertAttr: false }), true);
  assert.equal(shouldPunchSymbioteHole({ hasInvertAttr: true }), false);
});

test('resolveSymbioteOrigin prefers explicit coordinates, then button rect, then top center', () => {
  assert.deepEqual(
    resolveSymbioteOrigin(1440, 900, { x: 100, y: 50 }, { left: 10, top: 10, width: 40, height: 40 }),
    { x: 100, y: 50 }
  );
  assert.deepEqual(
    resolveSymbioteOrigin(1440, 900, undefined, { left: 100, top: 20, width: 36, height: 36 }),
    { x: 118, y: 38 }
  );
  assert.deepEqual(resolveSymbioteOrigin(1440, 900, undefined, null), { x: 720, y: 32 });
});

import { TAU, offsetDir, angleBetween } from '@/math/sphere.js';
import { terrainHeight } from './terrain.js';
import { pathDistance } from './paths.js';

/**
 * Random points inside a circular zone, skipping water, paths, existing colliders
 * and `avoid` circles. Calls `onPoint(dir)` for each accepted point right away,
 * so objects placed with `collide` block later points.
 */
export function scatter(ctx, opts, onPoint) {
  const {
    center, radius, count, avoid = [], clearance = 0.8,
    minHeight = 0.15, maxHeight = 99, gap = 0.04, pathMargin = 0.06,
  } = opts;
  const accepted = [];
  let tries = count * 40;
  while (accepted.length < count && tries-- > 0) {
    const d = offsetDir(center, radius * Math.sqrt(ctx.rng()), ctx.rng() * TAU);
    const h = terrainHeight(d);
    if (h < minHeight || h > maxHeight) continue;
    if (pathDistance(d) < pathMargin) continue;
    if (avoid.some((a) => angleBetween(a.dir, d) < a.radius)) continue;
    if (ctx.isBlocked(d, clearance)) continue;
    if (accepted.some((o) => angleBetween(o, d) < gap)) continue;
    accepted.push(d);
    onPoint(d);
  }
  return accepted;
}

/** Scatters instances produced by `make()` and places each one. */
export const scatterProps = (ctx, opts, make, placeOpts = {}) =>
  scatter(ctx, opts, (dir) => ctx.place(make(), dir, placeOpts));

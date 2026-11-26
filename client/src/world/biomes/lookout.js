import { offsetDir } from '@/math/sphere.js';
import { scatterProps } from '../scatter.js';
import { createTree, createBench, createFlowers } from '../props/index.js';

/** Hilltop with a lone cherry tree and a bench to look out from. */
export function buildLookout(ctx) {
  const { center, radius } = ctx.biome('lookout');

  ctx.place(createTree({ leaf: 'leafPink', leafAlt: 'leafPinkLight', scale: 1.6 }), center, {
    collide: 1.2,
  });
  ctx.place(createBench(), offsetDir(center, radius * 0.22, 1.2), { facing: center, collide: 1 });
  ctx.placeLamp(offsetDir(center, radius * 0.3, 3.8));
  scatterProps(ctx, { center, radius: radius * 0.8, count: 14, clearance: 0.2 }, () =>
    createFlowers(ctx.rng));
}

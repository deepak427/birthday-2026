import { scatterProps } from '../scatter.js';
import { randomTree, createBush, createRock, createFlowers } from '../props/index.js';

/** Dense blob-foliage woods with a small open clearing in the middle. */
export function buildForest(ctx) {
  const { center, radius } = ctx.biome('forest');
  const zone = { center, radius, avoid: [{ dir: center, radius: 0.08 }] };

  scatterProps(ctx, { ...zone, count: 70 }, () => randomTree(ctx.rng, 0.15), { collide: 0.6 });
  scatterProps(ctx, { ...zone, count: 30, clearance: 0.3 }, () => createBush(), { collide: 0.5 });
  scatterProps(ctx, { ...zone, count: 8 }, () => createRock(0.8 + ctx.rng() * 0.8), { collide: 0.8 });
  scatterProps(ctx, { ...zone, count: 14, clearance: 0.2 }, () => createFlowers(ctx.rng));
}

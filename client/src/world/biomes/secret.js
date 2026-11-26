import { TAU, offsetDir } from '@/math/sphere.js';
import { scatterProps } from '../scatter.js';
import { createTree, createFlowers } from '../props/index.js';

const pinkTree = (scale) => createTree({ leaf: 'leafPink', leafAlt: 'leafPinkLight', scale });

/** Hidden grove: ring of cherry trees with one narrow gap, around the last house. */
export function buildSecret(ctx) {
  const { center, radius } = ctx.biome('secret');
  const COUNT = 18;
  const GAP_AT = 9; // index of the missing tree

  for (let i = 0; i < COUNT; i++) {
    if (i === GAP_AT) continue;
    const dir = offsetDir(center, radius * 0.9, (i * TAU) / COUNT);
    ctx.place(pinkTree(1.1 + ctx.rng() * 0.5), dir, { collide: 0.9 });
    const outer = offsetDir(center, radius * 1.05, ((i + 0.5) * TAU) / COUNT);
    ctx.place(pinkTree(1.3 + ctx.rng() * 0.5), outer, { collide: 0.9 });
  }
  ctx.placeLamp(offsetDir(center, radius * 0.5, 3));
  scatterProps(ctx, { center, radius: radius * 0.75, count: 20, clearance: 0.2 }, () =>
    createFlowers(ctx.rng));
}

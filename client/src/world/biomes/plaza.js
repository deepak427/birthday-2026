import { TAU, offsetDir } from '@/math/sphere.js';
import { scatterProps } from '../scatter.js';
import { pathDistance } from '../paths.js';
import { createTree, createBench, createFlowers } from '../props/index.js';

/** Town plaza: big cherry tree, benches and lamps, with two puzzle houses nearby. */
export function buildPlaza(ctx) {
  const { center, radius } = ctx.biome('plaza');
  const free = (dir, margin) => pathDistance(dir) > 0.07 && !ctx.isBlocked(dir, margin);

  ctx.place(
    createTree({ leaf: 'leafPink', leafAlt: 'leafPinkLight', scale: 1.8 }),
    center,
    { collide: 1.2 },
  );

  for (let i = 0; i < 4; i++) {
    const az = (i * TAU) / 4 + 0.4;
    const bench = offsetDir(center, radius * 0.4, az);
    if (free(bench, 0.8)) ctx.place(createBench(), bench, { facing: center, collide: 1 });
    const lamp = offsetDir(center, radius * 0.62, az + TAU / 8);
    if (free(lamp, 0.5)) ctx.placeLamp(lamp);
  }

  scatterProps(ctx, { center, radius, count: 18, clearance: 0.2 }, () => createFlowers(ctx.rng));
}

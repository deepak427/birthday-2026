import { scatterProps } from '../scatter.js';
import { createPalm, createUmbrella, createRock } from '../props/index.js';

/** Shoreline ring around the water basin. */
export function buildBeach(ctx) {
  const { center, radius } = ctx.biome('beach');
  const shore = { center, radius, minHeight: -0.3, maxHeight: 0.8 };

  scatterProps(ctx, { ...shore, count: 10 }, () => createPalm(), { collide: 0.5 });
  scatterProps(ctx, { ...shore, count: 3, clearance: 2 }, () =>
    createUmbrella({ color: ctx.rng() < 0.5 ? 'red' : 'blue', towel: ctx.rng() < 0.5 ? 'yellow' : 'pink' }),
    { collide: 0.4 });
  scatterProps(ctx, { ...shore, count: 8 }, () => createRock(0.6 + ctx.rng() * 0.8), { collide: 0.7 });
}

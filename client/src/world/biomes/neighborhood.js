import { TAU, offsetDir, latLonToDir } from '@/math/sphere.js';
import { SPAWN } from '@/data/biomes.js';
import { scatterProps } from '../scatter.js';
import { pathDistance } from '../paths.js';
import { randomTree, createBush, createFlowers } from '../props/index.js';

/** Start area. The 5 puzzle houses are placed beforehand (world/houses.js). */
export function buildNeighborhood(ctx) {
  const { center, radius } = ctx.biome('neighborhood');

  for (let i = 0; i < 3; i++) {
    const dir = offsetDir(center, radius * 0.38, (i * TAU) / 3 + 1);
    if (pathDistance(dir) > 0.07 && !ctx.isBlocked(dir, 0.5)) {
      ctx.placeLamp(dir);
    }
  }

  // Keep the spawn point and the camera behind it (~10 units) free of trees and bushes.
  const spawn = latLonToDir(SPAWN.lat, SPAWN.lon);
  const zone = {
    center, radius,
    avoid: [{ dir: center, radius: 0.1 }, { dir: spawn, radius: 0.24 }],
  };
  scatterProps(ctx, { ...zone, count: 9 }, () => randomTree(ctx.rng, 0.3), { collide: 0.6 });
  scatterProps(ctx, { ...zone, count: 16, clearance: 0.3 }, () => createBush(), { collide: 0.5 });
  scatterProps(ctx, { ...zone, count: 22, clearance: 0.2 }, () => createFlowers(ctx.rng));
}

import { placePuzzleHouses } from '../houses.js';
import { buildNeighborhood } from './neighborhood.js';
import { buildPlaza } from './plaza.js';
import { buildForest } from './forest.js';
import { buildBeach } from './beach.js';
import { buildLookout } from './lookout.js';
import { buildSecret } from './secret.js';

/** Order matters: houses first, then biomes claim the remaining space. */
export function buildBiomes(ctx) {
  placePuzzleHouses(ctx);
  [buildNeighborhood, buildPlaza, buildLookout, buildBeach, buildSecret, buildForest].forEach((b) =>
    b(ctx));
}

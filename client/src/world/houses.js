import { Vector3 } from 'three';
import { HOUSES } from '@/data/houses.js';
import { offsetDir } from '@/math/sphere.js';
import { PuzzleHouse } from '@/entities/house/PuzzleHouse.js';
import { terrainHeight } from './terrain.js';
import { pathDistance } from './paths.js';

/** Finds a free, dry spot near the requested ring/azimuth, fanning outward until one fits. */
function findSite(ctx, { center, radius }, { ring, az, day }) {
  for (let r = 0; r < 8; r++) {
    for (let s = 0; s < 32; s++) {
      const a = az + (s % 2 ? 1 : -1) * Math.ceil(s / 2) * 0.18;
      const dir = offsetDir(center, radius * (ring + r * 0.05), a);
      if (terrainHeight(dir) < -0.15) continue;
      if (pathDistance(dir) < 0.1 || ctx.isBlocked(dir, 3.2)) continue;
      return dir;
    }
  }
  throw new Error(`No site found for house ${day}`);
}

/** Places all puzzle houses first so scatter/props route around them. */
export function placePuzzleHouses(ctx) {
  ctx.landmarks.houses = HOUSES.map((def) => {
    const biome = ctx.biome(def.biome);
    const house = new PuzzleHouse(def);
    ctx.place(house.object, findSite(ctx, biome, def), {
      facing: biome.center, collide: 2.8, parent: ctx.special,
    });
    placeDoorLamp(ctx, house);
    return house;
  });
}

/** A street lamp beside every door, so each house is lit at night. */
function placeDoorLamp(ctx, house) {
  house.object.updateMatrixWorld();
  // Front corners, just outside the house's collision circle (radius 2.8).
  const spots = [[2.3, -2.6], [-2.3, -2.6], [2.7, -2.0], [-2.7, -2.0], [2.0, -3.2], [-2.0, -3.2]];
  for (const [x, z] of spots) {
    const dir = house.object.localToWorld(new Vector3(x, 0, z)).normalize();
    if (!ctx.isBlocked(dir, 0.35) && pathDistance(dir) > 0.03) {
      ctx.placeLamp(dir);
      return;
    }
  }
}

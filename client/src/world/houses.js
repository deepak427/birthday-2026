import { Vector3 } from 'three';
import { HOUSES } from '@/data/houses.js';
import { config } from '@/core/config.js';
import { offsetDir, projectOnTangent } from '@/math/sphere.js';
import { PuzzleHouse } from '@/entities/house/PuzzleHouse.js';
import { terrainHeight, WATER_LEVEL } from './terrain.js';
import { pathDistance } from './paths.js';

const R = config.planetRadius;
const DOOR = 1.62; // door distance from the house center
const _t = new Vector3();

/** Unit direction `dist` world units from `dir` along the tangent pointing at `toward` (sign -1 = away). */
function stepToward(dir, toward, dist, sign = 1) {
  projectOnTangent(_t.copy(toward).sub(dir), dir).normalize().multiplyScalar(sign);
  return dir.clone().multiplyScalar(R).addScaledVector(_t, dist).normalize();
}

/** The ground in front of the door must be dry land (she has to stand there to open it). */
function frontIsDry(dir, center, sign) {
  return [1.2, 2.0, 3.0, 4.0].every((d) => terrainHeight(stepToward(dir, center, DOOR + d, sign)) > WATER_LEVEL + 0.4);
}

/**
 * Finds a free, dry spot near the requested ring/azimuth, fanning outward until one fits.
 * The door faces the area's center, unless that side is water (e.g. the beach: the center
 * is the lake), then it faces away, toward land. Returns { dir, facing }.
 */
function findSite(ctx, { center, radius }, { ring, az, day }) {
  for (let r = 0; r < 8; r++) {
    for (let s = 0; s < 32; s++) {
      const a = az + (s % 2 ? 1 : -1) * Math.ceil(s / 2) * 0.18;
      const dir = offsetDir(center, radius * (ring + r * 0.05), a);
      if (terrainHeight(dir) < -0.15) continue;
      if (pathDistance(dir) < 0.1 || ctx.isBlocked(dir, 3.2)) continue;
      if (frontIsDry(dir, center, 1)) return { dir, facing: center };
      if (frontIsDry(dir, center, -1)) return { dir, facing: stepToward(dir, center, 10, -1) };
    }
  }
  throw new Error(`No site found for house ${day}`);
}

/** Places all puzzle houses first so scatter/props route around them. */
export function placePuzzleHouses(ctx) {
  ctx.landmarks.houses = HOUSES.map((def) => {
    const biome = ctx.biome(def.biome);
    const house = new PuzzleHouse(def);
    const { dir, facing } = findSite(ctx, biome, def);
    ctx.place(house.object, dir, { facing, collide: 2.8, parent: ctx.special });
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

import { Group, Vector3 } from 'three';
import { config } from '@/core/config.js';
import { BIOMES } from '@/data/biomes.js';
import { mulberry32 } from '@/math/random.js';
import {
  DEG, TAU, latLonToDir, projectOnTangent, tangentFromYaw, orientationFromUp,
} from '@/math/sphere.js';
import { terrainHeight } from './terrain.js';
import { createLamp, LAMP_BULB } from './props/lamp.js';

const R = config.planetRadius;
const _pos = new Vector3();
const _up = new Vector3();
const _fwd = new Vector3();

/**
 * Shared toolbox handed to every biome builder: seeded rng, placement on the sphere,
 * collision registry, and groups for batched decor vs. special (interactive) objects.
 */
export function createContext() {
  const rng = mulberry32(2026);
  const decor = new Group(); // baked into a single mesh later
  const special = new Group(); // stays separate (puzzle houses, NPCs, ...)
  const colliders = []; // { dir, ang } circles on the sphere
  const landmarks = { lamps: [] }; // named things other systems need (houses, lamp bulbs, ...)
  const biomeCache = new Map();

  /**
   * Puts `obj` on the surface at unit direction `dir`, upright.
   * `facing`: unit direction to look toward; otherwise `yaw` (random by default).
   * `collide`: blocking radius in world units.
   */
  function place(obj, dir, opts = {}) {
    const { yaw = rng() * TAU, facing = null, lift = 0, collide = 0, parent = decor } = opts;
    _up.copy(dir).normalize();
    _pos.copy(_up).multiplyScalar(R + terrainHeight(_up) + lift - 0.05);
    _fwd.set(0, 0, 0);
    if (facing) projectOnTangent(_fwd.copy(facing).multiplyScalar(R).sub(_pos), _up);
    if (_fwd.lengthSq() < 1e-8) tangentFromYaw(_up, yaw, _fwd);

    obj.position.copy(_pos);
    orientationFromUp(_up, _fwd, obj.quaternion);
    parent.add(obj);
    if (collide > 0) colliders.push({ dir: _up.clone(), ang: collide / R });
    return obj;
  }

  /** True if a unit direction is inside any collider (plus `margin` world units). */
  function isBlocked(dir, margin = 0) {
    for (const c of colliders) {
      if (dir.dot(c.dir) > Math.cos(c.ang + margin / R)) return true;
    }
    return false;
  }

  /** Biome center (unit vector) and radius (radians). */
  function biome(id) {
    if (!biomeCache.has(id)) {
      const b = BIOMES[id];
      biomeCache.set(id, { center: latLonToDir(b.lat, b.lon), radius: b.radius * DEG });
    }
    return biomeCache.get(id);
  }

  /** Street lamp; remembers the bulb position so it can glow at night. */
  function placeLamp(dir) {
    const lamp = place(createLamp(), dir, { collide: 0.3 });
    lamp.updateMatrix();
    landmarks.lamps.push(LAMP_BULB.clone().applyMatrix4(lamp.matrix));
    return lamp;
  }

  return { rng, decor, special, colliders, landmarks, place, placeLamp, isBlocked, biome };
}

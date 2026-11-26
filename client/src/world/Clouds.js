import { Group, SphereGeometry, Vector3 } from 'three';
import { config } from '@/core/config.js';
import { part, buildMesh } from './builders/parts.js';

const puff = new SphereGeometry(1, 8, 6);

/** A few low-poly clouds drifting slowly around the planet. */
export function createClouds(rng, count = 12) {
  const parts = [];
  const dir = new Vector3();
  for (let i = 0; i < count; i++) {
    dir.set(rng() - 0.5, rng() - 0.5, rng() - 0.5).normalize();
    const base = dir.clone().multiplyScalar(config.planetRadius + 22 + rng() * 8);
    for (let k = 0; k < 4; k++) {
      const r = 1.6 + rng() * 1.6;
      parts.push(
        part(puff, 'white', {
          pos: [base.x + (k - 1.5) * 2 + rng(), base.y + rng(), base.z + rng() * 2],
          scale: [r * 1.4, r * 0.8, r],
        }),
      );
    }
  }
  const object = new Group();
  object.add(buildMesh(parts));
  return { object, update: (dt) => (object.rotation.y += dt * 0.015) };
}

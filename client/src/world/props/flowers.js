import { CylinderGeometry, SphereGeometry } from 'three';
import { part, buildMesh } from '../builders/parts.js';

const stem = new CylinderGeometry(0.02, 0.02, 0.35, 4);
const head = new SphereGeometry(0.1, 6, 5);
const COLORS = ['pink', 'yellow', 'white', 'orange', 'purple'];

/** Small patch of flowers. */
export function createFlowers(rng, count = 5) {
  const parts = [];
  for (let i = 0; i < count; i++) {
    const x = (rng() - 0.5) * 1.1;
    const z = (rng() - 0.5) * 1.1;
    parts.push(part(stem, 'leafDark', { pos: [x, 0.17, z] }));
    parts.push(part(head, COLORS[Math.floor(rng() * COLORS.length)], { pos: [x, 0.38, z] }));
  }
  return buildMesh(parts);
}

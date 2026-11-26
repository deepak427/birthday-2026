import { CylinderGeometry, SphereGeometry, ConeGeometry, Vector3 } from 'three';
import { part, buildMesh } from '../builders/parts.js';

/** Bulb center in lamp-local space (where the night glow sits). */
export const LAMP_BULB = new Vector3(0, 3.15, 0);

export function createLamp() {
  return buildMesh([
    part(new CylinderGeometry(0.07, 0.1, 3, 6), 'stoneDark', { pos: [0, 1.5, 0] }),
    part(new SphereGeometry(0.24, 10, 8), 'lampGlow', { pos: LAMP_BULB.toArray() }),
    part(new ConeGeometry(0.34, 0.25, 8), 'stoneDark', { pos: [0, 3.5, 0] }),
  ]);
}

import { BoxGeometry, ConeGeometry, CylinderGeometry } from 'three';
import { part, buildMesh } from '../builders/parts.js';

/** Beach umbrella with a towel in front (-Z). */
export function createUmbrella({ color = 'red', towel = 'yellow' } = {}) {
  return buildMesh([
    part(new CylinderGeometry(0.04, 0.04, 2.4, 5), 'white', { pos: [0, 1.2, 0] }),
    part(new ConeGeometry(1.5, 0.6, 8), color, { pos: [0, 2.5, 0] }),
    part(new ConeGeometry(0.5, 0.25, 8), 'white', { pos: [0, 2.75, 0] }),
    part(new BoxGeometry(1.2, 0.04, 2), towel, { pos: [0, 0.03, -1.3] }),
  ]);
}

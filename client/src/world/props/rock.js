import { IcosahedronGeometry } from 'three';
import { part, buildMesh } from '../builders/parts.js';

const geo = new IcosahedronGeometry(1, 0);

export function createRock(scale = 1) {
  const mesh = buildMesh([
    part(geo, 'stone', { pos: [0, 0.3, 0], scale: [0.9, 0.6, 0.8] }),
    part(geo, 'stoneDark', { pos: [0.7, 0.15, 0.3], scale: [0.45, 0.3, 0.4] }),
  ]);
  mesh.scale.setScalar(scale);
  return mesh;
}

import { IcosahedronGeometry, Vector3 } from 'three';
import { part, buildMesh, softenNormals } from '../builders/parts.js';

const blobGeo = new IcosahedronGeometry(1, 1);
const center = new Vector3(0, 0.5, 0);

export function createBush({ color = 'leafDark', alt = 'leaf' } = {}) {
  const blob = (x, z, r, c) =>
    softenNormals(part(blobGeo, c, { pos: [x, 0.45 * r, z], scale: [r, r * 0.8, r] }), center);
  return buildMesh([blob(0, 0, 0.7, color), blob(0.55, 0.15, 0.5, alt), blob(-0.5, -0.1, 0.45, alt)]);
}

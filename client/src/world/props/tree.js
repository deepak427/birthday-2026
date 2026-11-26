import { CylinderGeometry, IcosahedronGeometry, Vector3 } from 'three';
import { part, buildMesh, softenNormals } from '../builders/parts.js';

const trunkGeo = new CylinderGeometry(0.2, 0.3, 2.2, 6);
const blobGeo = new IcosahedronGeometry(1, 1);
const crown = new Vector3(0, 3.1, 0);

const BLOBS = [
  [0, 3.2, 0, 1.45, 0],
  [0.85, 2.7, 0.3, 1.0, 1],
  [-0.75, 2.8, -0.4, 1.05, 1],
  [0.1, 3.95, 0.2, 0.95, 1],
  [-0.2, 2.7, 0.8, 0.9, 0],
];

/** Puffy "blob" tree with radial normals so it shades softly. */
export function createTree({ leaf = 'leaf', leafAlt = 'leafLight', scale = 1 } = {}) {
  const parts = [part(trunkGeo, 'trunk', { pos: [0, 1.1, 0] })];
  for (const [x, y, z, r, alt] of BLOBS) {
    const g = part(blobGeo, alt ? leafAlt : leaf, { pos: [x, y, z], scale: [r, r * 0.9, r] });
    parts.push(softenNormals(g, crown));
  }
  const mesh = buildMesh(parts);
  mesh.scale.setScalar(scale);
  return mesh;
}

/** Random variation: mostly green, some cherry-blossom pink. */
export function randomTree(rng, pinkChance = 0.25) {
  const pink = rng() < pinkChance;
  return createTree({
    leaf: pink ? 'leafPink' : rng() < 0.5 ? 'leaf' : 'leafDark',
    leafAlt: pink ? 'leafPinkLight' : 'leafLight',
    scale: 0.8 + rng() * 0.6,
  });
}

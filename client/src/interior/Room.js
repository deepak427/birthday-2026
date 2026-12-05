import { Group, BoxGeometry, CylinderGeometry, SphereGeometry, IcosahedronGeometry, Vector3 } from 'three';
import { part, buildMesh, softenNormals } from '@/world/builders/parts.js';
import { WALL_H, TABLE } from './layout.js';

const box = new BoxGeometry(1, 1, 1);
const cyl = (r, h, n = 16) => new CylinderGeometry(r, r, h, n);

/** Side table with a lamp at TABLE (the letter sits here too). */
export function tableParts() {
  return [
    part(cyl(0.65, 0.07, 20), 'woodDark', { pos: [TABLE.x, TABLE.top, TABLE.z] }),
    part(cyl(0.07, TABLE.top, 8), 'wood', { pos: [TABLE.x, TABLE.top / 2, TABLE.z] }),
    part(cyl(0.3, 0.06, 12), 'wood', { pos: [TABLE.x, 0.03, TABLE.z] }),
    part(cyl(0.12, 0.04), 'stoneDark', { pos: [TABLE.x - 0.4, TABLE.top + 0.05, TABLE.z - 0.1] }),
    part(cyl(0.025, 0.45), 'stoneDark', { pos: [TABLE.x - 0.4, TABLE.top + 0.28, TABLE.z - 0.1] }),
    part(new SphereGeometry(0.17, 12, 10), 'lampGlow', { pos: [TABLE.x - 0.4, TABLE.top + 0.58, TABLE.z - 0.1] }),
  ];
}

/** Static dollhouse room: open on the +Z side (camera side). Back wall front face at z = -3.5. */
export function buildRoom(wallColor) {
  const wall = (x, z, sx, sz) =>
    part(box, wallColor, { pos: [x, WALL_H / 2, z], scale: [sx, WALL_H, sz] });
  const parts = [
    part(box, 'wood', { pos: [0, -0.1, 0], scale: [9, 0.2, 7.2] }), // floor
    wall(0, -3.6, 9, 0.2),
    wall(-4.6, 0, 0.2, 7.2),
    wall(4.6, 0, 0.2, 7.2),
    part(box, 'woodDark', { pos: [0, 0.15, -3.45], scale: [8.8, 0.3, 0.1] }), // baseboard
    part(cyl(2.1, 0.04, 24), 'pink', { pos: [0, 0.02, 0.8], scale: [1.2, 1, 0.8] }), // rug
    part(cyl(1.6, 0.05, 24), 'cream', { pos: [0, 0.045, 0.8], scale: [1.2, 1, 0.8] }),
    // window, left of the board
    part(box, 'white', { pos: [-3.65, 2.7, -3.46], scale: [1.5, 1.8, 0.1] }),
    part(box, 'glass', { pos: [-3.65, 2.7, -3.4], scale: [1.25, 1.55, 0.1] }),
    part(box, 'white', { pos: [-3.65, 2.7, -3.36], scale: [0.08, 1.55, 0.06] }),
    part(box, 'white', { pos: [-3.65, 2.7, -3.36], scale: [1.25, 0.08, 0.06] }),
    ...tableParts(),
  ];

  // Potted plants.
  const leaf = new IcosahedronGeometry(1, 1);
  for (const [x, z] of [[4.1, 0.8], [-4.1, 0.6]]) {
    const c = new Vector3(x, 1.0, z);
    parts.push(part(cyl(0.3, 0.5), 'roofRed', { pos: [x, 0.25, z] }));
    parts.push(softenNormals(part(leaf, 'leaf', { pos: [x, 0.95, z], scale: [0.55, 0.6, 0.55] }), c));
    parts.push(softenNormals(part(leaf, 'leafLight', { pos: [x + 0.2, 1.3, z + 0.1], scale: [0.4, 0.4, 0.4] }), c));
  }

  const group = new Group();
  group.add(buildMesh(parts));
  return group;
}

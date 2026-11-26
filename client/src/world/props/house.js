import { BoxGeometry, ConeGeometry } from 'three';
import { part, buildMesh } from '../builders/parts.js';

const box = new BoxGeometry(1, 1, 1);
const roofGeo = new ConeGeometry(2.9, 1.7, 4);

/** Small cottage. Door is on the local -Z side (the "front"). */
export function createHouse({ wall = 'wallCream', roof = 'roofRed', door = true } = {}) {
  const win = (x) => part(box, 'glass', { pos: [x, 1.5, -1.63], scale: [0.7, 0.7, 0.1] });
  // With door=false the caller adds a swinging door; leave a dark doorway behind it.
  const doorPart = door
    ? part(box, 'woodDark', { pos: [0, 0.8, -1.62], scale: [0.8, 1.6, 0.12] })
    : part(box, 'black', { pos: [0, 0.8, -1.61], scale: [0.8, 1.6, 0.1] });
  return buildMesh([
    part(box, wall, { pos: [0, 1.3, 0], scale: [3.6, 2.6, 3.2] }),
    part(roofGeo, roof, { pos: [0, 3.45, 0], rot: [0, Math.PI / 4, 0], scale: [1.05, 1, 0.92] }),
    doorPart,
    part(box, 'wood', { pos: [0, 0.08, -1.95], scale: [1.3, 0.16, 0.7] }),
    win(-1.2),
    win(1.2),
    part(box, 'glass', { pos: [1.82, 1.5, 0], scale: [0.1, 0.7, 0.7] }),
    part(box, 'stone', { pos: [1.1, 3.7, 0.6], scale: [0.5, 1.2, 0.5] }),
  ]);
}

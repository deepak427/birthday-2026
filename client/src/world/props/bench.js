import { BoxGeometry } from 'three';
import { part, buildMesh } from '../builders/parts.js';

const box = new BoxGeometry(1, 1, 1);

/** Park bench; seat faces local -Z. */
export function createBench() {
  return buildMesh([
    part(box, 'wood', { pos: [0, 0.5, 0], scale: [1.9, 0.1, 0.55] }),
    part(box, 'wood', { pos: [0, 0.95, 0.25], scale: [1.9, 0.5, 0.08] }),
    part(box, 'stoneDark', { pos: [-0.8, 0.25, 0], scale: [0.1, 0.5, 0.5] }),
    part(box, 'stoneDark', { pos: [0.8, 0.25, 0], scale: [0.1, 0.5, 0.5] }),
  ]);
}

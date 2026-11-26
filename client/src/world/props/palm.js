import { ConeGeometry, CylinderGeometry, SphereGeometry } from 'three';
import { part, buildMesh } from '../builders/parts.js';

const seg = new CylinderGeometry(0.14, 0.2, 0.7, 6);
const leafGeo = new ConeGeometry(0.4, 2.2, 4);
const nut = new SphereGeometry(0.14, 6, 5);

/** Leaning palm tree for the beach. */
export function createPalm() {
  const parts = [];
  for (let i = 0; i < 6; i++) {
    parts.push(part(seg, 'trunk', { pos: [i * 0.16, 0.35 + i * 0.65, 0], rot: [0, 0, -0.25] }));
  }
  const top = [0.96, 3.8, 0];
  const LEAVES = 7;
  for (let i = 0; i < LEAVES; i++) {
    const a = (i / LEAVES) * Math.PI * 2;
    parts.push(
      part(leafGeo, i % 2 ? 'leaf' : 'leafLight', {
        pos: [top[0] + Math.cos(a) * 0.95, top[1] - 0.15, Math.sin(a) * 0.95],
        rot: [0, -a, -(Math.PI / 2 + 0.5)],
        scale: [1, 1, 0.3],
      }),
    );
  }
  parts.push(part(nut, 'woodDark', { pos: [top[0] + 0.15, top[1] - 0.2, 0.1] }));
  return buildMesh(parts);
}

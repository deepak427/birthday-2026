import { Group, SphereGeometry, CylinderGeometry } from 'three';
import { part, buildMesh } from '@/world/builders/parts.js';

const ball = new SphereGeometry(1, 10, 8);
const TAU = Math.PI * 2;

/** Where the rose sits in her hair (head-local, left side; the clip is on the right). */
export const HAIR_ROSE = { pos: [-0.25, 0.15, -0.07], rot: [0.2, 0.3, 0.5], scale: 1.6 };

/**
 * A red rose. With a stem (held in a hand) it's built along -Y, so the bloom points away
 * from the fist; without a stem it's just the bloom and a leaf (for her hair).
 */
export function createRose({ stem = true } = {}) {
  const by = stem ? -0.27 : 0;
  const parts = [];
  if (stem) {
    parts.push(part(new CylinderGeometry(0.008, 0.008, 0.25, 5), 'leafDark', { pos: [0, -0.13, 0] }));
    parts.push(part(ball, 'leaf', { pos: [0.026, -0.14, 0], rot: [0, 0, 0.7], scale: [0.036, 0.012, 0.02] }));
  } else {
    parts.push(part(ball, 'leaf', { pos: [0.03, -0.012, 0.012], rot: [0, 0, 0.6], scale: [0.034, 0.012, 0.018] }));
  }
  parts.push(part(ball, 'roseDark', { pos: [0, by, 0], scale: [0.028, 0.03, 0.028] }));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    parts.push(part(ball, 'roseRed', {
      pos: [Math.cos(a) * 0.026, by + (i % 2) * 0.006, Math.sin(a) * 0.026], scale: [0.03, 0.026, 0.03],
    }));
  }
  const group = new Group();
  group.add(buildMesh(parts));
  return group;
}

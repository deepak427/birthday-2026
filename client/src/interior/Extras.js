import { Group, BoxGeometry, SphereGeometry, CylinderGeometry } from 'three';
import gsap from 'gsap';
import { part, buildMesh } from '@/world/builders/parts.js';
import { TABLE } from './layout.js';

const box = new BoxGeometry(1, 1, 1);

/** Letter on the side table. Pops in when the photo is revealed. */
export function createEnvelope() {
  const group = new Group();
  group.add(buildMesh([
    part(box, 'pink', { scale: [0.62, 0.05, 0.42] }),
    part(box, 'leafPinkLight', { pos: [0, 0.03, 0.0], scale: [0.5, 0.03, 0.3] }),
    part(new SphereGeometry(0.07, 8, 6), 'red', { pos: [0, 0.06, 0], scale: [1, 0.5, 1] }),
  ]));
  group.rotation.y = 0.3;
  group.visible = false;
  placeEnvelope(group);
  return group;
}

/** Puts the letter on the current room's table (layout.js). */
export function placeEnvelope(envelope) {
  envelope.position.set(TABLE.x + 0.2, TABLE.top + 0.06, TABLE.z + 0.1);
}

export function popIn(object) {
  object.visible = true;
  object.scale.setScalar(0.01);
  return gsap.to(object.scale, { x: 1, y: 1, z: 1, duration: 0.6, ease: 'back.out(3)' });
}

/** Three balloons that bob gently in the corners. */
export function createBalloons() {
  const group = new Group();
  const colors = ['pink', 'yellow', 'blue'];
  const spots = [[-4.0, 2.2, -0.2], [4.0, 2.6, 0.4], [3.9, 3.2, -2.0]];
  spots.forEach(([x, y, z], i) => {
    const b = new Group();
    b.add(buildMesh([
      part(new SphereGeometry(0.34, 12, 10), colors[i], { pos: [0, 0.4, 0], scale: [1, 1.2, 1] }),
      part(new CylinderGeometry(0.01, 0.01, 1.4, 4), 'white', { pos: [0, -0.5, 0] }),
    ]));
    b.position.set(x, y, z);
    b.userData.phase = i * 1.7;
    b.userData.baseY = y;
    group.add(b);
  });
  return group;
}

export function bobBalloons(group, t) {
  for (const b of group.children) {
    b.position.y = b.userData.baseY + Math.sin(t * 1.4 + b.userData.phase) * 0.12;
    b.rotation.z = Math.sin(t * 0.9 + b.userData.phase) * 0.06;
  }
}

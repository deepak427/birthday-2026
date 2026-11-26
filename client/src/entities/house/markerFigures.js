import { Group, SphereGeometry, CylinderGeometry, TorusGeometry } from 'three';
import { part, buildMesh } from '@/world/builders/parts.js';
import { addOutline } from '@/rendering/outline.js';

const ball = new SphereGeometry(1, 14, 10);
const halfBall = new SphereGeometry(1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2);
const inked = (parts) => addOutline(buildMesh(parts), 0.02);
const s = (r) => [r, r, r];

/** Little teddy bear (faces -Z, the front of the house). `wave` = right-arm group to animate. */
export function createBear() {
  const group = new Group();
  group.add(inked([
    // body + head + ears
    part(ball, 'bearFur', { pos: [0, -0.36, 0], scale: [0.27, 0.3, 0.24] }),
    part(ball, 'bearLight', { pos: [0, -0.34, -0.17], scale: [0.15, 0.17, 0.08] }),
    part(ball, 'bearFur', { pos: [0, 0, 0], scale: s(0.27) }),
    ...[-1, 1].flatMap((x) => [
      part(ball, 'bearFur', { pos: [x * 0.2, 0.2, 0.02], scale: s(0.1) }),
      part(ball, 'bearLight', { pos: [x * 0.2, 0.2, -0.04], scale: [0.055, 0.055, 0.03] }),
      part(ball, 'bearFur', { pos: [x * 0.12, -0.62, -0.04], scale: [0.1, 0.08, 0.12] }), // feet
    ]),
    part(ball, 'bearFur', { pos: [-0.27, -0.3, -0.02], scale: [0.08, 0.13, 0.08] }), // left arm
    // muzzle, nose, eyes
    part(ball, 'bearLight', { pos: [0, -0.07, -0.22], scale: [0.12, 0.09, 0.08] }),
    part(ball, 'eye', { pos: [0, -0.04, -0.3], scale: [0.035, 0.026, 0.02] }),
    ...[-1, 1].map((x) => part(ball, 'eye', { pos: [x * 0.1, 0.05, -0.24], scale: s(0.03) })),
    // bow tie
    ...[-1, 1].map((x) => part(ball, 'pink', { pos: [x * 0.06, -0.2, -0.22], scale: [0.06, 0.04, 0.03] })),
  ]));
  const wave = new Group();
  wave.position.set(0.25, -0.24, -0.02);
  wave.add(inked([part(ball, 'bearFur', { pos: [0, -0.08, 0], scale: [0.08, 0.13, 0.08] })]));
  group.add(wave);
  group.userData.wave = wave;
  return group;
}

/** Little turtle (head toward -Z). `head` and `legs` are exposed for paddling. */
export function createTurtle() {
  const group = new Group();
  group.add(inked([
    part(halfBall, 'turtleShell', { scale: [0.36, 0.26, 0.42] }),
    part(new CylinderGeometry(1, 1, 1, 18), 'turtleSkin', { pos: [0, -0.02, 0], scale: [0.37, 0.05, 0.43] }),
    // shell pattern
    part(ball, 'turtleShellDark', { pos: [0, 0.25, 0], scale: [0.11, 0.025, 0.13] }),
    ...[0, 1, 2, 3, 4, 5].map((i) => {
      const a = (i / 6) * Math.PI * 2;
      return part(ball, 'turtleShellDark', {
        pos: [Math.sin(a) * 0.22, 0.17, Math.cos(a) * 0.26], scale: [0.07, 0.02, 0.08], rot: [0, a, 0],
      });
    }),
    part(ball, 'turtleSkin', { pos: [0, 0.0, 0.43], scale: [0.04, 0.03, 0.08] }), // tail
  ]));
  const head = new Group();
  head.position.set(0, 0.04, -0.42);
  head.add(inked([
    part(ball, 'turtleSkin', { pos: [0, 0.04, -0.1], scale: [0.13, 0.11, 0.14] }),
    ...[-1, 1].map((x) => part(ball, 'eye', { pos: [x * 0.06, 0.08, -0.21], scale: s(0.025) })),
    part(new TorusGeometry(0.035, 0.008, 4, 10, Math.PI), 'eye', { pos: [0, 0.02, -0.235], rot: [0, 0, Math.PI] }),
  ]));
  group.add(head);
  const legs = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => {
    const leg = new Group();
    leg.position.set(x * 0.3, -0.03, z * 0.27);
    leg.add(inked([part(ball, 'turtleSkin', { pos: [x * 0.06, 0, 0], scale: [0.11, 0.04, 0.07] })]));
    group.add(leg);
    return leg;
  });
  group.userData = { head, legs };
  return group;
}

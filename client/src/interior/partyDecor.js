import { Group, Vector3, BoxGeometry, CylinderGeometry, SphereGeometry } from 'three';
import { part, buildMesh } from '@/world/builders/parts.js';
import { createBunting } from '@/world/birthday/Bunting.js';
import { createCake } from '@/world/birthday/decorProps.js';
import { tableParts } from './Room.js';
import { WALL_H, ROOM, STAGE } from './layout.js';

const box = new BoxGeometry(1, 1, 1);
const ball = new SphereGeometry(1, 12, 10);
const cyl = (r, h, n = 24) => new CylinderGeometry(r, r, h, n);
const PASTELS = ['pastelPink', 'pastelYellow', 'pastelBlue', 'pastelLilac', 'pastelMint', 'pastelPeach'];
const UP = new Vector3(0, 1, 0);

/** Wrapped present on the stage. */
const gift = (x, z, s, color, ribbon) => [
  part(box, color, { pos: [x, STAGE.h + s / 2, z], scale: [s, s, s] }),
  part(box, ribbon, { pos: [x, STAGE.h + s / 2, z], scale: [s + 0.02, s + 0.02, 0.08] }),
  part(box, ribbon, { pos: [x, STAGE.h + s / 2, z], scale: [0.08, s + 0.02, s + 0.02] }),
  part(ball, ribbon, { pos: [x, STAGE.h + s + 0.05, z], scale: [0.1, 0.07, 0.1] }),
];

/** The stage along the back wall: cream platform, lilac top, gold lip, pastel rosettes, a step. */
function stageParts() {
  const { x, z, w, d, h } = STAGE;
  const front = z + d / 2;
  const parts = [
    part(box, 'cream', { pos: [x, h / 2, z], scale: [w, h, d] }),
    part(box, 'pastelLilac', { pos: [x, h + 0.01, z], scale: [w - 0.2, 0.02, d - 0.15] }),
    part(box, 'gold', { pos: [x, h - 0.02, front], scale: [w, 0.04, 0.04] }),
    part(box, 'cream', { pos: [x, 0.1, front + 0.17], scale: [2.4, 0.2, 0.35] }), // step
  ];
  for (let i = 0, n = Math.floor(w / 0.5); i < n; i++) {
    const px = x - w / 2 + 0.25 + i * 0.5;
    parts.push(part(ball, PASTELS[i % PASTELS.length], { pos: [px, h * 0.55, front + 0.01], scale: [0.17, 0.13, 0.015] }));
  }
  return parts;
}

/** Small pastel balloons along the top of the back wall, and down both back corners. */
function garlandParts() {
  const parts = [];
  const top = WALL_H - 0.1;
  const edge = ROOM.halfW - 0.3;
  let i = 0;
  for (let px = -edge; px <= edge + 1e-3; px += 0.3, i++) {
    const r = 0.14 + (i % 3) * 0.015;
    parts.push(part(ball, PASTELS[i % PASTELS.length], { pos: [px, top + Math.sin(i * 1.3) * 0.04, -3.3 + (i % 2) * 0.06], scale: [r, r, r] }));
  }
  for (const side of [-1, 1]) {
    for (let y = top - 0.3, j = 0; y > STAGE.h + 0.5; y -= 0.28, j++) {
      const r = 0.16 - j * 0.005;
      parts.push(part(ball, PASTELS[(j + 2) % PASTELS.length], { pos: [side * (edge + (j % 2) * 0.05), y, -3.28], scale: [r, r, r] }));
    }
  }
  return parts;
}

/** A little wooden easel (front = +Z) for one gallery photo; the picture rests at `EASEL_PHOTO`. */
export function createEasel() {
  const leg = (x, z, rx, rz) => part(box, 'woodDark', { pos: [x, 0.85, z], rot: [rx, 0, rz], scale: [0.05, 1.75, 0.05] });
  const group = new Group();
  group.add(buildMesh([
    leg(-0.4, 0, -0.1, -0.16),
    leg(0.4, 0, -0.1, 0.16),
    leg(0, -0.32, 0.3, 0),
    part(box, 'wood', { pos: [0, 0.88, 0.1], scale: [1.0, 0.06, 0.14] }), // ledge
  ]));
  return group;
}
export const EASEL_PHOTO = { y: 1.42, z: 0.13, tilt: -0.1 };

/**
 * The day 10 party room: wide walls, the stage, a balloon garland, pennants with fairy
 * lights along the side walls, cake and presents on the stage, a rug, and the letter table.
 * Everything soft and pastel; nothing hangs between the camera and the room.
 */
export function buildPartyDecor(wallColor) {
  const W = ROOM.halfW * 2 + 0.2;
  const wall = (x, z, sx, sz) => part(box, wallColor, { pos: [x, WALL_H / 2, z], scale: [sx, WALL_H, sz] });
  const parts = [
    part(box, 'wood', { pos: [0, -0.1, 0], scale: [W, 0.2, 7.2] }),
    wall(0, -3.6, W, 0.2),
    wall(-ROOM.halfW, 0, 0.2, 7.2),
    wall(ROOM.halfW, 0, 0.2, 7.2),
    part(box, 'woodDark', { pos: [-ROOM.halfW + 0.13, 0.15, 0], scale: [0.06, 0.3, 7.0] }),
    part(box, 'woodDark', { pos: [ROOM.halfW - 0.13, 0.15, 0], scale: [0.06, 0.3, 7.0] }),
    part(cyl(2.4, 0.04), 'pastelPink', { pos: [0, 0.02, 1.1], scale: [1.35, 1, 0.75] }), // rug
    part(cyl(1.9, 0.05), 'cream', { pos: [0, 0.045, 1.1], scale: [1.35, 1, 0.75] }),
    ...stageParts(),
    ...garlandParts(),
    ...gift(-5.2, -2.35, 0.45, 'pastelMint', 'pastelPink'),
    ...gift(-5.55, -3.0, 0.34, 'pastelYellow', 'pastelLilac'),
    ...gift(5.45, -3.05, 0.4, 'pastelBlue', 'pastelPeach'),
    ...tableParts(),
  ];

  const group = new Group();
  group.add(buildMesh(parts));
  const x = ROOM.halfW - 0.15;
  for (const [side, offset] of [[-1, 0], [1, 3]]) {
    const a = new Vector3(side * x, WALL_H - 0.2, -3.4);
    const b = new Vector3(side * x, WALL_H - 0.2, 3.5);
    group.add(createBunting(a, b, offset, UP).mesh);
  }
  const cake = createCake();
  cake.scale.setScalar(0.5);
  cake.position.set(-4.2, STAGE.h, -2.7);
  group.add(cake);
  return group;
}

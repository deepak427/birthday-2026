import { Group, Vector3, BoxGeometry } from 'three';
import { part, buildMesh } from '@/world/builders/parts.js';
import { createTree, createLamp } from '@/world/props/index.js';
import { ground, createScooty } from '../props.js';
import { FACE, pose, shot, seeded } from '../shots.js';

const SPEED = 4.2;
const START = -10;
const x = (t) => START + SPEED * t;
// camera relative to the scooty: side, front three-quarter, high wide, then into the headlight
// (the zoom transition to the kitchen)
const CAMERA = [
  { t: 0, pos: [0, 1.0, 4.3], at: [0, 0.7, 0] },
  { t: 6, pos: [0.4, 1.0, 4.0], at: [0.4, 0.7, 0] },
  { t: 9, pos: [3.4, 1.1, 2.6], at: [0, 0.75, 0] },
  { t: 13, pos: [3.0, 1.0, 2.4], at: [0, 0.75, 0] },
  { t: 15.5, pos: [-4.5, 2.6, 5.5], at: [2, 0.6, 0] },
  { t: 17.8, pos: [3.4, 0.9, 1.7], at: [0.6, 0.66, 0] },
  { t: 20, pos: [1.7, 0.72, 0.55], at: [0.6, 0.66, 0] },
];
const _pos = new Vector3();
const _at = new Vector3();

/** Scooty ride down a tree-lined road, her arms around him. */
export function ride(view) {
  view.mood({ sky: '#ffe3c8', dir: [0.3, 0.7, 0.6], warm: '#fff0d2', cool: '#a9a6d6' });
  const box = new BoxGeometry(1, 1, 1);
  const rng = seeded(11);
  const group = new Group();
  const road = [part(box, 'road', { pos: [60, 0.012, 0], scale: [200, 0.025, 2.4] })];
  for (let rx = -30; rx < 150; rx += 3) road.push(part(box, 'white', { pos: [rx, 0.027, 0], scale: [1.2, 0.01, 0.08] }));
  group.add(ground('grass', 200), buildMesh(road));
  for (let tx = -30; tx < 150; tx += 6 + rng() * 3) {
    const tree = createTree({ leaf: rng() < 0.3 ? 'leafPink' : 'leaf', leafAlt: rng() < 0.3 ? 'leafPinkLight' : 'leafLight', scale: 0.8 + rng() * 0.5 });
    tree.position.set(tx, 0, -3.6 - rng() * 2.5);
    group.add(tree);
  }
  for (let lx = -24; lx < 150; lx += 14) {
    const lamp = createLamp();
    lamp.scale.setScalar(0.6);
    lamp.position.set(lx, 0, -1.7);
    group.add(lamp);
  }
  const scooty = createScooty();
  group.add(scooty);

  const { her, him } = view;
  for (const ch of [her, him]) {
    ch.sit = 1;
    ch.object.rotation.y = FACE.east;
    pose(ch, 'carry'); // him: hands on the handlebar; her: arms around him
  }
  her.tilt = -0.12; // leaning on his back

  return {
    group,
    update(t) {
      const sx = x(t);
      const bump = Math.sin(t * 9) * 0.012;
      scooty.position.set(sx, bump, 0);
      for (const w of scooty.userData.wheels) w.rotation.z = -(sx - START) / 0.16;
      him.object.position.set(sx + 0.12, 0.2 + bump, 0);
      her.object.position.set(sx - 0.3, 0.23 + bump, 0);
      her.headRoll = 0.12 + Math.sin(t * 2) * 0.03;
      const { pos, at } = shot(CAMERA, t);
      return { pos: _pos.copy(pos).setX(pos.x + sx), at: _at.copy(at).setX(at.x + sx) };
    },
  };
}

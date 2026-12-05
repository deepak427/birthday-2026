import { Group, Color, CylinderGeometry } from 'three';
import { LOOKS } from '@/data/characters.js';
import { createBench, createTree, createFlowers } from '@/world/props/index.js';
import { ground, skyDisc } from '../props.js';
import { pose, ramp, seeded } from '../shots.js';
import { part, buildMesh } from '@/world/builders/parts.js';

const HER_OLD = { ...LOOKS.her, hair: { ...LOOKS.her.hair, color: 'hairGray' }, glasses: true };
const HIM_OLD = { ...LOOKS.him, hair: { style: 'short', color: 'hairGray' }, glasses: true, beads: false };
const SKY_FROM = new Color('#f6a77c');
const SKY_TO = new Color('#c9708a');
const CAMERA = [
  { t: 0, pos: [0, 1.4, 4.2], at: [0, 9, -40] }, // down from the sky...
  { t: 2.6, pos: [0, 1.4, 4.2], at: [0, 0.8, -6] }, // ...behind them: the two of them and the sunset
  { t: 3.8, pos: [2.6, 1.15, 1.8], at: [0, 0.65, 0] }, // round the side, keeping them in view...
  { t: 5.6, pos: [2.3, 0.95, -1.5], at: [0, 0.62, 0] }, // ...their faces, still holding hands
  { t: 9.5, pos: [2.0, 0.9, -1.3], at: [0, 0.62, 0] },
  { t: 11, pos: [2.4, 1.1, 1.2], at: [0, 0.7, 0] },
  { t: 12.5, pos: [0, 1.25, 3.0], at: [0, 0.85, -6] }, // behind them again...
  { t: 17.8, pos: [0, 1.7, 5.6], at: [0, 2.6, -70] }, // ...and up to the sun: "in our next life"
  { t: 21, pos: [0, 1.9, 6.4], at: [0, 2.9, -70] },
];

/** Old and grey, on a bench at sunset by the lake, still holding hands. */
export function bench(view) {
  view.mood({ sky: '#f6a77c', dir: [0.1, 0.35, -1], warm: '#ffc896', cool: '#9d7ba8' });
  const group = new Group();
  const sun = skyDisc('#ffe2a0', 6, [0, 6, -70], [0, 1, 0]);
  group.add(
    ground('grass'),
    buildMesh([part(new CylinderGeometry(16, 16, 0.05, 48), 'water', { pos: [0, 0.01, -22] })]),
    sun,
  );
  const seat = createBench();
  seat.scale.setScalar(0.5); // facing the lake (-Z)
  group.add(seat);
  const rng = seeded(4);
  for (const [x, z] of [[-1.3, 0.2], [1.3, 0.3]]) {
    const f = createFlowers(rng, 6);
    f.position.set(x, 0, z);
    group.add(f);
  }
  const tree = createTree({ leaf: 'leafDark', scale: 1.3 });
  tree.position.set(-3.2, 0, 0.8);
  group.add(tree);

  const { her, him } = view;
  her.setLook(HER_OLD);
  him.setLook(HIM_OLD);
  for (const [ch, x] of [[her, 0.32], [him, -0.36]]) {
    ch.sit = 1;
    ch.object.position.set(x, ch === him ? -0.03 : 0, 0.02);
  }
  pose(him, 'holdHand'); // his right hand in her left
  her.holdLeft = true;

  return {
    group,
    update(t) {
      view.scene.background.lerpColors(SKY_FROM, SKY_TO, ramp(t, 0, 21));
      sun.position.y = 6 - t * 0.22; // slowly setting
      her.headRoll = 0.28 * ramp(t, 2, 4); // her head on his shoulder
      her.object.rotation.z = 0.06 * ramp(t, 2, 4);
      return CAMERA;
    },
  };
}

import { Group, Vector3 } from 'three';
import { createTree, createBush, createFlowers, createLamp, createBench } from '@/world/props/index.js';
import { ground, createBowl, createFork } from '../props.js';
import { pose, ramp, seeded } from '../shots.js';

const BITE = 5; // seconds per spoonful
const HER = { x: -0.32, yaw: Math.PI + 0.35 }; // turned a little toward him
const HIM = { x: 0.36, yaw: Math.PI - 0.45 }; // turned toward her
const CAMERA = [
  { t: 0, pos: [0, 1.35, 4.6], at: [0, 0.6, 0] },
  { t: 9, pos: [1.5, 1.0, 2.6], at: [0, 0.65, 0] },
  { t: 20, pos: [-1.3, 0.95, 2.3], at: [0.05, 0.72, 0] },
];

/** A park bench: he feeds her Maggi, one bite at a time. */
export function park(view) {
  view.mood({ sky: '#bfe3f5', dir: [0.4, 0.8, 0.5], warm: '#fff2d6', cool: '#a2acdc' });
  const rng = seeded(3);
  const group = new Group();
  const add = (obj, x, z, ry = 0) => {
    obj.position.set(x, 0, z);
    obj.rotation.y = ry;
    group.add(obj);
  };
  group.add(ground('grass'));
  add(createTree({ scale: 1.2 }), -3.2, -3.5);
  add(createTree({ leaf: 'leafPink', leafAlt: 'leafPinkLight' }), 3.6, -4.2);
  add(createTree({ leaf: 'leafDark', scale: 1.4 }), -7, -8);
  add(createTree({ scale: 1.1 }), 7.5, -7);
  add(createBush(), -1.6, -1.6);
  add(createBush({ color: 'leaf', alt: 'leafLight' }), 2.0, -1.8);
  add(createFlowers(rng, 7), -2.3, 0.6);
  add(createFlowers(rng, 6), 2.6, 0.2);
  add(createLamp(), 1.6, -1.2);
  const bench = createBench();
  bench.scale.setScalar(0.5); // seat ~0.27 high, their size
  add(bench, 0, 0, Math.PI); // facing the camera
  const bowl = createBowl();
  bowl.position.set(0.3, 0.34, 0.12); // on his lap
  group.add(bowl);

  const { her, him } = view;
  him.hold(createFork());
  for (const [ch, s] of [[her, HER], [him, HIM]]) {
    ch.sit = 1;
    ch.object.position.set(s.x, ch === him ? -0.03 : 0, -0.02);
    ch.object.rotation.y = s.yaw;
  }
  let bites = -1;

  return {
    group,
    update(t) {
      const p = t < 2 ? -1 : (t - 2) % BITE;
      // he scoops, brings it to her mouth, she leans in for the bite, then chews happily
      pose(him, p < 0 ? null : p < 1.3 ? 'scoop' : p < 2.7 ? 'feed' : null);
      const lean = p < 0 ? 0 : ramp(p, 1.6, 2.2) * (1 - ramp(p, 2.8, 3.3));
      her.tilt = -0.14 * lean;
      her.headPitch = -0.06 * lean;
      her.headRoll = p > 3 ? Math.sin(t * 7) * 0.06 : 0; // chewing, delighted
      const n = Math.floor((t - 2) / BITE);
      if (p > 2.7 && n > bites) {
        bites = n;
        view.sparkles.burst(new Vector3(HER.x, 1.05, 0.2), 14, '#ff9ec0', 1.1);
      }
      return CAMERA;
    },
  };
}

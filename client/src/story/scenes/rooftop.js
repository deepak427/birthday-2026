import { Group, Vector3, BoxGeometry, CylinderGeometry, SphereGeometry } from 'three';
import { part, buildMesh } from '@/world/builders/parts.js';
import { createBunting } from '@/world/birthday/Bunting.js';
import { createPole, POLE_TOP } from '@/world/birthday/decorProps.js';
import { createStars, createStreak, skyDisc } from '../props.js';
import { pose, ramp, seeded } from '../shots.js';

const UP = new Vector3(0, 1, 0);
const STAR = { from: 9, to: 10.6 }; // the shooting star
const CAMERA = [
  { t: 0, pos: [0.6, 1.4, 3.6], at: [-8, 14, -30] }, // out of the window: the night sky...
  { t: 3.5, pos: [0.1, 4.2, 2.3], at: [0, 0, 0.2] }, // ...down to the two of them
  { t: 7.5, pos: [0.1, 3.0, 1.5], at: [0, 0.1, 0.2] },
  { t: 9.6, pos: [0.6, 1.4, 3.6], at: [-8, 14, -30] }, // she points: look up with her
  { t: 11.5, pos: [0.6, 1.4, 3.6], at: [-8, 14, -30] },
  { t: 14, pos: [0.1, 2.8, 1.4], at: [0, 0, 0.25] },
  { t: 20, pos: [0.05, 2.2, 1.05], at: [0, 0, 0.25] },
];

/** Night on the rooftop: lying on a mat under fairy lights, counting stars. */
export function rooftop(view) {
  view.mood({ sky: '#1c2148', dir: [0.2, 1, 0.4], night: 1 });
  const box = new BoxGeometry(1, 1, 1);
  const group = new Group();
  const wall = (x, z, sx, sz) => part(box, 'stoneDark', { pos: [x, 0.25, z], scale: [sx, 0.5, sz] });
  group.add(buildMesh([
    part(box, 'stone', { pos: [0, -0.1, 0], scale: [10, 0.2, 10] }),
    wall(0, -5, 10, 0.25), wall(-5, 0, 0.25, 10), wall(5, 0, 0.25, 10),
    part(box, 'pastelLilac', { pos: [0, 0.015, 0.15], scale: [1.7, 0.03, 1.6] }), // mat
    part(box, 'pastelPink', { pos: [0, 0.05, 0.85], scale: [1.4, 0.06, 0.3] }), // pillow
    part(new CylinderGeometry(0.22, 0.18, 0.4, 12), 'roofRed', { pos: [-2.2, 0.2, -1.5] }),
    part(new SphereGeometry(0.35, 10, 8), 'leafDark', { pos: [-2.2, 0.6, -1.5] }),
    part(new CylinderGeometry(0.22, 0.18, 0.4, 12), 'roofRed', { pos: [2.4, 0.2, -1.2] }),
    part(new SphereGeometry(0.3, 10, 8), 'leaf', { pos: [2.4, 0.55, -1.2] }),
  ]));
  const poles = [[-2.6, -2.2], [2.6, -2.2], [2.6, 2.4]].map(([x, z]) => {
    const p = createPole();
    p.position.set(x, 0, z);
    group.add(p);
    return new Vector3(x, POLE_TOP, z);
  });
  group.add(createBunting(poles[0], poles[1], 0, UP).mesh, createBunting(poles[1], poles[2], 2, UP).mesh);
  group.add(createStars(seeded(5)), skyDisc('#fff6dc', 5, [30, 45, -75], [0, 0, 0]));
  const streak = createStreak();
  streak.rotation.z = -0.35;
  group.add(streak);

  const { her, him } = view;
  // On their backs (feet toward the camera's far side), heads on the pillow, holding hands.
  for (const [ch, x] of [[her, -0.28], [him, 0.32]]) {
    ch.object.position.set(x, 0.12, -0.6);
    ch.object.rotation.x = Math.PI / 2;
    ch.shadow.visible = false;
  }
  pose(her, 'holdHand'); // her right hand is on his side
  him.holdLeft = true;

  return {
    group,
    update(t) {
      const s = ramp(t, STAR.from, STAR.to);
      streak.visible = t > STAR.from && t < STAR.to + 0.3;
      streak.position.set(-30 + s * 40, 50 - s * 12, -70);
      streak.material.opacity = 1 - ramp(t, STAR.to - 0.3, STAR.to + 0.3);
      pose(her, t > 6 && t < 11 ? 'reach' : 'holdHand'); // pointing at the stars
      // then they turn their heads to look at each other
      const look = ramp(t, 12, 13.5);
      her.rig.head.rotation.y = -0.75 * look;
      him.rig.head.rotation.y = 0.75 * look;
      return CAMERA;
    },
  };
}

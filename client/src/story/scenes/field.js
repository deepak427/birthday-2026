import { Group, Vector3, BoxGeometry } from 'three';
import { part, buildMesh } from '@/world/builders/parts.js';
import { ground, skyDisc, sunflowerField } from '../props.js';
import { FACE, pose, ramp, lerp, yawTo, seeded } from '../shots.js';

const WALK_END = 18; // they walk until here, then stop and look at each other
const x = (t) => -9 + 0.75 * Math.min(t, WALK_END);
const CAMERA = [
  { t: 0, pos: [-15, 3.4, 9.5], at: [-9, 1, 0] },
  { t: 5, pos: [-8.6, 1.6, 5.6], at: [x(5), 0.8, 0] },
  { t: 14, pos: [x(14), 1.3, 4.3], at: [x(14), 0.8, 0] },
  { t: WALK_END - 1, pos: [x(17) + 0.8, 1.2, 3.4], at: [x(17), 0.85, 0] },
  // as they turn to each other the camera swings round ahead of them: both faces in profile
  { t: WALK_END + 2.5, pos: [x(18) + 2.9, 1.15, 0.7], at: [x(18), 0.9, 0] },
  { t: 26, pos: [x(18) + 2.1, 1.05, 0.45], at: [x(18), 0.95, 0] },
];

/** Golden hour in a sunflower field: walking hand in hand. */
export function field(view) {
  view.mood({ sky: '#ffd9ac', dir: [-0.6, 0.45, 0.55], warm: '#ffe2b4', cool: '#b9a2c8' });
  const group = new Group();
  group.add(
    ground('grass'),
    buildMesh([part(new BoxGeometry(1, 1, 1), 'path', { pos: [0, 0.01, 0], scale: [90, 0.02, 1.5] })]),
    sunflowerField(seeded(7), { x0: -32, x1: 30, z0: -18, z1: -1.7, count: 260 }),
    skyDisc('#fff1c9', 7, [-55, 13, -75], [0, 2, 10]),
  );
  const { her, him } = view;
  let hearts = false;

  return {
    group,
    update(t) {
      const cx = x(t);
      const walking = t < WALK_END;
      him.object.position.set(cx, 0, -0.38);
      her.object.position.set(cx, 0, 0.38);
      // walking: hands held between them; after: they turn to each other
      const turn = ramp(t, WALK_END, WALK_END + 1.2);
      him.object.rotation.y = lerp(FACE.east, yawTo(cx, -0.38, cx, 0.38), turn);
      her.object.rotation.y = lerp(FACE.east, yawTo(cx, 0.38, cx, -0.38), turn);
      pose(him, turn < 0.5 ? 'holdHand' : null);
      her.holdLeft = turn < 0.5;
      her.headPitch = -0.08 * turn; // looking up at him
      view.speed.set(her, walking ? 0.65 : 0);
      view.speed.set(him, walking ? 0.6 : 0);
      if (t > WALK_END + 2 && !hearts) {
        hearts = true;
        view.sparkles.burst(new Vector3(cx, 1.3, 0), 26, '#ff9ec0', 1.4);
      }
      return CAMERA;
    },
  };
}

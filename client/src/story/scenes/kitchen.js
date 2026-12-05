import { Group, BoxGeometry, CylinderGeometry, SphereGeometry } from 'three';
import { part, buildMesh } from '@/world/builders/parts.js';
import { pose, ramp, yawTo } from '../shots.js';

const PAN = { x: 0.45, y: 0.58, z: -1.15 };
const HIM = { x: 0.45, z: -0.62 };
const HER = { x: -0.55, z: -0.35 };
const CAMERA = [
  { t: 0, pos: [0.95, 0.9, -0.8], at: [0.45, 0.6, -1.12] }, // out of the zoom: the tawa
  { t: 2.5, pos: [2.7, 1.45, 1.0], at: [0, 0.85, -0.7] }, // from his side: him cooking, her watching
  { t: 6.2, pos: [2.2, 1.35, 0.6], at: [0.2, 0.85, -0.8] },
  { t: 7.6, pos: [1.05, 1.0, -0.45], at: [0.45, 0.6, -1.12] }, // the roti, up close... burning
  { t: 9.4, pos: [1.0, 1.0, -0.4], at: [0.45, 0.6, -1.12] },
  { t: 10.8, pos: [0.15, 1.2, 2.6], at: [0, 0.85, -0.5] }, // both: "oh no!" and her laughing
  { t: 16.5, pos: [-0.25, 1.1, 2.1], at: [-0.05, 0.85, -0.5] },
  { t: 20, pos: [-1.3, 1.45, -1.12], at: [-1.3, 1.45, -1.6] }, // into the window (night falls)
];

function kitchenParts() {
  const box = new BoxGeometry(1, 1, 1);
  const cyl = (r, h) => new CylinderGeometry(r, r, h, 18);
  return [
    part(box, 'wood', { pos: [0, -0.05, 0], scale: [8, 0.1, 6] }),
    part(box, 'wallCream', { pos: [0, 1.5, -1.6], scale: [8, 3, 0.1] }),
    part(box, 'wallCream', { pos: [-3, 1.5, 0], scale: [0.1, 3, 6] }),
    part(box, 'wood', { pos: [0, 0.25, -1.25], scale: [3.4, 0.5, 0.6] }), // counter
    part(box, 'cream', { pos: [0, 0.51, -1.25], scale: [3.5, 0.03, 0.65] }),
    part(box, 'stoneDark', { pos: [PAN.x, 0.54, PAN.z], scale: [0.6, 0.04, 0.42] }), // stove
    part(cyl(0.18, 0.035), 'black', { pos: [PAN.x, PAN.y - 0.01, PAN.z] }), // tawa
    part(box, 'black', { pos: [PAN.x + 0.3, PAN.y - 0.01, PAN.z], scale: [0.2, 0.02, 0.04] }),
    part(cyl(0.14, 0.012), 'roti', { pos: [PAN.x, PAN.y + 0.012, PAN.z] }),
    // window with a view of the sky, a shelf with jars, a little plant
    part(box, 'white', { pos: [-1.3, 1.45, -1.54], scale: [1.1, 0.8, 0.04] }),
    part(box, 'glass', { pos: [-1.3, 1.45, -1.51], scale: [0.95, 0.66, 0.03] }),
    part(box, 'wood', { pos: [1.3, 1.3, -1.45], scale: [1.2, 0.05, 0.25] }),
    part(cyl(0.07, 0.18), 'pastelMint', { pos: [1.0, 1.42, -1.45] }),
    part(cyl(0.07, 0.14), 'pastelPeach', { pos: [1.25, 1.4, -1.45] }),
    part(cyl(0.07, 0.2), 'pastelLilac', { pos: [1.5, 1.43, -1.45] }),
    part(cyl(0.09, 0.15), 'roofRed', { pos: [-0.6, 0.6, -1.3] }),
    part(new SphereGeometry(0.15, 10, 8), 'leaf', { pos: [-0.6, 0.78, -1.3] }),
  ];
}

/** Their little kitchen: he burns the roti, she can't stop laughing. */
export function kitchen(view) {
  view.mood({ sky: '#f6e3cf', dir: [0.5, 0.8, 0.6], warm: '#fff2d6', cool: '#a2acdc' });
  const group = new Group();
  group.add(buildMesh(kitchenParts()));
  const burnt = buildMesh([part(new CylinderGeometry(0.14, 0.14, 0.014, 18), 'rotiBurnt')]);
  burnt.position.set(PAN.x, PAN.y + 0.014, PAN.z);
  group.add(burnt);
  const puffs = Array.from({ length: 6 }, () => {
    const m = buildMesh([part(new SphereGeometry(0.07, 8, 6), 'smoke')]);
    group.add(m);
    return m;
  });

  const { her, him } = view;
  him.object.position.set(HIM.x, 0, HIM.z);
  her.object.position.set(HER.x, 0, HER.z);

  return {
    group,
    update(t) {
      const burn = ramp(t, 6.5, 9.5);
      burnt.scale.set(Math.max(0.01, burn), 1, Math.max(0.01, burn));
      puffs.forEach((m, i) => {
        const age = (t - 6.8 - i * 0.6) % 3.6;
        const on = t > 6.8 + i * 0.6 && t < 15;
        m.visible = on && age >= 0;
        if (!m.visible) return;
        m.position.set(PAN.x + Math.sin(i * 2.1 + age) * 0.08, PAN.y + 0.05 + age * 0.35, PAN.z + 0.05);
        m.scale.setScalar(0.6 + age * 0.9);
      });

      // him: cooking -> oh no! -> sheepish head scratch -> laughing with her
      const cooking = t < 9.5;
      him.object.rotation.y = cooking ? 0.15 : yawTo(HIM.x, HIM.z, 0.2, 2);
      pose(him, cooking ? 'hold' : t < 12 ? 'surprise' : t < 16 ? 'hair' : null);
      him.jiggle = cooking ? 0.5 : 0;
      him.headPitch = cooking ? 0.35 : 0;
      // her: watching him, then laughing (hand at her mouth, little hops)
      const laughing = t > 9.8;
      her.object.rotation.y = yawTo(HER.x, HER.z, laughing ? 0.6 : HIM.x, laughing ? 1.5 : HIM.z);
      pose(her, laughing && t < 17 ? 'lips' : null);
      her.object.position.y = laughing ? Math.abs(Math.sin(t * 8)) * 0.03 : 0;
      her.headRoll = laughing ? Math.sin(t * 5) * 0.08 : 0;
      if (t > 16) him.object.position.y = Math.abs(Math.sin(t * 7)) * 0.025; // he laughs too
      return CAMERA;
    },
  };
}

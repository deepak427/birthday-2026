import { Group, Vector3 } from 'three';
import { LOOKS } from '@/data/characters.js';
import { createHouse, createTree, createFlowers, createBush } from '@/world/props/index.js';
import { ground, createPacket } from '../props.js';
import { FACE, pose, ramp, lerp, yawTo, seeded } from '../shots.js';

const KID_SCALE = 0.6;
const GIRL = {
  ...LOOKS.her, top: 'pink', pattern: null, lace: null, tunic: false, sleeves: 'short',
  bottom: { type: 'skirt', color: 'pastelLilac' }, accessories: [], lashes: true, hairClip: null,
  shoes: { style: 'cartoon', base: 'white', sole: 'shoePink', accent: 'shoeYellow' },
};
const BOY = {
  ...LOOKS.him, top: 'kidBlue', chestPrint: null, beads: false, stubble: false,
  hair: { style: 'short', color: 'hairSoft' }, bottom: { type: 'pants', color: 'denim' },
};
const PAPA = { x: 1.5, z: -0.9 }; // where he stops, home from work
const SPOTS = [{ x: 0.95, z: -0.2 }, { x: 2.05, z: -0.2 }]; // the kids in front of him
const MAMA = { door: { x: -0.4, z: -3.6 }, side: { x: 0.55, z: -1.05 } };
const CAMERA = [
  { t: 0, pos: [1.6, 2.1, 5.6], at: [1.2, 0.6, -2] },
  { t: 9, pos: [2.5, 1.25, 2.8], at: [1.5, 0.55, -0.6] },
  { t: 14, pos: [1.7, 0.95, 1.9], at: [1.5, 0.5, -0.5] },
  { t: 20, pos: [0.9, 1.5, 4.3], at: [0.9, 0.7, -1.2] },
  { t: 22.6, pos: [0.9, 1.8, 5.2], at: [0.9, 0.8, -1.4] },
  { t: 25, pos: [0.9, 2.0, 5.6], at: [0.9, 10, -20] }, // up into the sky (years pass)
];

const at = (ch, x, z, yaw) => {
  ch.object.position.set(x, ch.object.position.y, z);
  if (yaw !== undefined) ch.object.rotation.y = yaw;
};

/** Home: two little ones run to Papa, who (of course) brings Pulse and Crax. */
export function family(view) {
  view.mood({ sky: '#cfe8f7', dir: [0.4, 0.8, 0.5], warm: '#fff2d6', cool: '#a2acdc' });
  const rng = seeded(9);
  const group = new Group();
  const place = (obj, x, z, ry = 0) => {
    obj.position.set(x, 0, z);
    obj.rotation.y = ry;
    group.add(obj);
  };
  group.add(ground('grass'));
  place(createHouse({ wall: 'wallYellow', roof: 'roofBlue' }), 0, -5.6, Math.PI); // door toward us
  place(createTree({ scale: 1.2 }), -4, -5);
  place(createTree({ leaf: 'leafPink', leafAlt: 'leafPinkLight' }), 4.5, -4.5);
  place(createBush(), -2.4, -3.4);
  place(createBush({ color: 'leaf', alt: 'leafLight' }), 2.6, -3.6);
  place(createFlowers(rng, 8), -1.4, -3.2);
  place(createFlowers(rng, 8), 1.6, -3.1);

  const { her, him } = view;
  const kids = [view.addExtra(GIRL, KID_SCALE), view.addExtra(BOY, KID_SCALE)];
  const packets = ['packetPulse', 'packetCrax'].map(createPacket);
  let given = false;

  return {
    group,
    update(t) {
      // kids: playing catch around the garden, then running to him
      const run = ramp(t, 7.5, 9.5);
      kids.forEach((k, i) => {
        const a = t * 1.7 + i * Math.PI;
        const cx = -0.6 + Math.cos(a) * 1.3;
        const cz = -2 + Math.sin(a) * 0.8;
        const x = lerp(cx, SPOTS[i].x, run);
        const z = lerp(cz, SPOTS[i].z, run);
        const prev = k.object.position;
        at(k, x, z, run < 0.98 ? yawTo(prev.x, prev.z, x, z) : yawTo(x, z, PAPA.x, PAPA.z));
        view.speed.set(k, run < 0.98 ? 1.5 : 0);
        const happy = t > 13;
        k.object.position.y = happy ? Math.abs(Math.sin(t * 7 + i)) * 0.12 : 0;
        pose(k, happy ? 'reach' : null); // waving their packets
      });
      // him: walks home, kneels down to their height, hands out the packets
      const walk = ramp(t, 3.5, 7.5);
      at(him, lerp(7, PAPA.x, walk), PAPA.z, walk < 1 ? FACE.west : yawTo(PAPA.x, PAPA.z, 1.5, -0.2));
      view.speed.set(him, walk > 0 && walk < 1 ? 0.8 : 0);
      him.kneel = ramp(t, 10.5, 11.5) * (1 - ramp(t, 18.5, 19.5));
      pose(him, t > 11.5 && t < 13.5 ? 'offer' : t > 20 ? 'holdHand' : null);
      if (t > 12.8 && !given) {
        given = true;
        kids.forEach((k, i) => k.hold(packets[i]));
        view.sparkles.burst(new Vector3(PAPA.x, 0.7, -0.4), 24, '#ffd86b', 1.4);
      }
      // her: watching from the door, laughing, then beside him
      const come = ramp(t, 14, 18);
      const hx = lerp(MAMA.door.x, MAMA.side.x, come);
      const hz = lerp(MAMA.door.z, MAMA.side.z, come);
      at(her, hx, hz, come > 0 && come < 1 ? yawTo(MAMA.door.x, MAMA.door.z, MAMA.side.x, MAMA.side.z) : FACE.camera);
      view.speed.set(her, come > 0 && come < 1 ? 0.8 : 0);
      her.holdLeft = t > 20;
      her.headRoll = t > 9 && t < 14 ? Math.sin(t * 5) * 0.08 : 0;
      if (t > 19.5) {
        him.object.rotation.y = FACE.camera;
        kids.forEach((k) => (k.object.rotation.y = FACE.camera));
      }
      return CAMERA;
    },
  };
}

import {
  Group, Mesh, CapsuleGeometry, SphereGeometry, CylinderGeometry, TorusGeometry,
} from 'three';
import { part, buildMesh } from '@/world/builders/parts.js';
import { addOutline } from '@/rendering/outline.js';
import { getToonMaterial } from '@/rendering/ToonMaterial.js';
import { swatchUV } from '@/rendering/colorAtlas.js';
import { SWATCH } from '@/data/palette.js';
import { hairParts, accessoryParts, faceDetailParts } from './characterParts.js';
import {
  floralPrint, stripePrint, laceTrim, necklaceParts, shoeParts, chestPrint, beadNecklace,
  GOWN, gownSparkles, sashParts, shirtFrontParts,
} from './outfitParts.js';
import { HairClip } from './HairClip.js';

const OUTLINE = 0.014;
const sphere = (r) => new SphereGeometry(r, 12, 10);

/** Main shapes get the ink outline; tiny details (prints, lace, faces) must not. */
const inked = (parts) => addOutline(buildMesh(parts), OUTLINE);
const fine = (parts) => (parts.length ? [buildMesh(parts)] : []);

/** Shoe outlines only on the big shapes; the cartoon details stay crisp. */
function splitShoe(shoes) {
  const parts = shoeParts(shoes);
  const major = typeof shoes === 'string' ? parts.length : 4;
  return [parts.slice(0, major), parts.slice(major)];
}

/** Hip-to-knee length; the knee pivot sits here, the shin + shoe hang below it. */
export const THIGH = 0.25;

/**
 * Leg with a knee: the hip pivot holds the thigh, the knee pivot holds shin + shoe
 * (sole 0.52 below the hip, as before). Returns the hip pivot; `userData.knee` = knee pivot.
 */
function buildLeg(side, look) {
  const { type, color, wide } = look.bottom;
  // under a skirt: bare legs; under a gown: gown-colored, so a stride looks like fabric moving
  const legColor = type === 'skirt' ? look.skin : color;
  const r = wide ? 0.115 : 0.085;
  const [shoe, shoeDetail] = splitShoe(look.shoes);
  const pivot = new Group();
  pivot.position.set(side * 0.1, 0.52, 0);
  const knee = new Group();
  knee.position.y = -THIGH;
  // shoe parts are built relative to the hip; move them to the knee's space
  const shiftUp = (g) => g.translate(0, THIGH, 0);
  knee.add(
    inked([part(new CapsuleGeometry(r * 0.95, 0.09, 4, 8), legColor, { pos: [0, -0.11, 0] }), ...shoe.map(shiftUp)]),
    ...fine(shoeDetail.map(shiftUp)),
  );
  pivot.add(inked([part(new CapsuleGeometry(r, 0.1, 4, 8), legColor, { pos: [0, -0.12, 0] })]), knee);
  pivot.userData.knee = knee;
  return pivot;
}

function buildArm(side, look) {
  const quarter = look.sleeves === 'threeQuarter';
  const long = look.sleeves === 'long';
  const pivot = new Group();
  pivot.position.set(side * 0.26, 0.95, 0);
  const cuff = quarter && look.lace
    ? [part(new TorusGeometry(0.068, 0.01, 6, 16), look.lace, { pos: [0, -0.255, 0], rot: [Math.PI / 2, 0, 0] })]
    : long && look.shirtFront
      ? [part(new TorusGeometry(0.058, 0.012, 6, 16), look.shirtFront.shirt, { pos: [0, -0.325, 0], rot: [Math.PI / 2, 0, 0] })]
      : [];
  pivot.add(
    inked([
      part(new CapsuleGeometry(0.07, quarter ? 0.17 : 0.1, 4, 8), look.top, {
        pos: [0, quarter ? -0.14 : -0.1, 0],
      }),
      part(new CapsuleGeometry(long ? 0.06 : 0.055, quarter ? 0.05 : 0.12, 4, 8), long ? look.top : look.skin, {
        pos: [0, quarter ? -0.31 : -0.27, 0],
      }),
      part(sphere(0.062), look.skin, { pos: [0, -0.37, 0] }),
    ]),
    ...fine(cuff),
  );
  // Attachment point for held items (lip balm, ...).
  const hand = new Group();
  hand.position.y = -0.37;
  pivot.add(hand);
  pivot.userData.hand = hand;
  return pivot;
}

function buildBody(look) {
  const parts = [part(new CapsuleGeometry(0.19, 0.26, 4, 10), look.top, { pos: [0, 0.78, 0] })];
  const { type, color } = look.bottom;
  if (type === 'gown') {
    const h = GOWN.top - GOWN.bottom;
    parts.push(part(new CylinderGeometry(GOWN.rTop, GOWN.rBottom, h, 20), color, { pos: [0, GOWN.bottom + h / 2, 0] }));
  } else if (look.tunic) {
    parts.push(part(new CylinderGeometry(0.2, 0.26, 0.36, 14), look.top, { pos: [0, 0.55, 0] }));
  } else {
    parts.push(
      type === 'skirt'
        ? part(new CylinderGeometry(0.17, 0.3, 0.28, 12), color, { pos: [0, 0.56, 0] })
        : part(new CylinderGeometry(0.2, 0.2, 0.14, 12), color, { pos: [0, 0.56, 0] }),
    );
  }
  const details = [];
  if (look.pattern) {
    details.push(...(look.patternStyle === 'floral'
      ? floralPrint(look.pattern, look.tunic)
      : stripePrint(look.pattern)));
  }
  if (look.lace) details.push(...laceTrim(look.lace, look.tunic));
  if (look.necklace) details.push(...necklaceParts());
  if (look.chestPrint) details.push(...chestPrint(look.chestPrint));
  if (look.beads) details.push(...beadNecklace());
  if (look.sparkles) details.push(...gownSparkles(look.sparkles));
  if (look.sash) details.push(...sashParts(look.sash));
  if (look.shirtFront) details.push(...shirtFrontParts(look.shirtFront));

  const group = new Group();
  group.add(inked(parts), ...fine(details));
  return group;
}

/** Smile line that doubles as lips; its color changes when she applies lip balm. */
function buildLips() {
  const geo = new TorusGeometry(0.05, 0.016, 6, 12, Math.PI).rotateZ(Math.PI);
  swatchUV(geo, SWATCH.lipNatural);
  const mesh = new Mesh(geo, getToonMaterial());
  mesh.position.set(0, -0.085, -0.268);
  mesh.scale.set(1, 0.8, 0.6);
  return mesh;
}

function buildHead(look) {
  const eye = (s) => [
    part(sphere(0.036), 'eye', { pos: [s * 0.1, -0.01, -0.262], scale: [1, 1.4, 0.5] }),
    part(sphere(0.012), 'white', { pos: [s * 0.1 + 0.012, 0.02, -0.282] }),
    part(sphere(0.04), 'blush', { pos: [s * 0.17, -0.09, -0.22], scale: [1, 0.6, 0.4] }),
  ];
  const head = new Group();
  head.position.y = 1.2;
  const lips = buildLips();
  head.add(
    inked([
      part(sphere(0.28), look.skin, { scale: [1, 0.95, 1] }),
      ...eye(-1),
      ...eye(1),
      ...hairParts(look.hair),
      ...accessoryParts(look),
    ]),
    ...fine(faceDetailParts(look)),
    lips,
  );
  return { head, lips };
}

/** Builds the articulated character. Feet at y=0, faces local -Z, ~1.5 units tall. */
export function buildRig(look) {
  const root = new Group();
  const legL = buildLeg(-1, look);
  const legR = buildLeg(1, look);
  const armL = buildArm(-1, look);
  const armR = buildArm(1, look);
  const body = buildBody(look);
  const { head, lips } = buildHead(look);
  root.add(body, head, legL, legR, armL, armR);
  let hairClip = null;
  if (look.hairClip) {
    hairClip = new HairClip(look.hairClip);
    hairClip.mount(head);
  }
  return {
    root, body, head, lips, legL, legR, armL, armR, handR: armR.userData.hand, hairClip,
    kneeL: legL.userData.knee, kneeR: legR.userData.knee,
  };
}

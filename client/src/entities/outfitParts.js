import { SphereGeometry, BoxGeometry, TorusGeometry } from 'three';
import { part } from '@/world/builders/parts.js';

const TAU = Math.PI * 2;
const dot = new SphereGeometry(1, 6, 4);
const box = new BoxGeometry(1, 1, 1);

/** Radius of her top at height y (torso capsule above, flared kurti below). */
function topRadius(y, tunic) {
  if (y >= 0.72 || !tunic) return 0.193;
  const t = (0.72 - y) / 0.35; // 0 at the waist, 1 at the hem
  return 0.203 + t * 0.06;
}

/** Point on the garment surface at angle `a` (0 = front, -Z) plus a tangent offset. */
function onSurface(a, y, r, dx = 0, dy = 0) {
  return [Math.sin(a) * r + Math.cos(a) * dx, y + dy, -Math.cos(a) * r + Math.sin(a) * dx];
}

/** Small five-petal flowers scattered all around the kurti (like a block print). */
export function floralPrint(color, tunic) {
  const parts = [];
  const rows = tunic ? [0.88, 0.79, 0.7, 0.6, 0.5, 0.41] : [0.88, 0.79, 0.7];
  rows.forEach((y, row) => {
    const count = 11;
    for (let i = 0; i < count; i++) {
      const a = ((i + (row % 2) * 0.5) / count) * TAU;
      const r = topRadius(y, tunic) + 0.004;
      for (let p = 0; p < 5; p++) {
        const pa = (p / 5) * TAU + row;
        parts.push(part(dot, color, {
          pos: onSurface(a, y, r, Math.cos(pa) * 0.017, Math.sin(pa) * 0.017),
          rot: [0, -a, 0],
          scale: [0.011, 0.011, 0.004],
        }));
      }
    }
  });
  return parts;
}

/** Thin vertical print stripes on the front of the top. */
export function stripePrint(color) {
  const parts = [];
  for (let i = -3; i <= 3; i++) {
    const a = i * 0.32;
    parts.push(part(box, color, {
      pos: onSurface(a, 0.78, 0.196), rot: [0, -a, 0], scale: [0.022, 0.28, 0.02],
    }));
  }
  return parts;
}

/** White lace: round neckline plus a scalloped band down the front placket. */
export function laceTrim(color, tunic) {
  const parts = [
    part(new TorusGeometry(0.15, 0.014, 6, 24), color, { pos: [0, 0.965, -0.02], rot: [Math.PI / 2, 0, 0] }),
  ];
  const a = 0.12; // a little off-center, like her kurti
  const bottom = tunic ? 0.4 : 0.68;
  for (let y = 0.92; y >= bottom; y -= 0.03) {
    const r = topRadius(y, tunic) + 0.006;
    parts.push(part(dot, color, { pos: onSurface(a, y, r), rot: [0, -a, 0], scale: [0.012, 0.016, 0.005] }));
    parts.push(part(dot, color, { pos: onSurface(a, y, r, 0.016), rot: [0, -a, 0], scale: [0.007, 0.007, 0.004] }));
  }
  return parts;
}

/** Small white text-like print across the chest of a tee (a few thin lines). */
export function chestPrint(color) {
  const lines = [[0.83, 0.2, 0.012], [0.8, 0.26, 0.01], [0.775, 0.16, 0.008]];
  return lines.map(([y, w, h]) => part(box, color, {
    pos: onSurface(0.12, y, topRadius(y, false) + 0.004), rot: [0, -0.12, 0], scale: [w * 0.55, h, 0.006],
  }));
}

/** Brown bead necklace around the neck. */
export function beadNecklace() {
  const parts = [];
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * TAU;
    const front = Math.max(0, -Math.cos(a)); // hangs a little lower in front
    parts.push(part(dot, 'beadBrown', {
      pos: [Math.sin(a) * 0.17, 0.965 - front * 0.045, -Math.cos(a) * 0.17 - front * 0.02],
      scale: [0.016, 0.016, 0.016],
    }));
  }
  return parts;
}

/** Gown: radius at height y (narrow at the waist, wide at the hem). */
export const GOWN = { top: 0.62, bottom: 0.06, rTop: 0.19, rBottom: 0.4 };
const gownRadius = (y) => GOWN.rTop + ((GOWN.top - y) / (GOWN.top - GOWN.bottom)) * (GOWN.rBottom - GOWN.rTop);

/** Tiny gold sparkles scattered over the gown. */
export function gownSparkles(color) {
  const parts = [];
  [0.56, 0.47, 0.38, 0.29, 0.2, 0.12].forEach((y, row) => {
    const count = 9 + row * 2;
    for (let i = 0; i < count; i++) {
      const a = ((i + (row % 2) * 0.5) / count) * TAU;
      parts.push(part(dot, color, {
        pos: onSurface(a, y, gownRadius(y) + 0.004), rot: [0, -a, 0], scale: [0.012, 0.012, 0.004],
      }));
    }
  });
  return parts;
}

/** Thin sash around the waist. */
export const sashParts = (color) => [
  part(new TorusGeometry(0.2, 0.016, 6, 24), color, { pos: [0, GOWN.top, 0], rot: [Math.PI / 2, 0, 0] }),
];

/** Shirt front under a blazer: white V, bow tie, a little pocket square. */
export function shirtFrontParts({ shirt, tie, pocket }) {
  const parts = [
    part(box, shirt, { pos: [0, 0.86, -0.188], scale: [0.1, 0.22, 0.012] }),
    part(dot, tie, { pos: [-0.032, 0.955, -0.192], scale: [0.034, 0.022, 0.014] }),
    part(dot, tie, { pos: [0.032, 0.955, -0.192], scale: [0.034, 0.022, 0.014] }),
    part(dot, tie, { pos: [0, 0.955, -0.198], scale: [0.014, 0.014, 0.014] }),
    ...[0.84, 0.77].map((y) => part(dot, 'black', { pos: [0, y, -0.196], scale: [0.009, 0.009, 0.005] })),
  ];
  if (pocket) parts.push(part(box, pocket, { pos: [-0.1, 0.86, -0.17], rot: [0, 0.5, 0.3], scale: [0.04, 0.03, 0.01] }));
  return parts;
}

export function necklaceParts() {
  return [
    part(new TorusGeometry(0.188, 0.009, 6, 20), 'gold', { pos: [0, 0.97, 0], rot: [Math.PI / 2, 0, 0] }),
    part(dot, 'gold', { pos: [0, 0.88, -0.19], scale: [0.025, 0.025, 0.025] }),
  ];
}

/**
 * Shoe in leg-pivot space (sole at y = -0.52, toe toward -Z).
 * `shoes` is a color name (plain shoe) or { style: 'cartoon', base, sole, accent }.
 */
export function shoeParts(shoes) {
  if (typeof shoes === 'string') {
    return [part(box, shoes, { pos: [0, -0.46, -0.04], scale: [0.17, 0.1, 0.27] })];
  }
  const { base, sole, accent } = shoes;
  return [
    // chunky pastel sole
    part(box, sole, { pos: [0, -0.5, -0.045], scale: [0.185, 0.045, 0.3] }),
    // upper + round toe cap
    part(box, base, { pos: [0, -0.445, 0.0], scale: [0.16, 0.08, 0.2] }),
    part(dot, base, { pos: [0, -0.455, -0.11], scale: [0.085, 0.055, 0.09] }),
    // heel tab + laces
    part(box, accent, { pos: [0, -0.41, 0.095], scale: [0.06, 0.07, 0.03] }),
    part(box, accent, { pos: [0, -0.405, -0.03], scale: [0.11, 0.015, 0.025] }),
    part(box, accent, { pos: [0, -0.41, -0.065], scale: [0.11, 0.015, 0.025] }),
    // cartoon face on the toe: eyes, cheeks, tiny smile, and a star on the side
    part(dot, 'eye', { pos: [-0.028, -0.442, -0.193], scale: [0.011, 0.015, 0.006] }),
    part(dot, 'eye', { pos: [0.028, -0.442, -0.193], scale: [0.011, 0.015, 0.006] }),
    part(dot, accent, { pos: [-0.05, -0.462, -0.184], scale: [0.012, 0.008, 0.005] }),
    part(dot, accent, { pos: [0.05, -0.462, -0.184], scale: [0.012, 0.008, 0.005] }),
    part(dot, 'eye', { pos: [0, -0.465, -0.196], scale: [0.012, 0.005, 0.004] }),
    ...[-1, 1].map((s) => part(dot, 'shoeYellow', {
      pos: [s * 0.082, -0.45, -0.01], scale: [0.004, 0.022, 0.022], rot: [Math.PI / 4, 0, 0],
    })),
  ];
}

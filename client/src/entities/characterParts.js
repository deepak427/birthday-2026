import { SphereGeometry, CylinderGeometry, TorusGeometry, BoxGeometry } from 'three';
import { part } from '@/world/builders/parts.js';

const TAU = Math.PI * 2;
const PI = Math.PI;
const sphere = (r, thetaStart = 0, thetaLength = PI, phiLength = TAU) =>
  new SphereGeometry(r, 16, 12, 0, phiLength, thetaStart, thetaLength);
const blob = new SphereGeometry(1, 12, 10);

/** Hair parts in head-local space (origin = head center, face toward -Z). */
export function hairParts({ style, color }) {
  const cap = (len = 0.42) => part(sphere(0.3, 0, PI * len), color, { pos: [0, 0.01, 0.005] });
  // Back/side shell covering z > 0.
  const back = (from, len, r = 0.31) =>
    part(sphere(r, PI * from, PI * len, PI), color, { pos: [0, 0.01, 0.01] });

  switch (style) {
    case 'bob': // short, open hair: jaw-length, center part with soft curtain bangs
      return [
        cap(0.46),
        back(0.3, 0.4, 0.315),
        ...[-1, 1].flatMap((s) => [
          // side locks framing the face, ending at the jaw
          part(blob, color, { pos: [s * 0.262, -0.07, -0.05], scale: [0.06, 0.17, 0.13], rot: [0, 0, s * 0.08] }),
          // curtain bangs sweeping away from the center part
          part(blob, color, { pos: [s * 0.13, 0.17, -0.215], scale: [0.15, 0.065, 0.07], rot: [0, s * -0.35, s * -0.4] }),
          // soft flick at the ends
          part(blob, color, { pos: [s * 0.25, -0.22, 0.13], scale: [0.08, 0.045, 0.12], rot: [0, 0, s * -0.3] }),
        ]),
        part(blob, color, { pos: [0, -0.18, 0.2], scale: [0.25, 0.08, 0.12] }),
      ];
    case 'medium': // his: swept-up top, falling to just below the neck at the back and sides
      return [
        cap(0.47),
        back(0.3, 0.55, 0.315),
        part(blob, color, { pos: [0, 0.23, -0.04], scale: [0.25, 0.1, 0.24] }), // volume on top
        part(blob, color, { pos: [0.04, 0.215, -0.2], scale: [0.17, 0.07, 0.08], rot: [0.35, 0, -0.15] }), // front sweep
        part(blob, color, { pos: [0, -0.3, 0.13], scale: [0.24, 0.15, 0.13] }), // down past the neck
        ...[-1, 1].map((s) => part(blob, color, {
          pos: [s * 0.262, -0.13, 0.02], scale: [0.065, 0.2, 0.15], rot: [0, 0, s * 0.06],
        })),
      ];
    case 'long':
      return [
        cap(),
        back(0.3, 0.5),
        part(new CylinderGeometry(0.2, 0.1, 0.5, 10), color, { pos: [0, -0.38, 0.14] }),
      ];
    case 'lowtail': // hair pulled back into a small low tail
      return [
        cap(0.45),
        back(0.3, 0.3, 0.3),
        part(sphere(0.1), color, { pos: [0, -0.1, 0.27] }),
        part(new CylinderGeometry(0.07, 0.04, 0.22, 8), color, { pos: [0, -0.26, 0.29] }),
      ];
    case 'bun':
      return [cap(), back(0.3, 0.2), part(sphere(0.11), color, { pos: [0, 0.31, 0.06] })];
    default:
      return [cap(0.44), back(0.3, 0.22, 0.3)];
  }
}

/** Larger accessories that get the ink outline (glasses, hair flower). */
export function accessoryParts(look) {
  const out = [];
  if (look.glasses) {
    const ring = new TorusGeometry(0.07, 0.012, 6, 16);
    for (const s of [-1, 1]) out.push(part(ring, 'black', { pos: [s * 0.1, 0, -0.275] }));
    out.push(part(new BoxGeometry(0.06, 0.012, 0.012), 'black', { pos: [0, 0.015, -0.278] }));
  }
  if (look.accessories.includes('flower')) {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU;
      out.push(
        part(sphere(0.045), 'white', {
          pos: [0.2 + Math.cos(a) * 0.06, 0.17 + Math.sin(a) * 0.06, -0.12],
        }),
      );
    }
    out.push(part(sphere(0.035), 'yellow', { pos: [0.2, 0.17, -0.14] }));
  }
  return out;
}

/** Fine face details drawn without an outline: lashes, brows, earrings, nose stud. */
export function faceDetailParts(look) {
  const out = [];
  const has = (a) => look.accessories.includes(a);
  if (look.lashes) {
    for (const s of [-1, 1]) {
      // two little flicks at the outer corner + a soft brow
      out.push(part(blob, 'lash', { pos: [s * 0.135, 0.035, -0.248], scale: [0.022, 0.006, 0.006], rot: [0, 0, s * 0.6] }));
      out.push(part(blob, 'lash', { pos: [s * 0.125, 0.048, -0.25], scale: [0.016, 0.005, 0.005], rot: [0, 0, s * 0.9] }));
      out.push(part(blob, 'hairSoft', { pos: [s * 0.1, 0.085, -0.264], scale: [0.045, 0.008, 0.006], rot: [0, 0, s * -0.12] }));
    }
  }
  if (look.stubble) {
    // very light, patchy stubble: thin mustache line, chin, faint jaw
    out.push(part(blob, 'stubble', { pos: [0, -0.052, -0.268], scale: [0.055, 0.008, 0.006] }));
    out.push(part(blob, 'stubble', { pos: [0, -0.165, -0.222], scale: [0.085, 0.045, 0.05] }));
    for (const s of [-1, 1]) {
      out.push(part(blob, 'stubble', { pos: [s * 0.15, -0.13, -0.19], scale: [0.06, 0.05, 0.05], rot: [0, s * 0.6, 0] }));
    }
  }
  if (has('earrings')) {
    for (const s of [-1, 1]) out.push(part(sphere(0.03), 'yellow', { pos: [s * 0.275, -0.1, -0.02] }));
  }
  if (has('noseStud')) {
    out.push(part(blob, 'gold', { pos: [-0.032, -0.042, -0.276], scale: [0.009, 0.009, 0.006] }));
  }
  return out;
}

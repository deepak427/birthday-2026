import {
  Group, Mesh, CircleGeometry, MeshBasicMaterial, BoxGeometry, CylinderGeometry, SphereGeometry,
  TorusGeometry, ConeGeometry, BufferGeometry, Float32BufferAttribute, Points, PointsMaterial,
} from 'three';
import { part, buildMesh } from '@/world/builders/parts.js';
import { addOutline } from '@/rendering/outline.js';

const box = new BoxGeometry(1, 1, 1);
const ball = new SphereGeometry(1, 12, 10);
const cyl = (r, h, n = 16) => new CylinderGeometry(r, r, h, n);

/** Big flat ground disc. */
export const ground = (color = 'grass', r = 90) => buildMesh([part(cyl(r, 0.2, 48), color, { pos: [0, -0.1, 0] })]);

/** Flat glowing disc (sun, moon) at `pos`, turned to face `facing`. */
export function skyDisc(color, radius, pos, facing) {
  const m = new Mesh(new CircleGeometry(radius, 40), new MeshBasicMaterial({ color, fog: false }));
  m.position.set(...pos);
  m.lookAt(...facing);
  return m;
}

/**
 * Sunflowers scattered in [x0,x1] x [z0,z1], skipping a strip |z| < gap (their path).
 * Heads turn toward +Z (the camera side) and the setting sun.
 */
export function sunflowerField(rng, { x0, x1, z0, z1, gap = 1.6, count = 220 }) {
  const parts = [];
  const petal = new ConeGeometry(0.07, 0.2, 4);
  for (let n = 0; n < count; n++) {
    const x = x0 + rng() * (x1 - x0);
    const z = z0 + rng() * (z1 - z0);
    if (Math.abs(z) < gap) continue;
    const h = 0.9 + rng() * 0.7;
    parts.push(part(cyl(0.025, h, 5), 'leafDark', { pos: [x, h / 2, z] }));
    parts.push(part(ball, 'leaf', { pos: [x + 0.08, h * 0.45, z], scale: [0.14, 0.03, 0.08], rot: [0, 0, -0.5] }));
    const tilt = -0.25 - rng() * 0.25;
    parts.push(part(cyl(0.17, 0.05), 'sunPetal', { pos: [x, h, z], rot: [Math.PI / 2 + tilt, 0, 0] }));
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      parts.push(part(petal, 'sunPetal', {
        pos: [x + Math.cos(a) * 0.2, h + Math.sin(a) * 0.2 * Math.cos(tilt), z + Math.sin(a) * 0.2 * Math.sin(tilt)],
        rot: [tilt, 0, a - Math.PI / 2], scale: [1, 1, 0.35], // flat, pointing out from the middle
      }));
    }
    parts.push(part(cyl(0.11, 0.07), 'sunCenter', { pos: [x, h, z + 0.03], rot: [Math.PI / 2 + tilt, 0, 0] }));
  }
  return buildMesh(parts);
}

/** Scooty side-on along +X: `userData.wheels` spin. Seat top at y ~0.42. */
export function createScooty() {
  const group = new Group();
  group.add(addOutline(buildMesh([
    part(box, 'scooty', { pos: [0.05, 0.3, 0], scale: [0.95, 0.22, 0.34] }), // floorboard + body
    part(ball, 'scooty', { pos: [-0.25, 0.38, 0], scale: [0.36, 0.2, 0.2] }), // rear body
    part(box, 'black', { pos: [-0.18, 0.47, 0], scale: [0.55, 0.06, 0.26] }), // seat
    part(box, 'scooty', { pos: [0.5, 0.5, 0], rot: [0, 0, -0.3], scale: [0.12, 0.55, 0.3] }), // front
    part(cyl(0.02, 0.42), 'stoneDark', { pos: [0.6, 0.8, 0], rot: [Math.PI / 2, 0, 0] }), // handlebar
    part(ball, 'lampGlow', { pos: [0.6, 0.66, 0], scale: [0.06, 0.06, 0.06] }),
  ]), 0.012));
  const wheels = [-0.32, 0.5].map((x) => {
    const w = buildMesh([
      part(cyl(0.16, 0.08, 14), 'black', { rot: [Math.PI / 2, 0, 0] }),
      part(cyl(0.07, 0.1, 10), 'stone', { rot: [Math.PI / 2, 0, 0] }),
      part(box, 'stone', { scale: [0.26, 0.03, 0.09] }),
    ]);
    w.position.set(x, 0.16, 0);
    group.add(w);
    return w;
  });
  group.userData.wheels = wheels;
  return group;
}

/** Bowl of Maggi (on his lap). */
export function createBowl() {
  return addOutline(buildMesh([
    part(new CylinderGeometry(0.13, 0.08, 0.1, 16), 'white', { pos: [0, 0.05, 0] }),
    part(cyl(0.115, 0.02), 'noodle', { pos: [0, 0.095, 0] }),
    part(new TorusGeometry(0.03, 0.01, 4, 8), 'noodle', { pos: [0.03, 0.11, 0.02], rot: [Math.PI / 2, 0, 0] }),
  ]), 0.008);
}

/** Fork with a curl of noodles, for his right hand (`userData.storyProp` = removed later). */
export function createFork() {
  const g = buildMesh([
    part(cyl(0.008, 0.2, 5), 'stone', { pos: [0, -0.1, 0] }),
    part(new TorusGeometry(0.025, 0.012, 4, 8), 'noodle', { pos: [0, -0.21, 0], rot: [Math.PI / 2, 0, 0] }),
  ]);
  g.rotation.x = 1.4; // pointing ahead out of the fist
  g.userData.storyProp = true;
  return g;
}

/** Little snack packet: green "Pulse" or orange "Crax". */
export function createPacket(color) {
  const g = buildMesh([
    part(box, color, { scale: [0.12, 0.16, 0.04] }),
    part(box, 'white', { pos: [0, 0.02, 0.021], scale: [0.08, 0.05, 0.005] }),
  ]);
  g.userData.storyProp = true;
  return g;
}

/** Stars on a dome above. */
export function createStars(rng, count = 500, r = 120) {
  const pos = [];
  for (let i = 0; i < count; i++) {
    const a = rng() * Math.PI * 2;
    const y = 0.15 + rng() * 0.85;
    const s = Math.sqrt(1 - y * y);
    pos.push(Math.cos(a) * s * r, y * r, Math.sin(a) * s * r);
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(pos, 3));
  return new Points(geo, new PointsMaterial({ color: '#fff6d8', size: 1.1, sizeAttenuation: true, fog: false }));
}

/** A glowing streak for a shooting star. */
export function createStreak() {
  return new Mesh(new BoxGeometry(6, 0.18, 0.18), new MeshBasicMaterial({ color: '#fffbe8', transparent: true }));
}

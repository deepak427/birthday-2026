import {
  Group, Mesh, Vector3, Quaternion, Euler, SphereGeometry, CylinderGeometry, PlaneGeometry,
  MeshBasicMaterial, CanvasTexture, SRGBColorSpace, DoubleSide,
} from 'three';
import { part, buildMesh } from '@/world/builders/parts.js';
import { addOutline } from '@/rendering/outline.js';

const ball = new SphereGeometry(1, 14, 10);
const rod = new CylinderGeometry(1, 1, 1, 6);
const BALLOON_COLORS = ['pastelPink', 'pastelYellow', 'pastelBlue', 'pastelLilac', 'pastelMint', 'pastelPeach'];
const UP = new Vector3(0, 1, 0);
const _q = new Quaternion();
const _e = new Euler();

/** A thin rod from `a` to `b` (local space), e.g. a balloon string. */
function stick(a, b, color, r = 0.008) {
  const d = b.clone().sub(a);
  _q.setFromUnitVectors(UP, d.clone().normalize());
  return part(rod, color, {
    pos: a.clone().lerp(b, 0.5).toArray(), rot: _e.setFromQuaternion(_q).toArray(), scale: [r, d.length(), r],
  });
}

/** 3-5 balloons on strings, tied to a little weight on the ground. `userData.sway` animates. */
export function createBalloons(rng) {
  const parts = [part(ball, 'stoneDark', { pos: [0, 0.06, 0], scale: [0.07, 0.06, 0.07] })];
  const knot = new Vector3(0, 0.1, 0);
  const n = 3 + Math.floor(rng() * 3);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rng();
    const top = new Vector3(Math.cos(a) * (0.25 + rng() * 0.25), 2.1 + rng() * 0.8, Math.sin(a) * (0.25 + rng() * 0.25));
    const color = BALLOON_COLORS[Math.floor(rng() * BALLOON_COLORS.length)];
    parts.push(part(ball, color, { pos: top.toArray(), scale: [0.26, 0.32, 0.26] }));
    parts.push(part(ball, color, { pos: [top.x, top.y - 0.33, top.z], scale: [0.04, 0.04, 0.04] })); // knot
    parts.push(stick(knot, new Vector3(top.x, top.y - 0.35, top.z), 'white'));
  }
  const group = new Group();
  group.add(addOutline(buildMesh(parts), 0.012));
  group.userData.sway = rng() * 10;
  return group;
}

/**
 * Paper lantern on a short post (below the camera's eye line), for along the way.
 * The warm body glows at night. `userData.light` = local point for its halo.
 */
export function createLantern(rng) {
  const cap = BALLOON_COLORS[Math.floor(rng() * BALLOON_COLORS.length)];
  const group = new Group();
  group.add(buildMesh([
    part(rod, 'woodDark', { pos: [0, 0.55, 0], scale: [0.035, 1.1, 0.035] }),
    part(rod, 'woodDark', { pos: [0.12, 1.08, 0], rot: [0, 0, Math.PI / 2], scale: [0.025, 0.26, 0.025] }),
    part(rod, 'white', { pos: [0.24, 0.98, 0], scale: [0.006, 0.18, 0.006] }),
    part(ball, 'lampGlow', { pos: [0.24, 0.78, 0], scale: [0.14, 0.17, 0.14] }),
    part(rod, cap, { pos: [0.24, 0.96, 0], scale: [0.09, 0.04, 0.09] }),
    part(rod, cap, { pos: [0.24, 0.6, 0], scale: [0.08, 0.035, 0.08] }),
  ]));
  group.userData.light = new Vector3(0.24, 0.78, 0);
  return group;
}

/** A pole with a little ball on top (for bunting). Height 2.6. */
export function createPole() {
  return buildMesh([
    part(rod, 'woodDark', { pos: [0, 1.3, 0], scale: [0.05, 2.6, 0.05] }),
    part(ball, 'gold', { pos: [0, 2.65, 0], scale: [0.08, 0.08, 0.08] }),
  ]);
}
export const POLE_TOP = 2.55;

function bannerTexture(text) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 200;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f7a9c6';
  ctx.beginPath();
  ctx.roundRect(6, 6, 1012, 188, 40);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 8;
  ctx.setLineDash([22, 16]);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = "800 92px 'Trebuchet MS', 'Segoe UI', system-ui, sans-serif";
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 512, 106);
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

/** Big banner on two poles, readable from its front (local -Z). */
export function createBanner(text) {
  const group = new Group();
  group.add(buildMesh([
    part(rod, 'woodDark', { pos: [-2.3, 1.6, 0], scale: [0.07, 3.2, 0.07] }),
    part(rod, 'woodDark', { pos: [2.3, 1.6, 0], scale: [0.07, 3.2, 0.07] }),
    part(ball, 'gold', { pos: [-2.3, 3.25, 0], scale: [0.11, 0.11, 0.11] }),
    part(ball, 'gold', { pos: [2.3, 3.25, 0], scale: [0.11, 0.11, 0.11] }),
  ]));
  const board = new Mesh(new PlaneGeometry(4.5, 0.88), new MeshBasicMaterial({ map: bannerTexture(text), side: DoubleSide }));
  board.position.set(0, 2.6, 0);
  board.rotation.y = Math.PI; // plane faces +Z by default; the banner's front is -Z
  group.add(board);
  group.userData.poles = [new Vector3(-2.3, 0, 0), new Vector3(2.3, 0, 0)];
  return group;
}

/** Three-tier birthday cake with candles (flames glow at night). `userData.flames` = local points. */
export function createCake() {
  const cyl = (r, h) => new CylinderGeometry(r, r, h, 24);
  const parts = [
    part(cyl(0.95, 0.55), 'cream', { pos: [0, 0.28, 0] }),
    part(cyl(0.98, 0.08), 'partyRose', { pos: [0, 0.56, 0] }),
    part(cyl(0.68, 0.45), 'partyRose', { pos: [0, 0.82, 0] }),
    part(cyl(0.71, 0.07), 'white', { pos: [0, 1.06, 0] }),
    part(cyl(0.42, 0.38), 'white', { pos: [0, 1.28, 0] }),
    part(cyl(0.45, 0.06), 'pink', { pos: [0, 1.48, 0] }),
  ];
  // frosting dots + cherries around the tiers
  [[0.96, 0.4, 14, 'pink'], [0.69, 0.9, 11, 'yellow'], [0.43, 1.32, 8, 'blue']].forEach(([r, y, n, c]) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      parts.push(part(ball, c, { pos: [Math.cos(a) * r, y, Math.sin(a) * r], scale: [0.06, 0.06, 0.06] }));
    }
  });
  const flames = [];
  const candleColors = ['blue', 'pink', 'yellow', 'green', 'purple'];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const x = Math.cos(a) * 0.24;
    const z = Math.sin(a) * 0.24;
    parts.push(part(rod, candleColors[i], { pos: [x, 1.66, z], scale: [0.035, 0.3, 0.035] }));
    parts.push(part(ball, 'lampGlow', { pos: [x, 1.86, z], scale: [0.045, 0.075, 0.045] }));
    flames.push(new Vector3(x, 1.88, z));
  }
  const group = new Group();
  group.add(addOutline(buildMesh(parts), 0.014));
  group.userData.flames = flames;
  return group;
}

import { Vector3, Quaternion, Euler, ConeGeometry, SphereGeometry, CylinderGeometry } from 'three';
import { part, buildMesh } from '@/world/builders/parts.js';
import { orientationFromUp } from '@/math/sphere.js';

const FLAG_COLORS = ['pastelPink', 'pastelYellow', 'pastelBlue', 'pastelLilac', 'pastelMint', 'pastelPeach'];
const flag = new ConeGeometry(0.14, 0.28, 3).rotateX(Math.PI); // tip pointing down
const bulb = new SphereGeometry(0.045, 8, 6);
const rod = new CylinderGeometry(1, 1, 1, 4);
const _q = new Quaternion();
const _e = new Euler();
const _qa = new Quaternion();

/**
 * A sagging string of triangle pennants with little fairy bulbs between them, from world
 * point `a` to `b` (both pole tops). Returns { mesh, bulbs } (bulb world points, for night glow).
 * `up` defaults to the planet's up there; rooms pass +Y.
 */
export function createBunting(a, b, offset = 0, up = a.clone().add(b).normalize()) {
  const along = b.clone().sub(a);
  const len = along.length();
  along.normalize();
  const sag = Math.min(0.6, len * 0.09);
  const at = (t) => a.clone().lerp(b, t).addScaledVector(up, -sag * 4 * t * (1 - t));
  orientationFromUp(up, new Vector3().crossVectors(along, up), _q); // flags face across the string

  const parts = [];
  const bulbs = [];
  const segs = Math.max(4, Math.round(len / 0.5));
  for (let i = 0; i < segs; i++) {
    const p = at(i / segs);
    const q = at((i + 1) / segs);
    const d = q.clone().sub(p);
    _qa.setFromUnitVectors(new Vector3(0, 1, 0), d.clone().normalize());
    parts.push(part(rod, 'white', {
      pos: p.clone().lerp(q, 0.5).toArray(), rot: _e.setFromQuaternion(_qa).toArray(), scale: [0.008, d.length(), 0.008],
    }));
    const mid = at((i + 0.5) / segs);
    const color = FLAG_COLORS[(i + offset) % FLAG_COLORS.length];
    parts.push(part(flag, color, {
      pos: mid.clone().addScaledVector(up, -0.15).toArray(), rot: _e.setFromQuaternion(_q).toArray(),
    }));
    if (i > 0) {
      parts.push(part(bulb, 'lampGlow', { pos: p.clone().addScaledVector(up, -0.03).toArray() }));
      bulbs.push(p.clone().addScaledVector(up, -0.03));
    }
  }
  return { mesh: buildMesh(parts), bulbs };
}

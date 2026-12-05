import { Vector3 } from 'three';

/** Smooth 0..1 ramp of `t` between `a` and `b`. */
export const ramp = (t, a, b) => {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
export const lerp = (a, b, t) => a + (b - a) * t;

/** Yaw (rotation.y) that makes a character at (x, z) face the point (tx, tz). */
export const yawTo = (x, z, tx, tz) => Math.atan2(-(tx - x), -(tz - z));
/** Yaw for walking along +X / -X / toward the camera (+Z). */
export const FACE = { east: -Math.PI / 2, west: Math.PI / 2, camera: Math.PI, away: 0 };

/** Sets a pose only when it changes (so blends aren't restarted every frame). */
export function pose(ch, name) {
  if (ch.pose !== (name ?? null)) ch.setPose(name ?? null);
}

/**
 * Camera keyframes: [{ t, pos: [x, y, z], at: [x, y, z] }], eased between neighbours.
 * `shot(keys, t)` -> { pos, at } (Vector3s, reused).
 */
const _p = new Vector3();
const _a = new Vector3();
const _p2 = new Vector3();
const _a2 = new Vector3();
export function shot(keys, t) {
  let i = 0;
  while (i < keys.length - 1 && t > keys[i + 1].t) i++;
  const k0 = keys[i];
  const k1 = keys[Math.min(i + 1, keys.length - 1)];
  const f = k1 === k0 ? 0 : ramp(t, k0.t, k1.t);
  _p.fromArray(k0.pos).lerp(_p2.fromArray(k1.pos), f);
  _a.fromArray(k0.at).lerp(_a2.fromArray(k1.at), f);
  return { pos: _p, at: _a };
}

/** Small seeded random (same layout every time). */
export function seeded(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

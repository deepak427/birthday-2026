import { Vector3, Quaternion, Matrix4 } from 'three';

export const DEG = Math.PI / 180;
export const TAU = Math.PI * 2;

const _m = new Matrix4();
const _x = new Vector3();
const _z = new Vector3();
const _ref = new Vector3();
const _east = new Vector3();
const _north = new Vector3();
const _t = new Vector3();

/** Surface normal at a point on a planet centered at the origin. */
export const surfaceUp = (position, out = new Vector3()) => out.copy(position).normalize();

/** Removes the component of `v` along `up`, leaving a tangent-plane vector (mutates `v`). */
export const projectOnTangent = (v, up) => v.addScaledVector(up, -v.dot(up));

/** Angle in radians between two unit vectors. */
export const angleBetween = (a, b) => Math.acos(Math.min(1, Math.max(-1, a.dot(b))));

/** Unit direction for a latitude/longitude in degrees (lon 0, lat 0 = +Z axis). */
export function latLonToDir(latDeg, lonDeg, out = new Vector3()) {
  const lat = latDeg * DEG;
  const lon = lonDeg * DEG;
  return out.set(Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon));
}

/** Tangent unit vector at `up` pointing toward compass heading `yaw` (0 = north, radians). */
export function tangentFromYaw(up, yaw, out = new Vector3()) {
  _ref.set(0, 1, 0);
  if (Math.abs(up.y) > 0.99) _ref.set(1, 0, 0);
  _east.crossVectors(_ref, up).normalize();
  _north.crossVectors(up, _east);
  return out.copy(_north).multiplyScalar(Math.cos(yaw)).addScaledVector(_east, Math.sin(yaw));
}

/** Point `angle` radians away from `center` along compass heading `azimuth`. */
export function offsetDir(center, angle, azimuth, out = new Vector3()) {
  tangentFromYaw(center, azimuth, _t);
  return out.copy(center).multiplyScalar(Math.cos(angle)).addScaledVector(_t, Math.sin(angle));
}

/**
 * Builds an orientation whose local +Y is `up` and local -Z is `forward`
 * (projected onto the tangent plane). Writes into `out`.
 */
export function orientationFromUp(up, forward, out = new Quaternion()) {
  _z.copy(forward).negate();
  projectOnTangent(_z, up).normalize();
  _x.crossVectors(up, _z).normalize();
  _m.makeBasis(_x, up, _z);
  return out.setFromRotationMatrix(_m);
}

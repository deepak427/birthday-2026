import { Vector3 } from 'three';
import { PATHS } from '@/data/paths.js';
import { latLonToDir, angleBetween } from '@/math/sphere.js';

const segments = [];
for (const line of PATHS) {
  for (let i = 0; i < line.length - 1; i++) {
    const a = latLonToDir(...line[i]);
    const b = latLonToDir(...line[i + 1]);
    segments.push({ a, b, n: new Vector3().crossVectors(a, b).normalize(), len: angleBetween(a, b) });
  }
}

const _p = new Vector3();

function segmentDistance({ a, b, n, len }, dir) {
  const s = dir.dot(n);
  _p.copy(dir).addScaledVector(n, -s);
  if (_p.lengthSq() > 1e-8) {
    _p.normalize();
    if (angleBetween(a, _p) + angleBetween(_p, b) <= len + 1e-4) return Math.asin(Math.abs(s));
  }
  return Math.min(angleBetween(dir, a), angleBetween(dir, b));
}

/** Smallest angular distance (radians) from unit vector `dir` to any path. */
export function pathDistance(dir) {
  let best = Infinity;
  for (const seg of segments) best = Math.min(best, segmentDistance(seg, dir));
  return best;
}

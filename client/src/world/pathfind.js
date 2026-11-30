import { Vector3 } from 'three';
import { config } from '@/core/config.js';

const R = config.planetRadius;
const DEG = Math.PI / 180;

/** Small binary heap keyed by `f`, for A*. */
class Heap {
  items = [];
  push(node) {
    const a = this.items;
    a.push(node);
    let i = a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (a[p].f <= a[i].f) break;
      [a[p], a[i]] = [a[i], a[p]];
      i = p;
    }
  }
  pop() {
    const a = this.items;
    const top = a[0];
    const last = a.pop();
    if (a.length) {
      a[0] = last;
      let i = 0;
      for (;;) {
        const l = i * 2 + 1;
        const r = l + 1;
        let m = i;
        if (l < a.length && a[l].f < a[m].f) m = l;
        if (r < a.length && a[r].f < a[m].f) m = r;
        if (m === i) break;
        [a[m], a[i]] = [a[i], a[m]];
        i = m;
      }
    }
    return top;
  }
  get size() {
    return this.items.length;
  }
}

/**
 * Walkable route on the planet from `from` to `to` (world points), around trees, houses and
 * water: A* on a lat/lon grid (`stepDeg`), then smoothed into a few straight runs.
 * Returns ground-level world points, or null if no route was found.
 */
export function findPath(planet, from, to, { stepDeg = 0.8, margin = 0.55, maxNodes = 120000 } = {}) {
  const NLAT = Math.round(180 / stepDeg) + 1;
  const NLON = Math.round(360 / stepDeg);
  const cellOf = (p) => {
    const d = p.clone().normalize();
    const lat = Math.asin(Math.max(-1, Math.min(1, d.y))) / DEG;
    const lon = ((Math.atan2(d.x, d.z) / DEG) + 360) % 360;
    return [Math.round((lat + 90) / stepDeg), Math.round(lon / stepDeg) % NLON];
  };
  const dirOf = (i, j) => {
    const lat = (-90 + i * stepDeg) * DEG;
    const lon = j * stepDeg * DEG;
    return new Vector3(Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon));
  };
  const key = (i, j) => i * NLON + j;
  const walkCache = new Map();
  const walkable = (i, j) => {
    const k = key(i, j);
    if (!walkCache.has(k)) walkCache.set(k, planet.isWalkable(dirOf(i, j).multiplyScalar(R + 1), margin));
    return walkCache.get(k);
  };

  const [si, sj] = cellOf(from);
  const [ti, tj] = cellOf(to);
  const goal = dirOf(ti, tj);
  const h = (i, j) => Math.acos(Math.max(-1, Math.min(1, dirOf(i, j).dot(goal)))) * R;
  const g = new Map([[key(si, sj), 0]]);
  const came = new Map();
  const open = new Heap();
  open.push({ i: si, j: sj, f: h(si, sj) });
  const closed = new Set();
  let found = false;

  while (open.size && closed.size < maxNodes) {
    const { i, j } = open.pop();
    const k = key(i, j);
    if (closed.has(k)) continue;
    closed.add(k);
    if (i === ti && j === tj) { found = true; break; }
    const here = dirOf(i, j);
    for (let di = -1; di <= 1; di++) {
      for (let dj = -1; dj <= 1; dj++) {
        if (!di && !dj) continue;
        const ni = i + di;
        if (ni < 1 || ni >= NLAT - 1) continue;
        const nj = (j + dj + NLON) % NLON;
        const nk = key(ni, nj);
        if (closed.has(nk)) continue;
        const isGoal = ni === ti && nj === tj;
        if (!isGoal && !walkable(ni, nj)) continue;
        const cost = g.get(k) + here.distanceTo(dirOf(ni, nj)) * R;
        if (cost < (g.get(nk) ?? Infinity)) {
          g.set(nk, cost);
          came.set(nk, k);
          open.push({ i: ni, j: nj, f: cost + h(ni, nj) });
        }
      }
    }
  }
  if (!found) return null;

  const cells = [];
  for (let k = key(ti, tj); k !== undefined; k = came.get(k)) cells.push(k);
  cells.reverse();
  const pts = [from.clone(), ...cells.slice(1, -1).map((k) => dirOf(Math.floor(k / NLON), k % NLON).multiplyScalar(R)), to.clone()];
  return smooth(planet, pts, margin).map((p) => p.setLength(planet.groundRadius(p)));
}

/** Line of sight on the surface: every ~0.4 units between a and b is walkable. */
function clear(planet, a, b, margin) {
  const steps = Math.ceil(a.distanceTo(b) / 0.4);
  const p = new Vector3();
  for (let s = 1; s < steps; s++) {
    p.lerpVectors(a, b, s / steps).setLength(R + 1);
    if (!planet.isWalkable(p, margin)) return false;
  }
  return true;
}

/** Drops in-between points while the straight run stays clear (fewer, longer straight runs). */
function smooth(planet, pts, margin) {
  const out = [pts[0]];
  let i = 0;
  while (i < pts.length - 1) {
    let j = pts.length - 1;
    while (j > i + 1 && !clear(planet, pts[i], pts[j], margin)) j--;
    out.push(pts[j]);
    i = j;
  }
  return out;
}

/** Total length of a path (world units). */
export const pathLength = (pts) => pts.reduce((sum, p, i) => (i ? sum + p.distanceTo(pts[i - 1]) : 0), 0);

/** Index + point `back` world units before the end of the path (for the second stretch). */
export function pointFromEnd(pts, back) {
  let left = back;
  for (let i = pts.length - 1; i > 0; i--) {
    const seg = pts[i].distanceTo(pts[i - 1]);
    if (seg >= left) return { index: i, point: pts[i].clone().lerp(pts[i - 1], left / seg) };
    left -= seg;
  }
  return { index: 1, point: pts[0].clone() };
}

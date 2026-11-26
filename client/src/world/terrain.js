import { Vector3, IcosahedronGeometry, BufferAttribute } from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { config } from '@/core/config.js';
import { BIOMES } from '@/data/biomes.js';
import { SWATCH } from '@/data/palette.js';
import { swatchCoords } from '@/rendering/colorAtlas.js';
import { latLonToDir, angleBetween, DEG } from '@/math/sphere.js';
import { pathDistance } from './paths.js';

export const WATER_LEVEL = -0.6;
const PATH_HALF_WIDTH = 0.04; // radians
const R = config.planetRadius;

const zones = Object.values(BIOMES)
  .filter((b) => b.terrain)
  .map((b) => ({ dir: latLonToDir(b.lat, b.lon), radius: b.radius * DEG, ...b.terrain }));

const smoothstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Terrain height above the base radius for a unit direction. Pure function. */
export function terrainHeight(dir) {
  let h =
    0.4 +
    0.9 * Math.sin(dir.x * 3.1 + 1.3) * Math.sin(dir.y * 2.7 + 0.4) +
    0.6 * Math.sin(dir.z * 5.3 + dir.x * 2.1) * Math.cos(dir.y * 4.1);
  for (const z of zones) {
    const w = 1 - smoothstep(z.radius * 0.45, z.radius, angleBetween(dir, z.dir));
    if (w <= 0) continue;
    h = z.level !== undefined ? h + (z.level - h) * w : h + z.add * w;
  }
  return h;
}

function pickSwatch(h, dir) {
  if (h < WATER_LEVEL + 0.2) return SWATCH.sandWet;
  if (h < 0.1) return SWATCH.sand;
  if (pathDistance(dir) < PATH_HALF_WIDTH) return SWATCH.path;
  const n = Math.sin(dir.x * 80 + dir.y * 60 + dir.z * 40);
  if (n > 0.55) return SWATCH.grassLight;
  return n < -0.55 ? SWATCH.grassDark : SWATCH.grass;
}

/** Low-poly planet: smooth normals, one flat color per triangle. */
export function createTerrainGeometry() {
  let geo = new IcosahedronGeometry(1, 48);
  geo.deleteAttribute('normal');
  geo.deleteAttribute('uv');
  geo = mergeVertices(geo);

  const pos = geo.attributes.position;
  const d = new Vector3();
  for (let i = 0; i < pos.count; i++) {
    d.fromBufferAttribute(pos, i).normalize();
    pos.setXYZ(i, ...d.multiplyScalar(R + terrainHeight(d)).toArray());
  }
  geo.computeVertexNormals();
  geo = geo.toNonIndexed();

  paintFaces(geo);
  return geo;
}

function paintFaces(geo) {
  const pos = geo.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  const c = new Vector3();
  const v = new Vector3();
  for (let f = 0; f < pos.count; f += 3) {
    c.set(0, 0, 0);
    for (let k = 0; k < 3; k++) c.add(v.fromBufferAttribute(pos, f + k));
    c.multiplyScalar(1 / 3);
    const h = c.length() - R;
    const [u, w] = swatchCoords(pickSwatch(h, c.normalize()));
    for (let k = 0; k < 3; k++) {
      uv[(f + k) * 2] = u;
      uv[(f + k) * 2 + 1] = w;
    }
  }
  geo.setAttribute('uv', new BufferAttribute(uv, 2));
}

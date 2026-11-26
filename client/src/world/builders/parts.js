import { Matrix4, Quaternion, Euler, Vector3, Mesh } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { SWATCH } from '@/data/palette.js';
import { swatchUV } from '@/rendering/colorAtlas.js';
import { getToonMaterial } from '@/rendering/ToonMaterial.js';

const _m = new Matrix4();
const _q = new Quaternion();
const _e = new Euler();
const _p = new Vector3();
const _s = new Vector3();

/**
 * Clones `geometry`, transforms it, and maps all UVs to a named palette color.
 * Output is non-indexed so parts can always be merged together.
 */
export function part(geometry, color, { pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1] } = {}) {
  const swatch = SWATCH[color];
  if (swatch === undefined) throw new Error(`Unknown palette color "${color}"`);
  const g = geometry.index ? geometry.toNonIndexed() : geometry.clone();
  _q.setFromEuler(_e.set(rot[0], rot[1], rot[2]));
  _m.compose(_p.set(...pos), _q, _s.set(...scale));
  g.applyMatrix4(_m);
  swatchUV(g, swatch);
  return g;
}

/** Merges parts into one geometry (one draw call). */
export function mergeParts(parts) {
  const merged = mergeGeometries(parts, false);
  if (!merged) throw new Error('mergeParts: incompatible geometries');
  parts.forEach((g) => g.dispose());
  return merged;
}

/** Merges parts into a Mesh using the shared toon material. */
export const buildMesh = (parts) => new Mesh(mergeParts(parts), getToonMaterial());

/** Soft "painterly" shading: normals radiate from `center` (Vector3), like a puffy blob. */
export function softenNormals(geometry, center) {
  const pos = geometry.attributes.position;
  const nor = geometry.attributes.normal;
  const v = new Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).sub(center).normalize();
    nor.setXYZ(i, v.x, v.y, v.z);
  }
  nor.needsUpdate = true;
  return geometry;
}

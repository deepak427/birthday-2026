import { Mesh } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { getToonMaterial } from '@/rendering/ToonMaterial.js';

/** Bakes every mesh in `group` (world transforms applied) into a single mesh. */
export function batchGroup(group) {
  group.updateMatrixWorld(true);
  const geos = [];
  group.traverse((o) => {
    if (!o.isMesh) return;
    const g = o.geometry.clone();
    g.applyMatrix4(o.matrixWorld);
    geos.push(g);
  });
  group.traverse((o) => o.isMesh && o.geometry.dispose());
  group.clear();
  return new Mesh(mergeGeometries(geos, false), getToonMaterial());
}

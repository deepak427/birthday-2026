import { Raycaster, Vector3 } from 'three';
import { MeshBVH, acceleratedRaycast } from 'three-mesh-bvh';

const _dir = new Vector3();
const _origin = new Vector3();

/** BVH-accelerated ground lookup toward the planet center. */
export class PlanetCollider {
  constructor(mesh) {
    mesh.geometry.boundsTree = new MeshBVH(mesh.geometry);
    mesh.raycast = acceleratedRaycast;
    this.mesh = mesh;
    this.raycaster = new Raycaster();
    this.raycaster.firstHitOnly = true;
  }

  /** Returns distance-from-center of the ground below `position`, or null. */
  groundRadius(position) {
    _dir.copy(position).normalize().negate();
    _origin.copy(position).addScaledVector(_dir, -5); // start above the player
    this.raycaster.set(_origin, _dir);
    const hit = this.raycaster.intersectObject(this.mesh, false)[0];
    return hit ? hit.point.length() : null;
  }
}

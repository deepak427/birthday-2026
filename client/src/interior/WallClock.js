import { Group, BoxGeometry, CylinderGeometry } from 'three';
import { part, buildMesh } from '@/world/builders/parts.js';
import { DEG } from '@/math/sphere.js';

const box = new BoxGeometry(1, 1, 1);
const disc = (r, h) => new CylinderGeometry(r, r, h, 24).rotateX(Math.PI / 2);

/** Big wall clock. While `active`, the red second hand ticks once per second. */
export class WallClock {
  constructor() {
    this.group = new Group();
    const faceParts = [
      part(disc(0.78, 0.1), 'woodDark'),
      part(disc(0.68, 0.14), 'cream'),
      part(box, 'black', { pos: [0, 0.18, 0.08], scale: [0.07, 0.36, 0.05] }), // hour
      part(box, 'black', { pos: [0.2, 0, 0.08], rot: [0, 0, -Math.PI / 2], scale: [0.05, 0.5, 0.05] }), // minute
      part(disc(0.06, 0.18), 'black'),
    ];
    for (let i = 0; i < 12; i++) {
      const a = i * 30 * DEG;
      faceParts.push(part(box, 'black', {
        pos: [Math.sin(a) * 0.58, Math.cos(a) * 0.58, 0.08],
        rot: [0, 0, -a],
        scale: [0.04, i % 3 ? 0.08 : 0.14, 0.04],
      }));
    }
    this.group.add(buildMesh(faceParts));

    this.second = new Group();
    this.second.position.z = 0.11;
    this.second.add(buildMesh([part(box, 'red', { pos: [0, 0.22, 0], scale: [0.025, 0.62, 0.025] })]));
    this.group.add(this.second);

    this.active = false;
    this.elapsed = 0;
  }

  start() {
    this.elapsed = 0;
    this.active = true;
  }

  stop() {
    this.active = false;
  }

  update(dt) {
    if (this.active) this.elapsed += dt;
    const whole = Math.floor(this.elapsed);
    // quick snap to the next tick, like a real quartz clock
    const snap = Math.min(1, (this.elapsed - whole) / 0.12);
    const eased = 1 - (1 - snap) ** 3;
    this.second.rotation.z = -(whole + eased) * 6 * DEG;
  }
}

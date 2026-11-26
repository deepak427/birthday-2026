import { Group, CylinderGeometry, SphereGeometry } from 'three';
import gsap from 'gsap';
import { part, buildMesh } from '@/world/builders/parts.js';

/**
 * Small lip balm tube held in the hand. Built along the arm's -Y axis, so the
 * balm tip points away from the palm (toward her lips when she raises it).
 */
export class LipBalm {
  constructor() {
    this.group = new Group();
    this.body = buildMesh([
      part(new CylinderGeometry(0.026, 0.026, 0.1, 10), 'pink', { pos: [0, -0.04, 0] }),
      part(new CylinderGeometry(0.027, 0.027, 0.012, 10), 'gold', { pos: [0, -0.095, 0] }),
      part(new CylinderGeometry(0.02, 0.02, 0.03, 10), 'lipBalm', { pos: [0, -0.115, 0] }),
      part(new SphereGeometry(0.02, 8, 6), 'lipBalm', { pos: [0, -0.13, 0], scale: [1, 0.6, 1] }),
    ]);
    this.cap = buildMesh([
      part(new CylinderGeometry(0.028, 0.028, 0.06, 10), 'white', { pos: [0, -0.125, 0] }),
    ]);
    this.group.add(this.body, this.cap);
    this.group.visible = false;
  }

  /** Pops into her hand (as if taken out of the pocket). */
  show() {
    this.group.visible = true;
    this.cap.visible = true;
    this.cap.position.set(0, 0, 0);
    this.group.scale.setScalar(0.01);
    return gsap.to(this.group.scale, { x: 1, y: 1, z: 1, duration: 0.3, ease: 'back.out(3)' });
  }

  /** Twists the cap off and tucks it away. */
  uncap() {
    return gsap
      .timeline()
      .to(this.cap.rotation, { y: Math.PI * 2, duration: 0.35 })
      .to(this.cap.position, { y: -0.08, x: 0.05, duration: 0.2 })
      .then(() => (this.cap.visible = false));
  }

  recap() {
    this.cap.visible = true;
    this.cap.position.set(0, 0, 0);
  }

  hide() {
    return gsap
      .to(this.group.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.25, ease: 'back.in(2)' })
      .then(() => (this.group.visible = false));
  }
}

import { Group, CapsuleGeometry, SphereGeometry, CylinderGeometry, Vector3, Quaternion } from 'three';
import gsap from 'gsap';
import { part, buildMesh } from '@/world/builders/parts.js';

/** Where the clip sits in her hair (head-local) and how it is held in the hand (hand-local). */
const HOME = { pos: [0.262, 0.13, -0.13], rot: [1.25, 0, -0.55] };
const GRIP = { pos: new Vector3(0, -0.06, -0.01), rot: new Quaternion() }; // tip points out of the fist

/**
 * Blue barrette worn in her hair. During the lock-pick scene it moves to her hand
 * (`take`), and goes back to the hair afterwards (`putBack`). Long axis = local Y;
 * the thin metal end at -Y is the part that goes into the keyhole.
 */
export class HairClip {
  constructor({ color = 'clipBlue', accent = 'clipLight' } = {}) {
    this.group = new Group();
    this.group.add(buildMesh([
      part(new CapsuleGeometry(0.02, 0.12, 4, 8), color, { scale: [1, 1, 0.65] }),
      ...[-0.045, 0, 0.045].map((y) =>
        part(new SphereGeometry(0.014, 8, 6), accent, { pos: [0, y, -0.013] })),
      part(new CylinderGeometry(0.004, 0.004, 0.06, 5), 'stone', { pos: [0, -0.1, 0] }),
    ]));
    this.home = null;
    this.reset();
  }

  /** Puts the clip into its resting place on the head. */
  mount(head) {
    this.home = head;
    head.add(this.group);
    this.reset();
  }

  reset() {
    if (this.home && this.group.parent !== this.home) this.home.add(this.group);
    this.group.position.set(...HOME.pos);
    this.group.rotation.set(...HOME.rot);
  }

  /** Unclips from the hair into `hand`, settling into the grip. */
  take(hand, duration = 0.45) {
    hand.attach(this.group); // keep world transform, then ease into the grip
    return this.#ease(GRIP.pos, GRIP.rot, duration);
  }

  /** Back into the hair (hand must be up near the head). */
  putBack(duration = 0.45) {
    this.home.attach(this.group);
    const q = new Quaternion().setFromEuler(this.group.rotation.clone().set(...HOME.rot));
    return this.#ease(new Vector3(...HOME.pos), q, duration);
  }

  #ease(pos, quat, duration) {
    const from = this.group.quaternion.clone();
    const s = { t: 0 };
    gsap.to(this.group.position, { x: pos.x, y: pos.y, z: pos.z, duration, ease: 'power2.out' });
    return gsap.to(s, {
      t: 1, duration, ease: 'power2.out',
      onUpdate: () => this.group.quaternion.slerpQuaternions(from, quat, s.t),
    });
  }
}

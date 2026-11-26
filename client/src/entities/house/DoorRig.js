import {
  Group, Mesh, BoxGeometry, SphereGeometry, TorusGeometry, CircleGeometry, MeshBasicMaterial,
} from 'three';
import gsap from 'gsap';
import { SWATCH } from '@/data/palette.js';
import { swatchUV } from '@/rendering/colorAtlas.js';
import { getToonMaterial } from '@/rendering/ToonMaterial.js';
import { shatterDoor } from './doorBreak.js';

const gold = new MeshBasicMaterial({ color: '#ffcf4a' });
const goldDark = new MeshBasicMaterial({ color: '#d9a92c' });
const hole = new MeshBasicMaterial({ color: '#3a2a1a' });
const silver = new MeshBasicMaterial({ color: '#c3c8d4' });
const silverDark = new MeshBasicMaterial({ color: '#8f95a3' });

export const LOCK_HEIGHT = 0.9;
const SHACKLE_Y = 0.09;

function createLock() {
  const lock = new Group();
  lock.add(new Mesh(new BoxGeometry(0.22, 0.18, 0.09), gold));
  const plate = new Mesh(new CircleGeometry(0.045, 14), goldDark);
  plate.position.set(0, -0.01, -0.047);
  plate.rotation.y = Math.PI;
  const keyhole = new Mesh(new CircleGeometry(0.018, 10), hole);
  keyhole.position.set(0, 0.0, -0.049);
  keyhole.rotation.y = Math.PI;
  const slot = new Mesh(new BoxGeometry(0.012, 0.035, 0.004), hole);
  slot.position.set(0, -0.022, -0.049);
  const shackle = new Mesh(new TorusGeometry(0.07, 0.022, 6, 12, Math.PI), gold);
  shackle.position.y = SHACKLE_Y;
  lock.add(plate, keyhole, slot, shackle);
  lock.userData.shackle = shackle;
  lock.userData.keyhole = keyhole;
  return lock;
}

/** Door hinged on the left edge of the doorway (local -Z side of the house). */
export class DoorRig {
  constructor() {
    this.pivot = new Group();
    this.pivot.position.set(-0.4, 0, -1.62);

    this.geometry = new BoxGeometry(0.8, 1.6, 0.12);
    this.mesh = new Mesh(this.geometry, getToonMaterial());
    this.mesh.position.set(0.4, 0.8, 0);
    this.pivot.add(this.mesh);

    this.knob = new Mesh(new SphereGeometry(0.05, 8, 6), gold);
    this.knob.position.set(0.68, 0.7, -0.09);
    this.pivot.add(this.knob);
    this.broken = false;

    this.lock = createLock();
    this.lock.position.set(0.6, LOCK_HEIGHT, -0.1);
    this.pivot.add(this.lock);
    this.shackle = this.lock.userData.shackle;
    this.keyhole = this.lock.userData.keyhole;
  }

  setColor(name) {
    this.colorName = name;
    swatchUV(this.geometry, SWATCH[name]);
  }

  /** Kicked hard: the door bursts into planks that fly into the house. */
  breakApart() {
    this.broken = true;
    this.pivot.rotation.y = 0;
    this.mesh.visible = false;
    this.knob.visible = false;
    this.lock.visible = false;
    return shatterDoor(this.pivot, SWATCH[this.colorName]);
  }

  /** Puts a whole door back (done while the screen is faded out). `open` = left standing open. */
  repair({ open = false } = {}) {
    if (!this.broken) return;
    this.broken = false;
    this.mesh.visible = true;
    this.knob.visible = true;
    this.pivot.rotation.y = open ? 1.6 : 0;
  }

  /** 'pickable' = gold lock she can pick, 'sealed' = silver lock (not its day yet), null = none. */
  setLock(kind) {
    this.lock.visible = kind !== null;
    const sealed = kind === 'sealed';
    this.lock.traverse((o) => {
      if (o.material === gold || o.material === silver) o.material = sealed ? silver : gold;
      if (o.material === goldDark || o.material === silverDark) o.material = sealed ? silverDark : goldDark;
    });
    this.lock.scale.setScalar(1);
    this.lock.position.y = LOCK_HEIGHT;
    this.lock.rotation.set(0, 0, 0);
    this.shackle.position.y = SHACKLE_Y;
    this.shackle.rotation.set(0, 0, 0);
  }

  /** Little rattle each time a pin is felt. */
  rattle(strength = 1) {
    return gsap.fromTo(this.lock.rotation, { z: 0.06 * strength }, {
      z: 0, duration: 0.25, ease: 'elastic.out(1.2, 0.3)',
    });
  }

  /** The shackle springs up and swings open: the pick worked. */
  popShackle() {
    return gsap
      .timeline()
      .to(this.shackle.position, { y: SHACKLE_Y + 0.07, duration: 0.18, ease: 'back.out(3)' })
      .to(this.shackle.rotation, { y: 1.4, duration: 0.35, ease: 'power2.out' });
  }

  /** Open lock slides off the door and drops. */
  dropLock() {
    const { lock } = this;
    return gsap
      .timeline()
      .to(lock.rotation, { z: 0.5, duration: 0.25, ease: 'power1.in' })
      .to(lock.position, { y: 0.1, duration: 0.5, ease: 'bounce.out' }, '<0.05')
      .to(lock.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.25 })
      .then(() => (lock.visible = false));
  }

  open() {
    return gsap.to(this.pivot.rotation, { y: 1.75, duration: 0.9, ease: 'back.out(1.3)' });
  }

  close() {
    return gsap.to(this.pivot.rotation, { y: 0, duration: 0.6, ease: 'power2.inOut' });
  }
}

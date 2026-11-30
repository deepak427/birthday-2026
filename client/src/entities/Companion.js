import { Vector3, Quaternion } from 'three';
import { Character } from './Character.js';
import { LOOKS } from '@/data/characters.js';
import { surfaceUp, projectOnTangent, orientationFromUp } from '@/math/sphere.js';
import { damp } from '@/math/damp.js';

const SCALE = 1.1; // a little taller than her
const _up = new Vector3();
const _q = new Quaternion();

/**
 * Him: a character standing on the planet. Keeps himself on the ground and upright;
 * flow/carry.js moves him around. Exposes position/quaternion/moving like the player,
 * so the camera can follow him during the carry.
 */
export class Companion {
  constructor(planet) {
    this.planet = planet;
    this.character = new Character(LOOKS.him);
    this.object = this.character.object;
    this.object.scale.setScalar(SCALE);
    this.facing = new Vector3(0, 0, -1);
    this.speed = 0; // walk/run animation speed (0 idle, ~1.6 run)
    this.moving = false;
  }

  get position() {
    return this.object.position;
  }

  get quaternion() {
    return this.object.quaternion;
  }

  /** Teleports to the ground at `point`, facing along the tangent `facing`. */
  placeAt(point, facing) {
    this.position.copy(point);
    if (facing) this.facing.copy(facing);
    this.#ground(1, true);
  }

  /** Turns to look at a world point. */
  face(point) {
    surfaceUp(this.position, _up);
    const dir = projectOnTangent(point.clone().sub(this.position), _up);
    if (dir.lengthSq() > 1e-6) this.facing.copy(dir.normalize());
  }

  /**
   * Runs along the ground toward `point` at `unitsPerSec`. Resolves on arrival, or after
   * `maxSeconds` (for a first stretch of a long run). Ignores obstacles (cutscene only).
   */
  runTo(point, unitsPerSec, maxSeconds = Infinity) {
    this.goal?.resolve();
    return new Promise((resolve) => {
      this.goal = { point: point.clone(), unitsPerSec, left: maxSeconds, resolve };
      this.moving = true;
    });
  }

  /** Runs through `points` in order (points[0] = where he is). Stops after `maxSeconds`. */
  async runAlong(points, unitsPerSec, maxSeconds = Infinity) {
    const end = performance.now() + maxSeconds * 1000;
    for (let i = 1; i < points.length; i++) {
      const left = (end - performance.now()) / 1000;
      if (left <= 0) return;
      await this.runTo(points[i], unitsPerSec, left);
    }
  }

  update(dt) {
    if (this.goal) this.#step(dt);
    this.#ground(dt);
    this.character.update(dt, this.speed);
  }

  #step(dt) {
    const g = this.goal;
    surfaceUp(this.position, _up);
    const to = projectOnTangent(g.point.clone().sub(this.position), _up);
    const dist = to.length();
    g.left -= dt;
    if (dist < 0.08 || g.left <= 0) {
      this.goal = null;
      this.moving = false;
      g.resolve();
      return;
    }
    to.normalize();
    this.facing.copy(to);
    this.position.addScaledVector(to, Math.min(dist, g.unitsPerSec * dt));
  }

  #ground(dt, snap = false) {
    surfaceUp(this.position, _up);
    this.position.setLength(this.planet.groundRadius(this.position));
    projectOnTangent(this.facing, _up).normalize();
    orientationFromUp(_up, this.facing, _q);
    if (snap) this.quaternion.copy(_q);
    else this.quaternion.slerp(_q, damp(12, dt));
  }
}

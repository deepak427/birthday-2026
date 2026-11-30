import { Vector3, Quaternion } from 'three';
import { config } from '@/core/config.js';
import { surfaceUp, projectOnTangent, orientationFromUp } from '@/math/sphere.js';
import { damp } from '@/math/damp.js';

const _up = new Vector3();
const _fwd = new Vector3();
const _right = new Vector3();
const _move = new Vector3();
const _try = new Vector3();
const _next = new Vector3();
const _target = new Quaternion();
const SLIDE_ANGLES = [0, 0.9, -0.9];

/** Camera-relative movement on the sphere with collision sliding and upright alignment. */
export class MovementSystem {
  constructor(player, planet, input, camera) {
    Object.assign(this, { player, planet, input, camera });
  }

  init() {
    this.player.facing.set(0, 0, -1).applyQuaternion(this.player.quaternion);
  }

  update(dt) {
    const { player, planet, input, camera } = this;
    if (player.carried) { // in his arms: flow/carry.js places her; only animate
      player.moving = false;
      player.character.update(dt, 0);
      return;
    }
    const { position, quaternion, facing } = player;
    surfaceUp(position, _up);

    camera.getWorldDirection(_fwd);
    projectOnTangent(_fwd, _up).normalize();
    _right.crossVectors(_fwd, _up);

    const { x, y } = input.axis;
    const amount = Math.min(1, Math.hypot(x, y));
    player.moving = amount > 0.05;
    let speed = player.autoSpeed ?? 0;

    if (player.moving) {
      _move.set(0, 0, 0).addScaledVector(_fwd, y).addScaledVector(_right, x).normalize();
      const run = input.actions.run ? config.player.runMultiplier : 1;
      speed = amount * run;
      this.#step(speed * config.player.speed * dt);
      facing.lerp(_move, damp(config.player.turnRate, dt));
    }

    // Re-ground, then align up + facing.
    surfaceUp(position, _up);
    position.setLength(planet.groundRadius(position) + player.lift);
    projectOnTangent(facing, _up).normalize();
    orientationFromUp(_up, facing, _target);
    quaternion.slerp(_target, damp(config.player.turnRate, dt));

    player.character.update(dt, speed);
  }

  /** Tries the intended direction, then slides left/right around obstacles. */
  #step(distance) {
    const { position } = this.player;
    for (const angle of SLIDE_ANGLES) {
      _try.copy(_move).applyAxisAngle(_up, angle);
      _next.copy(position).addScaledVector(_try, distance);
      if (this.planet.isWalkable(_next, config.player.radius)) {
        position.copy(_next);
        return;
      }
    }
  }
}

import { Vector3 } from 'three';
import { lighting } from '@/rendering/lighting.js';
import { surfaceUp } from '@/math/sphere.js';

const _up = new Vector3();
const _fwd = new Vector3();
const _right = new Vector3();

/** Keeps the sun above the player, slightly from the left, so the view is always sunlit. */
export class LightingSystem {
  constructor(camera, player) {
    this.camera = camera;
    this.player = player;
  }

  update() {
    surfaceUp(this.player.position, _up);
    this.camera.getWorldDirection(_fwd);
    _right.crossVectors(_fwd, _up).normalize();
    lighting.direction
      .copy(_up)
      .multiplyScalar(0.8)
      .addScaledVector(_right, -0.45)
      .addScaledVector(_fwd, -0.25)
      .normalize();
  }
}

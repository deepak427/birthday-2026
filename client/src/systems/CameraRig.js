import { Vector3, MathUtils } from 'three';
import { config } from '@/core/config.js';
import { surfaceUp, projectOnTangent, tangentFromYaw } from '@/math/sphere.js';
import { damp } from '@/math/damp.js';
import { terrainHeight } from '@/world/terrain.js';

const _up = new Vector3();
const _desired = new Vector3();
const _target = new Vector3();
const _dir = new Vector3();
const _behind = new Vector3();

const DRAG_SPEED = 0.006;
const FOLLOW_DELAY = 1.2; // seconds after the last drag before auto-follow resumes
const PULL_IN_STEPS = [1, 0.8, 0.62, 0.48, 0.36]; // fractions of the distance to try

/** Third-person camera: drag/wheel to orbit and zoom, auto-follows behind when walking. */
export class CameraRig {
  constructor(camera, player, input, planet) {
    this.camera = camera;
    this.player = player;
    this.input = input;
    this.planet = planet;
    this.follow = null; // cutscenes: follow someone else (e.g. him carrying her)
    this.back = new Vector3();
    this.height = config.camera.height;
    this.distance = config.camera.distance;
    this.fit = 1; // smoothed fraction of `distance` actually used (pulls in near trees)
    this.sinceDrag = FOLLOW_DELAY;
    this.forceFollow = false; // cutscenes: keep the camera behind the subject
    // Cutscene framing (tweened by flow/): orbit angle around her, follow speed, aim height.
    this.yawOffset = 0;
    this.followRate = 1.5;
    this.lookHeight = 1.2;
    this.shakeLeft = 0; // seconds of camera jolt remaining
    this.shakeTime = 0;
    this.shakeStrength = 0;
  }

  /** Who the camera is on: her, or `follow` during a cutscene. */
  get subject() {
    return this.follow ?? this.player;
  }

  /** Short camera jolt (e.g. the door being kicked in). */
  shake(strength = 0.3, seconds = 0.35) {
    this.shakeStrength = strength;
    this.shakeTime = seconds;
    this.shakeLeft = seconds;
  }

  init() {
    surfaceUp(this.subject.position, _up);
    tangentFromYaw(_up, 0, this.back).negate();
    this.fit = this.#clearFraction(_up);
    this.#compute(_up);
    this.camera.position.copy(_desired);
  }

  update(dt) {
    const { camera: cfg } = config;
    const s = this.subject;
    const p = s.position;
    surfaceUp(p, _up);

    const { dx, dy } = this.input.consumeLook();
    this.distance = MathUtils.clamp(this.distance + this.input.consumeZoom() * 0.6, 4, 14);

    projectOnTangent(this.back, _up);
    if (this.back.lengthSq() < 1e-6) tangentFromYaw(_up, 0, this.back);
    this.back.normalize();

    if (dx || dy) this.sinceDrag = 0;
    else this.sinceDrag += dt;
    this.back.applyAxisAngle(_up, -dx * DRAG_SPEED);
    this.height = MathUtils.clamp(this.height + dy * 0.02, cfg.minHeight, cfg.maxHeight);

    const follow = this.forceFollow || (s.moving && this.sinceDrag > FOLLOW_DELAY);
    if (follow) {
      _behind.set(0, 0, 1).applyQuaternion(s.quaternion);
      projectOnTangent(_behind, _up).normalize();
      if (this.yawOffset) _behind.applyAxisAngle(_up, this.yawOffset);
      this.back.lerp(_behind, damp(this.followRate, dt));
      projectOnTangent(this.back, _up).normalize();
    }

    // Pull in quickly when a tree/wall gets behind the camera, ease back out slowly.
    const clear = this.#clearFraction(_up);
    this.fit += (clear - this.fit) * damp(clear < this.fit ? 14 : 4, dt);
    this.#compute(_up);
    this.camera.position.lerp(_desired, damp(cfg.lag, dt));
    if (this.shakeLeft > 0) {
      this.shakeLeft = Math.max(0, this.shakeLeft - dt);
      const k = this.shakeStrength * (this.shakeLeft / this.shakeTime);
      this.camera.position.x += (Math.random() - 0.5) * k;
      this.camera.position.y += (Math.random() - 0.5) * k;
      this.camera.position.z += (Math.random() - 0.5) * k;
    }
    this.camera.up.copy(_up);
    this.camera.lookAt(_target.copy(p).addScaledVector(_up, this.lookHeight));
  }

  /** Jumps the camera straight to its spot (after a teleport, while the screen is faded). */
  snap() {
    surfaceUp(this.subject.position, _up);
    _behind.set(0, 0, 1).applyQuaternion(this.subject.quaternion);
    this.back.copy(projectOnTangent(_behind, _up).normalize());
    this.#compute(_up);
    this.camera.position.copy(_desired);
  }

  /** Largest fraction of the camera distance whose position isn't inside a tree or house. */
  #clearFraction(up) {
    for (const f of PULL_IN_STEPS) {
      this.#position(up, f);
      if (!this.planet.isViewBlocked(_desired)) return f;
    }
    return PULL_IN_STEPS[PULL_IN_STEPS.length - 1];
  }

  #position(up, fraction) {
    _desired
      .copy(this.subject.position)
      .addScaledVector(this.back, this.distance * fraction)
      .addScaledVector(up, this.height);
  }

  /** Desired camera position (kept above the terrain). */
  #compute(up) {
    this.#position(up, this.fit);
    _dir.copy(_desired).normalize();
    const minRadius = config.planetRadius + terrainHeight(_dir) + 1.2;
    if (_desired.length() < minRadius) _desired.setLength(minRadius);
  }
}

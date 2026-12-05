import { Scene, PerspectiveCamera, Color } from 'three';
import { Character } from '@/entities/Character.js';
import { LOOKS } from '@/data/characters.js';
import { lighting, setNight } from '@/rendering/lighting.js';
import { SparkleBurst } from '@/fx/SparkleBurst.js';
import { shot } from './shots.js';

const HIM_SCALE = 1.1;

/**
 * The dream world of the day 10 story: its own scene and camera with the two of them.
 * One set at a time (story/scenes/*); each set moves everything as a function of its time.
 */
export class StoryView {
  constructor() {
    this.scene = new Scene();
    this.scene.background = new Color('#000000');
    this.camera = new PerspectiveCamera(42, 1, 0.1, 400);
    this.her = new Character(LOOKS.her);
    this.him = new Character(LOOKS.him);
    this.him.object.scale.setScalar(HIM_SCALE);
    this.speed = new Map(); // character -> walk animation speed this frame
    this.sparkles = new SparkleBurst(this.scene, { radial: false });
    this.scene.add(this.her.object, this.him.object);
    this.set = null;
    this.extras = []; // characters a set added (the kids)
    this.whip = 0; // extra camera pan (radians) during a whip transition
    this.zoom = 1; // lens punch-in during a zoom transition
  }

  /** Switches to a set (`build(view)` -> { group, update(t, dt) }), disposing the last one. */
  show(build) {
    this.clear();
    for (const ch of [this.her, this.him]) this.#reset(ch);
    this.set = build(this);
    this.scene.add(this.set.group);
  }

  clear() {
    if (!this.set) return;
    this.scene.remove(this.set.group);
    this.set.group.traverse((o) => {
      o.geometry?.dispose();
      if (o.material && !o.material.isShaderMaterial) o.material.map?.dispose?.();
    });
    for (const ch of this.extras) this.scene.remove(ch.object);
    this.extras = [];
    this.set = null;
  }

  /** Adds another character for the current set only. */
  addExtra(look, scale) {
    const ch = new Character(look);
    ch.object.scale.setScalar(scale);
    this.extras.push(ch);
    this.scene.add(ch.object);
    return ch;
  }

  /** Sky color + light (direction [x,y,z], warm/cool tints, night 0..1). */
  mood({ sky, dir, warm, cool, night = 0 }) {
    this.scene.background.set(sky);
    setNight(night);
    if (dir) lighting.direction.set(...dir).normalize();
    if (warm) lighting.warm.set(warm);
    if (cool) lighting.cool.set(cool);
  }

  /** Runs the set at its own time `t` (seconds), and points the camera. */
  frame(t, dt) {
    for (const ch of this.#all()) this.speed.set(ch, 0);
    const cam = this.set?.update(t, dt);
    if (cam) {
      const { pos, at } = Array.isArray(cam) ? shot(cam, t) : cam;
      this.camera.position.copy(pos);
      this.camera.lookAt(at);
      if (this.whip) this.camera.rotateY(this.whip);
    }
    for (const ch of this.#all()) ch.update(dt, this.speed.get(ch) ?? 0);
    this.sparkles.update(dt);
  }

  render(renderer) {
    const aspect = window.innerWidth / window.innerHeight;
    // Wide phone screens (landscape) get a little less height, so a slightly smaller lens.
    const fov = (aspect > 1.9 ? 38 : 42) / this.zoom;
    if (aspect !== this.camera.aspect || fov !== this.camera.fov) {
      Object.assign(this.camera, { aspect, fov });
      this.camera.updateProjectionMatrix();
    }
    renderer.render(this.scene, this.camera);
  }

  #all() {
    return [this.her, this.him, ...this.extras];
  }

  #reset(ch) {
    ch.setLook(ch === this.her ? LOOKS.her : LOOKS.him);
    ch.object.position.set(0, 0, 0);
    ch.object.rotation.set(0, 0, 0);
    ch.object.visible = true;
    ch.shadow.visible = true;
    ch.rig.handR.children.filter((o) => o.userData.storyProp).forEach((o) => o.removeFromParent());
    Object.assign(ch, {
      sit: 0, kneel: 0, holdLeft: false, wave: false, dancing: false, headRoll: 0, headPitch: 0, tilt: 0, jiggle: 0,
    });
    ch.rig.head.rotation.y = 0;
    ch.setPose(null);
  }
}

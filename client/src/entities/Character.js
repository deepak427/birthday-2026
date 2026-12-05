import { Group, Mesh, CircleGeometry, MeshBasicMaterial } from 'three';
import gsap from 'gsap';
import { damp } from '@/math/damp.js';
import { buildRig } from './characterRig.js';
import { LipGlow } from './LipGlow.js';
import { createRose, HAIR_ROSE } from './Rose.js';
import { applyDance } from './dance.js';

const shadowGeo = new CircleGeometry(0.4, 16).rotateX(-Math.PI / 2);
const shadowMat = new MeshBasicMaterial({
  color: 0x2a2038, transparent: true, opacity: 0.2, depthWrite: false,
});

/** Right-arm poses (Euler x/z of the shoulder). */
const POSES = {
  hair: { x: -0.5, z: 2.75 }, // hand up at the hair
  pocket: { x: -0.25, z: 0.3 }, // hand at the hip
  hold: { x: 1.3, z: -0.35 }, // item in front of the chest
  lips: { x: 1.96, z: -0.6 }, // item at the lips
  clip: { x: -0.32, z: 3.19 }, // fingers at the hair clip on the side of her head
  look: { x: 1.55, z: -0.15 }, // clip held up in front of her face
  pick: { x: 1.85, z: -0.49 }, // clip in the keyhole (tuned for leaning in, tilt -0.3)
  // two-arm poses (the left arm mirrors the right):
  namaste: { x: 1.05, z: -0.62, both: true }, // hands joined in front of the chest
  carry: { x: 1.25, z: -0.22, both: true }, // both arms forward, carrying someone
  srk: { x: 0.35, z: 1.55, both: true }, // arms flung wide open, Shah Rukh Khan style
  surprise: { x: 2.4, z: -0.3, both: true }, // both hands on her cheeks: "oh!"
  offer: { x: 1.7, z: -0.12 }, // holding something out and up (the rose, kneeling)
  reach: { x: 2.15, z: -0.2 }, // reaching up to her hair (the clip)
  present: { x: 1.15, z: 1.0 }, // hand swept out to the side, palm up: "after you"
  stop: { x: 1.6, z: 0.12 }, // arm out straight in front, palm up: "stop the music"
  holdHand: { x: 0.15, z: 0.5 }, // hand out to the side, holding hers (see holdLeft)
  scoop: { x: 0.95, z: -0.3 }, // fork down in the bowl on his lap
  feed: { x: 1.5, z: -0.45 }, // fork up and across, at her mouth
};

/** Animated stylized character. `update(dt, speed)` where speed is 0 (idle) to ~1.6 (run). */
export class Character {
  constructor(look) {
    this.look = look;
    this.object = new Group();
    this.rig = buildRig(look);
    this.lipGlow = new LipGlow(this.rig.lips);
    this.lipGlowSource = null; // () => 0..1, e.g. lip balm timer
    const shadow = new Mesh(shadowGeo, shadowMat);
    shadow.position.y = 0.05;
    this.shadow = shadow;
    this.object.add(this.rig.root, shadow);

    this.wave = false;
    this.pose = null; // key of POSES | null
    this.poseValues = { ...POSES.hair };
    this.poseTarget = POSES.hair;
    this.poseRate = 9; // how fast the arm moves (lower = slower, more careful)
    this.swipe = false; // small side-to-side hand motion (applying lip balm)
    this.jiggle = 0; // 0..1 fiddly wrist motion (picking a lock)
    this.headPitch = 0; // + = looking down
    this.kick = 0; // extra right-leg swing in radians (- = wind up behind, + = kick forward)
    this.kneel = 0; // 0..1: down on one knee (left foot forward, right knee on the ground)
    this.hairRose = null;
    this.tilt = 0; // body pitch in radians (+ = leaning back, - = leaning in)
    this.sit = 0; // 0..1: sitting (thighs level, shins down; the seat is ~0.27 high)
    this.holdLeft = false; // left hand out to the side, holding someone's hand
    this.holdBlend = 0;
    this.headRoll = 0; // sideways head tilt (resting on a shoulder)
    this.dancing = false; // party dance on the beat (dance.js)
    this.danceBlend = 0;
    this.t = 0;
    this.phase = 0;
    this.swing = 0;
    this.waveBlend = 0;
    this.poseBlend = 0;
    this.swipeBlend = 0;
  }

  /** Moves the right arm into a named pose, or back to idle with null. Pose-to-pose glides. */
  setPose(name) {
    this.pose = name;
    if (!name) return;
    if (this.poseBlend < 0.05) this.poseValues = { ...POSES[name] }; // coming from idle
    this.poseTarget = POSES[name];
  }

  /** Puts `object` into the right hand. */
  hold(object) {
    this.rig.handR.add(object);
  }

  /**
   * Changes the outfit (e.g. birthday party wear) in place: same object, same animation
   * state; things in her hand and the rose in her hair move over to the new body.
   */
  setLook(look) {
    if (!look || look === this.look) return;
    const held = [...this.rig.handR.children];
    this.object.remove(this.rig.root);
    held.forEach((o) => o.removeFromParent());
    this.rig.root.traverse((o) => o.geometry?.dispose());
    this.look = look;
    this.rig = buildRig(look);
    this.object.add(this.rig.root);
    held.forEach((o) => this.rig.handR.add(o));
    this.lipGlow = new LipGlow(this.rig.lips);
    if (this.hairRose) this.rig.head.add(this.hairRose);
  }

  /** The rose in her hair (day 10, after he gives it). `animate` = pops in. */
  setHairRose(on, { animate = false } = {}) {
    if (!on) {
      this.hairRose?.removeFromParent();
      this.hairRose = null;
      return;
    }
    if (this.hairRose) return;
    const rose = createRose({ stem: false });
    rose.position.set(...HAIR_ROSE.pos);
    rose.rotation.set(...HAIR_ROSE.rot);
    rose.scale.setScalar(animate ? 0.01 : HAIR_ROSE.scale);
    this.rig.head.add(rose);
    this.hairRose = rose;
    if (animate) gsap.to(rose.scale, { x: HAIR_ROSE.scale, y: HAIR_ROSE.scale, z: HAIR_ROSE.scale, duration: 0.45, ease: 'back.out(3)' });
  }

  update(dt, speed = 0) {
    const { root, body, head, legL, legR, armL, armR } = this.rig;
    this.t += dt;
    this.lipGlow.update(dt, this.lipGlowSource?.() ?? 0);
    this.swing += (speed - this.swing) * damp(10, dt);
    this.phase += dt * 10 * this.swing;
    this.waveBlend += ((this.wave ? 1 : 0) - this.waveBlend) * damp(8, dt);
    this.poseBlend += ((this.pose ? 1 : 0) - this.poseBlend) * damp(this.poseRate, dt);
    this.swipeBlend += ((this.swipe ? 1 : 0) - this.swipeBlend) * damp(10, dt);
    const k = damp(this.poseRate, dt);
    this.poseValues.x += (this.poseTarget.x - this.poseValues.x) * k;
    this.poseValues.z += (this.poseTarget.z - this.poseValues.z) * k;

    const amp = Math.min(this.swing, 1.2);
    const s = Math.sin(this.phase);
    // Proposal kneel: front (left) thigh level, shin straight down, foot planted; back (right)
    // knee on the ground with the shin flat behind. Walking: the knee bends as the leg trails.
    const kn = this.kneel;
    const { kneeL, kneeR } = this.rig;
    const st = this.sit;
    legL.rotation.x = s * 0.8 * amp + 1.5 * kn + 1.5 * st;
    legR.rotation.x = -s * 0.8 * amp + this.kick - 0.15 * kn + 1.5 * st;
    kneeL.rotation.x = -Math.max(0, -s) * 0.9 * amp - 1.5 * kn - 1.5 * st;
    kneeR.rotation.x = -Math.max(0, s) * 0.9 * amp - 1.42 * kn - 1.5 * st;
    // left arm: walk swing, or the mirror of a two-arm pose
    const both = this.poseTarget?.both ? this.poseBlend : 0;
    const lx = -s * 0.7 * amp;
    this.holdBlend += ((this.holdLeft ? 1 : 0) - this.holdBlend) * damp(8, dt);
    const lx0 = lx + (0.15 - lx) * this.holdBlend;
    const lz0 = -0.08 - 0.42 * this.holdBlend;
    armL.rotation.x = lx0 + (this.poseValues.x - lx0) * both;
    armL.rotation.z = lz0 + (-this.poseValues.z - lz0) * both;

    const armX = s * 0.7 * amp * (1 - this.waveBlend);
    const armZ = 0.08 + this.waveBlend * (2.3 + Math.sin(this.t * 9) * 0.3);
    const pose = this.poseValues;
    const jx = (Math.sin(this.t * 23) * 0.035 + Math.sin(this.t * 37) * 0.02) * this.jiggle;
    const jz = Math.sin(this.t * 17) * 0.045 * this.jiggle;
    armR.rotation.x = armX + (pose.x - armX) * this.poseBlend + jx;
    armR.rotation.z = armZ + (pose.z - armZ) * this.poseBlend + jz
      + Math.sin(this.t * 11) * 0.09 * this.swipeBlend;

    root.position.y = Math.abs(s) * 0.05 * amp - 0.25 * kn - 0.25 * st; // knee / seat
    root.position.x = 0;
    root.rotation.set(this.tilt, 0, 0); // (the dance sways it)
    body.scale.y = 1 + Math.sin(this.t * 2) * 0.015;
    head.rotation.x = this.headPitch;
    head.rotation.z = Math.sin(this.t * 1.3) * 0.03 * (1 - this.swipeBlend)
      + Math.sin(this.t * 2.1) * 0.06 * this.jiggle // little "concentrating" head tilt
      + this.headRoll;
    this.danceBlend += ((this.dancing ? 1 : 0) - this.danceBlend) * damp(6, dt);
    if (this.danceBlend > 0.001) applyDance(this.rig, this.t, this.danceBlend);
  }
}

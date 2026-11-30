import { Group, Mesh, CircleGeometry, MeshBasicMaterial } from 'three';
import { damp } from '@/math/damp.js';
import { buildRig } from './characterRig.js';
import { LipGlow } from './LipGlow.js';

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
    this.tilt = 0; // body pitch in radians (+ = leaning back, - = leaning in)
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
    legL.rotation.x = s * 0.8 * amp;
    legR.rotation.x = -s * 0.8 * amp + this.kick;
    // left arm: walk swing, or the mirror of a two-arm pose
    const both = this.poseTarget?.both ? this.poseBlend : 0;
    const lx = -s * 0.7 * amp;
    armL.rotation.x = lx + (this.poseValues.x - lx) * both;
    armL.rotation.z = -0.08 + (-this.poseValues.z + 0.08) * both;

    const armX = s * 0.7 * amp * (1 - this.waveBlend);
    const armZ = 0.08 + this.waveBlend * (2.3 + Math.sin(this.t * 9) * 0.3);
    const pose = this.poseValues;
    const jx = (Math.sin(this.t * 23) * 0.035 + Math.sin(this.t * 37) * 0.02) * this.jiggle;
    const jz = Math.sin(this.t * 17) * 0.045 * this.jiggle;
    armR.rotation.x = armX + (pose.x - armX) * this.poseBlend + jx;
    armR.rotation.z = armZ + (pose.z - armZ) * this.poseBlend + jz
      + Math.sin(this.t * 11) * 0.09 * this.swipeBlend;

    root.position.y = Math.abs(s) * 0.05 * amp;
    root.rotation.x = this.tilt;
    body.scale.y = 1 + Math.sin(this.t * 2) * 0.015;
    head.rotation.x = this.headPitch;
    head.rotation.z = Math.sin(this.t * 1.3) * 0.03 * (1 - this.swipeBlend)
      + Math.sin(this.t * 2.1) * 0.06 * this.jiggle; // little "concentrating" head tilt
  }
}

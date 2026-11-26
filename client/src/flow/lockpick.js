import { Vector3, Quaternion } from 'three';
import gsap from 'gsap';
import { config } from '@/core/config.js';
import { surfaceUp, projectOnTangent, orientationFromUp } from '@/math/sphere.js';
import { wait } from '@/utils/async.js';
import { walkTo } from './walk.js';

const STAND_OFF = 0.72; // distance in front of the lock (tuned: clip tip reaches the keyhole)
const SIDE_OFF = 0.08; // shift so her right hand lines up with the keyhole
const LEAN = -0.3; // leaning in toward the lock (matches the 'pick' arm pose)

const _up = new Vector3();
const _q = new Quaternion();

/** Ground point in front of the lock where she stands to pick it. */
function pickSpot(player, house) {
  const lock = house.door.lock.getWorldPosition(new Vector3());
  const door = house.doorPoint();
  surfaceUp(door, _up);
  const ground = projectOnTangent(lock.clone().sub(door), _up).add(door);
  const front = house.frontDir();
  orientationFromUp(_up, front.clone().negate(), _q);
  const right = new Vector3(1, 0, 0).applyQuaternion(_q);
  return ground.addScaledVector(front, STAND_OFF).addScaledVector(right, -SIDE_OFF);
}

/** Camera swings to her side, closer and lower, so the hands and lock are in view. */
function frameCloseUp(camRig, on) {
  gsap.to(camRig, on
    ? { yawOffset: 1.05, distance: 3.4, height: 1.9, lookHeight: 0.95, followRate: 2.5, duration: 1.4, ease: 'power2.inOut' }
    : { yawOffset: 0, distance: 5.5, height: config.camera.height, lookHeight: 1.2, followRate: 1.5, duration: 1.0, ease: 'power2.inOut' });
}

/**
 * She slowly takes the blue clip out of her hair, has a look at it, leans in and
 * picks the lock: scratching, a few pins clicking, then the shackle springs open.
 * The clip goes back into her hair afterwards.
 */
export async function pickLock({ player, house, sparkles, audio, camRig }) {
  const ch = player.character;
  const clip = ch.rig.hairClip;
  const { door } = house;

  frameCloseUp(camRig, true);
  await walkTo(player, pickSpot(player, house), 0.7);
  player.facing.copy(house.frontDir()).negate();
  await wait(0.45);

  // 1. slowly reach up and unclip it
  ch.poseRate = 3.2;
  ch.setPose('clip');
  ch.headPitch = -0.08;
  await wait(1.15);
  audio.sfx('unclip');
  await clip.take(ch.rig.handR, 0.5);

  // 2. bring it down in front of her face and look at it
  ch.poseRate = 3;
  ch.setPose('look');
  await gsap.to(ch, { headPitch: 0.18, duration: 0.6 });
  await wait(0.55);

  // 3. lean in, clip into the keyhole
  ch.setPose('pick');
  await gsap.to(ch, { tilt: LEAN, headPitch: 0.3, duration: 0.8, ease: 'power2.inOut' });
  await wait(0.35);
  const keyhole = door.keyhole.getWorldPosition(new Vector3());

  // 4. the hacking: scratch, scratch... pin... scratch... pin... pin... CLICK
  gsap.to(ch, { jiggle: 1, duration: 0.3 });
  const beats = [0.35, 0.3, 'pin', 0.45, 0.25, 0.3, 'pin', 0.5, 0.25, 'pin', 0.4];
  for (const beat of beats) {
    if (beat === 'pin') {
      audio.sfx('pin');
      door.rattle(1);
      sparkles.burst(keyhole, 6, '#fff6c2', 0.8);
      await gsap.to(ch, { jiggle: 0.2, duration: 0.15 }).then(() => gsap.to(ch, { jiggle: 1, duration: 0.2 }));
    } else {
      audio.sfx('scratch');
      if (Math.random() < 0.5) door.rattle(0.35);
      await wait(beat);
    }
  }

  // 5. one careful twist... and it opens
  await gsap.to(ch, { jiggle: 0, duration: 0.2 });
  await wait(0.35);
  audio.sfx('lockOpen');
  sparkles.burst(keyhole, 40, '#ffd86b', 2.8);
  await door.popShackle();
  await wait(0.25);

  // 6. straighten up, clip back in the hair (a tiny proud moment), lock drops
  ch.setPose('clip');
  const straighten = gsap.to(ch, { tilt: 0, headPitch: 0, duration: 0.7, ease: 'power2.out' });
  audio.sfx('unlock');
  const drop = door.dropLock();
  await wait(1.0);
  await clip.putBack(0.4);
  audio.sfx('unclip');
  await Promise.all([straighten, drop]);
  ch.poseRate = 9;
  ch.setPose(null);
  frameCloseUp(camRig, false);
  await wait(0.4);
}

import { Vector3 } from 'three';
import gsap from 'gsap';
import { surfaceUp, orientationFromUp } from '@/math/sphere.js';
import { wait } from '@/utils/async.js';
import { walkTo } from './walk.js';

export { pickLock as unlockDoor } from './lockpick.js';

const _up = new Vector3();

/** Teleports upright to `point`, looking along `facing` (no rotation sweep). */
function placeAt(player, point, facing) {
  player.position.copy(point);
  player.facing.copy(facing);
  orientationFromUp(surfaceUp(point, _up), facing, player.quaternion);
}

const stand = (house, dist) => house.doorPoint().addScaledVector(house.frontDir(), dist);

export async function approachDoor(player, house) {
  await walkTo(player, stand(house, 1.35), 0.6);
  player.facing.copy(house.frontDir()).negate();
  await wait(0.35);
}

export async function openDoor(house, audio) {
  audio.sfx('door');
  await house.door.open();
}

/**
 * Already acquired: no lock, no question. She plants her feet, winds up big and kicks HARD:
 * the door shatters into planks that fly into the house, the camera jolts, dust and wood
 * chips burst out, and she marches straight in through the broken doorway.
 */
export async function kickDoor({ player, house, sparkles, audio, camRig }) {
  const ch = player.character;
  await walkTo(player, stand(house, 0.75), 0.35);
  player.facing.copy(house.frontDir()).negate();
  await wait(0.15);

  // big wind-up: leg far back, lean back, a short hold (the "here I go" moment)
  await gsap.to(ch, { kick: -1.05, tilt: 0.2, duration: 0.4, ease: 'power2.out' });
  await wait(0.18);
  // snap kick, leaning into it
  await gsap.to(ch, { kick: 1.75, tilt: -0.12, duration: 0.08, ease: 'power4.in' });

  // impact
  audio.sfx('crash');
  const up = surfaceUp(house.doorPoint(), _up);
  const impact = stand(house, 0.1).addScaledVector(up, 0.8);
  sparkles.burst(impact, 40, '#fff3d6', 4.5); // dust
  sparkles.burst(impact, 26, '#c29670', 5.5); // wood chips
  camRig?.shake(0.35, 0.4);
  const shatter = house.door.breakApart();

  // she lands from the kick; the planks keep flying while she marches in (no pause)
  await gsap.to(ch, { kick: 0, tilt: 0, duration: 0.22, ease: 'power2.out' });
  return shatter;
}

/** Into the doorway: a normal pace, or straight in at a brisk march after a kick. */
export const walkInside = (player, house, { brisk = false } = {}) =>
  walkTo(player, stand(house, -1.0), brisk ? 0.55 : 1.0);

/** Leaving normally: steps out of the doorway and a few paces away. */
export async function walkOut(player, house) {
  placeAt(player, stand(house, 0.1), house.frontDir());
  await walkTo(player, stand(house, 2.8), 1.1);
}

/** Thrown out gently: soft arc, lands on her bottom, then gets back up. */
export async function ejected({ player, house, sparkles, audio }) {
  const ch = player.character;
  const start = stand(house, 0.4);
  const land = stand(house, 3.9);
  placeAt(player, start, house.frontDir().negate());
  ch.tilt = 0.5;
  audio.sfx('whoosh');

  const s = { t: 0 };
  await gsap.to(s, {
    t: 1, duration: 1.0, ease: 'power1.out',
    onUpdate: () => {
      player.position.lerpVectors(start, land, s.t);
      player.lift = Math.sin(s.t * Math.PI) * 1.5;
    },
  });
  player.lift = 0;
  audio.sfx('thud');
  sparkles.burst(land, 14, '#fff3d6', 2);
  await gsap.to(ch, { tilt: 1.2, duration: 0.18, ease: 'power2.out' });
  await gsap.to(ch, { tilt: 0.95, duration: 0.2, yoyo: true, repeat: 1 });
  await wait(0.6);
  await gsap.to(ch, { tilt: 0, duration: 0.55, ease: 'back.out(2)' });
}

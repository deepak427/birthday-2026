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
 * Already acquired: no lock, no question. She steps up, winds up and kicks the door open
 * (bang, dust puff, a tiny bounce), then walks in.
 */
export async function kickDoor({ player, house, sparkles, audio }) {
  const ch = player.character;
  await walkTo(player, stand(house, 0.8), 0.4);
  player.facing.copy(house.frontDir()).negate();
  await wait(0.2);
  // wind up: leg back, lean back a little, arms out for balance
  await gsap.to(ch, { kick: -0.7, tilt: 0.12, duration: 0.35, ease: 'power2.out' });
  await wait(0.1);
  // kick!
  await gsap.to(ch, { kick: 1.45, tilt: 0.22, duration: 0.11, ease: 'power3.in' });
  audio.sfx('thud');
  audio.sfx('door');
  const impact = stand(house, 0.15).addScaledVector(surfaceUp(house.doorPoint(), _up), 0.5);
  sparkles.burst(impact, 22, '#fff3d6', 2.4);
  const swing = house.door.kickOpen();
  await wait(0.12);
  await gsap.to(ch, { kick: 0, tilt: 0, duration: 0.35, ease: 'power2.out' });
  await swing;
  await wait(0.15);
}

export const walkInside = (player, house) => walkTo(player, stand(house, -1.0), 1.0);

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

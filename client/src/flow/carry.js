import { Vector3, Quaternion } from 'three';
import gsap from 'gsap';
import { config } from '@/core/config.js';
import { surfaceUp, projectOnTangent, orientationFromUp } from '@/math/sphere.js';
import { pathLength } from '@/world/pathfind.js';
import { wait } from '@/utils/async.js';
import { carriedLocal, applyCarry, twoShot, standAt, routeTo, above } from './carryHelpers.js';
import { namasteIntro, roseIntro } from './intros.js';
import { day10Finale } from './day10Finale.js';

const RUN_SPEED = 6.5; // units per second, carrying her (short routes)
const MAX_RUN_SECONDS = 8; // longer routes are run faster so the run never takes longer
const _up = new Vector3();

/**
 * "Take me to today's house". Intro: a namaste + his Shah Rukh arms (days 6-9), or on the
 * birthday the rose (`rose: true`). Then he scoops her up, runs along the real paths to
 * today's house (around trees, houses and water) and sets her down right at the door.
 */
export async function carryToHouse({
  him, player, house, planet, camRig, camera, audio, sparkles, onFrame, rose = false, finale = false,
}) {
  const her = player.character;
  const hisCh = him.character;
  const tasks = new Set();
  onFrame(() => tasks.forEach((t) => t()));
  const door = house.doorPoint();
  const front = house.frontDir();
  const target = door.clone().addScaledVector(front, 2.3);
  const route = routeTo(planet, him, target); // worked out up front (~0.1 s), before anything moves

  // camera: side-on two-shot of both of them
  const shot = twoShot(player, him, camera, planet);
  tasks.add(shot.update);
  camRig.follow = shot;
  camRig.forceFollow = true;
  gsap.to(camRig, { distance: 4.6, height: 1.7, lookHeight: 1.0, followRate: 4, duration: 0.9, ease: 'power2.inOut' });

  // 1-2. the intro
  player.facing.copy(projectOnTangent(him.position.clone().sub(player.position), surfaceUp(player.position, _up)).normalize());
  him.face(player.position);
  await wait(0.5); // let the camera swing round first
  await (rose ? roseIntro : namasteIntro)({ him, player, audio, sparkles });

  // 3. steps up and scoops her up
  hisCh.poseRate = 5;
  hisCh.setPose('carry');
  const toHer = player.position.clone().sub(him.position);
  await him.runTo(him.position.clone().addScaledVector(toHer, Math.max(0, 1 - 0.7 / toHer.length())), 2, 0.6);
  him.face(player.position);
  await wait(0.15);
  her.setPose('namaste');
  const local = carriedLocal(him.object.scale.x);
  const standPos = player.object.position.clone();
  const standQuat = player.object.quaternion.clone();
  player.carried = true;
  const lift = { t: 0 };
  const carryTask = () => applyCarry(player, him, local, standPos, standQuat, lift.t);
  tasks.add(carryTask);
  audio.sfx('whoosh');
  await gsap.to(lift, { t: 1, duration: 0.6, ease: 'back.out(1.6)' });
  await wait(0.25);

  // 4. run along the route; the camera follows him, slightly from the side so she shows
  tasks.delete(shot.update);
  camRig.follow = him;
  gsap.to(camRig, { distance: 5.6, height: 2.8, lookHeight: 1.3, yawOffset: 0.45, followRate: 2.6, duration: 1 });
  // One continuous run, no cuts: long routes are just run faster (a cartoon dash).
  const speed = Math.max(RUN_SPEED, pathLength(route) / MAX_RUN_SECONDS);
  him.speed = Math.min(2.2, 1.6 * (speed / RUN_SPEED)); // legs go faster too
  await him.runAlong(route, speed);

  // 5. gently sets her down at the door, facing it. The camera stays behind him, i.e. in
  //    front of the house (never round the side, where the walls would hide them).
  him.speed = 0;
  him.face(door);
  gsap.to(camRig, { yawOffset: 0.35, distance: 5.4, height: 2.2, lookHeight: 1.1, duration: 0.8 });
  // day 10: a little to the side, so he can get to the lock in front of her
  const side = new Vector3().crossVectors(front, surfaceUp(door, _up)).normalize();
  const dropAt = finale
    ? door.clone().addScaledVector(front, 1.9).addScaledVector(side, 0.9)
    : door.clone().addScaledVector(front, 1.45);
  const downQuat = new Quaternion();
  const downFacing = front.clone().negate().lerp(side, finale ? 0.6 : 0).normalize();
  orientationFromUp(surfaceUp(dropAt, _up), downFacing, downQuat);
  tasks.delete(carryTask);
  const set = { t: 1 };
  tasks.add(() => applyCarry(player, him, local, dropAt, downQuat, set.t));
  await gsap.to(set, { t: 0, duration: 0.7, ease: 'power2.inOut' });
  tasks.clear();
  onFrame(null);
  standAt(player, dropAt, downFacing);
  her.setPose(null);
  camRig.follow = null; // stay on her (in front of the door)

  // 6. day 10: he stays, picks the lock for her and bows her in (flow/day10Finale.js)
  if (finale) {
    hisCh.setPose(null);
    await day10Finale({ him, player, house, planet, camRig, audio, sparkles, pick: house.state !== 'conquered' });
    resetCamera(camRig);
    return;
  }

  // 6. other days: a little wave, then he runs off home (poof)
  hisCh.setPose(null);
  him.face(player.position);
  hisCh.wave = true;
  await wait(1.1);
  hisCh.wave = false;
  him.speed = 1.6;
  const away = door.clone().addScaledVector(front, 6).addScaledVector(new Vector3().crossVectors(front, surfaceUp(door, _up)), 3);
  await him.runTo(away, RUN_SPEED, 0.9);
  sparkles.burst(above(him, 0.8), 30, '#ffd86b', 2.5);
  him.speed = 0;
  hisCh.poseRate = 9;
  resetCamera(camRig);
}

function resetCamera(camRig) {
  camRig.follow = null;
  gsap.to(camRig, {
    distance: config.camera.distance, height: config.camera.height, lookHeight: 1.2,
    yawOffset: 0, followRate: 1.5, duration: 1,
  });
}

import { Vector3, Quaternion, Matrix4 } from 'three';
import gsap from 'gsap';
import { config } from '@/core/config.js';
import { surfaceUp, projectOnTangent, orientationFromUp } from '@/math/sphere.js';
import { findPath, pathLength } from '@/world/pathfind.js';
import { wait } from '@/utils/async.js';

const RUN_SPEED = 6.5; // units per second, carrying her (short routes)
const MAX_RUN_SECONDS = 8; // longer routes are run faster so the run never takes longer
const _up = new Vector3();
const _m = new Matrix4();
const _pos = new Vector3();
const _quat = new Quaternion();
const _scale = new Vector3();

/**
 * Where she lies in his arms, in his local space (bridal carry): lying across his forearms,
 * head to his left, facing up toward him. Her scale undoes his so she keeps her size.
 */
function carriedLocal(hisScale) {
  const basis = new Matrix4().makeBasis(
    new Vector3(0, 0, 1), // her right  -> his back
    new Vector3(-0.96, 0.28, 0).normalize(), // her up (head) -> his left, a little raised
    new Vector3(0.28, 0.96, 0).normalize().negate(), // her back -> down onto his arms
  );
  const q = new Quaternion().setFromRotationMatrix(basis);
  const s = 1 / hisScale;
  return new Matrix4().compose(new Vector3(0.62, 0.98, -0.34), q, new Vector3(s, s, s));
}

/** Her world transform while carried (`blend` 0 = standing where she was, 1 = in his arms). */
function applyCarry(player, him, local, standPos, standQuat, blend) {
  him.object.updateMatrixWorld();
  _m.multiplyMatrices(him.object.matrixWorld, local).decompose(_pos, _quat, _scale);
  player.object.position.lerpVectors(standPos, _pos, blend);
  player.object.quaternion.slerpQuaternions(standQuat, _quat, blend);
  player.object.scale.setScalar(1);
}

const SHOT_DISTANCE = 4.6;
const SHOT_HEIGHT = 1.7;

/**
 * A camera "subject" between the two of them, turned so the camera looks at them from the
 * side (both faces in view), a little toward her front. Picks a side where the camera isn't
 * inside a lamp, tree or house: near side, far side, then over his shoulder at her face.
 */
function twoShot(her, him, camera, planet) {
  const shot = { position: new Vector3(), quaternion: new Quaternion(), moving: false };
  const frame = () => {
    shot.position.lerpVectors(her.position, him.position, 0.5);
    surfaceUp(shot.position, _up);
    const along = projectOnTangent(him.position.clone().sub(her.position), _up).normalize();
    return { along, side: new Vector3().crossVectors(_up, along) };
  };
  // choose once: [side weight, along weight] of the camera direction
  const { along, side } = frame();
  const near = Math.sign(camera.position.clone().sub(shot.position).dot(side)) || 1;
  const options = [[near, 0.35], [-near, 0.35], [0.4, 1], [-0.4, 1]];
  const spot = (s, a) => shot.position.clone()
    .addScaledVector(side.clone().multiplyScalar(s).addScaledVector(along, a).normalize(), SHOT_DISTANCE)
    .addScaledVector(_up, SHOT_HEIGHT);
  const [ws, wa] = options.find(([s, a]) => !planet.isViewBlocked(spot(s, a), 1.0)) ?? options[0];

  shot.update = () => {
    const f = frame();
    const behind = f.side.multiplyScalar(ws).addScaledVector(f.along, wa).normalize();
    orientationFromUp(_up, behind.negate(), shot.quaternion); // camera sits on the +Z ("behind") side
  };
  shot.update();
  return shot;
}

/** Puts her down on her feet at `point`, facing `facing`. */
function standAt(player, point, facing) {
  player.carried = false;
  player.position.copy(point);
  player.facing.copy(facing);
  orientationFromUp(surfaceUp(point, _up), facing, player.quaternion);
}

/** Route on walkable ground from where he is to her door (straight line if none is found). */
function routeTo(planet, him, target) {
  return findPath(planet, him.position.clone(), target) ?? [him.position.clone(), target];
}

/**
 * "Take me to today's house": she does a cute namaste, he opens his arms wide (Shah Rukh
 * style), scoops her up and runs along the real paths to today's house (around trees,
 * houses and water), and sets her down right in front of the door.
 */
export async function carryToHouse({ him, player, house, planet, camRig, camera, audio, sparkles, onFrame }) {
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

  // 1. she asks nicely: hands joined, a little bow and hop
  player.facing.copy(projectOnTangent(him.position.clone().sub(player.position), surfaceUp(player.position, _up)).normalize());
  him.face(player.position);
  await wait(0.5); // let the camera swing round first
  her.setPose('namaste');
  gsap.to(her, { headPitch: 0.22, duration: 0.3, yoyo: true, repeat: 1 });
  gsap.to(player, { lift: 0.12, duration: 0.18, yoyo: true, repeat: 3, ease: 'power1.out' });
  audio.sfx('pop');
  await wait(1.3);

  // 2. he opens his arms wide (SRK!)
  hisCh.poseRate = 5;
  hisCh.setPose('srk');
  sparkles.burst(him.position.clone().addScaledVector(surfaceUp(him.position, _up), 1.6), 26, '#ff9ec0', 2.2);
  audio.sfx('success');
  await wait(1.3);

  // 3. steps up and scoops her up
  hisCh.setPose('carry');
  const toHer = player.position.clone().sub(him.position);
  await him.runTo(him.position.clone().addScaledVector(toHer, Math.max(0, 1 - 0.7 / toHer.length())), 2, 0.6);
  him.face(player.position);
  await wait(0.15);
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
  const dropAt = door.clone().addScaledVector(front, 1.45);
  const downQuat = new Quaternion();
  orientationFromUp(surfaceUp(dropAt, _up), front.clone().negate(), downQuat);
  tasks.delete(carryTask);
  const set = { t: 1 };
  tasks.add(() => applyCarry(player, him, local, dropAt, downQuat, set.t));
  await gsap.to(set, { t: 0, duration: 0.7, ease: 'power2.inOut' });
  tasks.clear();
  onFrame(null);
  standAt(player, dropAt, front.clone().negate());
  her.setPose(null);
  camRig.follow = null; // stay on her (in front of the door) while he runs off

  // 6. a little wave, then he runs off home (poof)
  hisCh.setPose(null);
  him.face(player.position);
  hisCh.wave = true;
  await wait(1.1);
  hisCh.wave = false;
  him.speed = 1.6;
  const away = door.clone().addScaledVector(front, 6).addScaledVector(new Vector3().crossVectors(front, surfaceUp(door, _up)), 3);
  await him.runTo(away, RUN_SPEED, 0.9);
  sparkles.burst(him.position.clone().addScaledVector(surfaceUp(him.position, _up), 0.8), 30, '#ffd86b', 2.5);
  him.speed = 0;
  hisCh.poseRate = 9;
  camRig.follow = null;
  gsap.to(camRig, {
    distance: config.camera.distance, height: config.camera.height, lookHeight: 1.2,
    yawOffset: 0, followRate: 1.5, duration: 1,
  });
}

import { Vector3 } from 'three';
import gsap from 'gsap';
import { surfaceUp, projectOnTangent } from '@/math/sphere.js';
import { wait } from '@/utils/async.js';
import { above, twoShot } from './carryHelpers.js';

const _up = new Vector3();

/** Tangent unit vector from a to b. */
const toward = (a, b) => projectOnTangent(b.clone().sub(a), surfaceUp(a, _up)).normalize();

async function walk(him, point, speed = 1.3) {
  him.speed = 0.9;
  await him.runTo(point, speed, 4);
  him.speed = 0;
}

/**
 * Day 10 at the door, instead of running off: they look at each other for a moment, he takes
 * the clip from her hair and picks the lock for her, gives the clip back, and with a little bow
 * sweeps his hand toward the door: "after you". Then he stays by the door.
 * `pick` = false when the house is already acquired (no lock): just the look and the bow.
 */
export async function day10Finale({ him, player, house, planet, camRig, audio, sparkles, pick = true }) {
  const cam = finaleCamera(camRig, player, him, planet, house.frontDir()); // from the open front
  try {
    await scene({ him, player, house, audio, sparkles, pick, cam });
  } finally {
    cam.release();
  }
}

/**
 * Camera for the finale: `twoShot()` frames both of them side-on from whichever side isn't
 * blocked by the house or a tree (re-picked each time, since they move); `onHim()` is the
 * side view of him at the lock.
 */
function finaleCamera(camRig, player, him, planet, prefer) {
  let shot = null;
  const tick = () => shot?.update();
  gsap.ticker.add(tick);
  return {
    twoShot(duration) {
      shot = twoShot(player, him, camRig.camera, planet, prefer);
      camRig.follow = shot;
      gsap.to(camRig, { yawOffset: 0, distance: 4.6, height: 1.7, lookHeight: 1.0, followRate: 4, duration });
    },
    onHim() {
      shot = null;
      camRig.follow = him;
      gsap.to(camRig, { yawOffset: 1.1, distance: 4.2, height: 1.9, lookHeight: 1.0, followRate: 2.5, duration: 1 });
    },
    release() {
      gsap.ticker.remove(tick);
      shot = null;
      camRig.follow = null;
    },
  };
}

async function scene({ him, player, house, audio, sparkles, pick, cam }) {
  const her = player.character;
  const hisCh = him.character;
  const door = house.doorPoint();
  const front = house.frontDir();
  const side = new Vector3().crossVectors(front, surfaceUp(door, _up)).normalize();

  // 1. a quiet moment: facing each other, hearts floating up between them
  player.facing.copy(toward(player.position, him.position));
  him.face(player.position);
  cam.twoShot(1.0); // side-on: both faces, never from behind her
  await wait(0.9);
  gsap.to(her, { headPitch: 0.15, duration: 0.6 }); // a little shy
  for (let i = 0; i < 3; i++) {
    sparkles.burst(player.position.clone().lerp(him.position, 0.5).addScaledVector(_up, 1.5), 12, '#ff9ec0', 1.1);
    await wait(0.9);
  }
  gsap.to(her, { headPitch: 0, duration: 0.4 });

  if (pick) {
    // 2. he gently takes the clip from her hair
    const clip = her.rig.hairClip;
    hisCh.poseRate = 4;
    hisCh.setPose('reach');
    await wait(0.9);
    audio.sfx('unclip');
    await clip.take(hisCh.rig.handR, 0.45);
    hisCh.setPose('look');
    await wait(0.6);

    // 3. to the lock, side-on camera, and he picks it
    const lock = house.door.lock.getWorldPosition(new Vector3());
    const spot = projectOnTangent(lock.clone().sub(door), surfaceUp(door, _up)).add(door).addScaledVector(front, 0.62);
    cam.onHim();
    await walk(him, spot);
    him.face(door.clone().addScaledVector(front, -1));
    hisCh.setPose('pick');
    await gsap.to(hisCh, { tilt: -0.22, headPitch: 0.3, duration: 0.6, ease: 'power2.inOut' });
    gsap.to(hisCh, { jiggle: 1, duration: 0.3 });
    for (const beat of [0.35, 'pin', 0.4, 0.3, 'pin', 0.45, 'pin', 0.3]) {
      if (beat === 'pin') {
        audio.sfx('pin');
        house.door.rattle(1);
        sparkles.burst(lock, 6, '#fff6c2', 0.8);
      } else {
        audio.sfx('scratch');
        await wait(beat);
      }
    }
    await gsap.to(hisCh, { jiggle: 0, duration: 0.2 });
    audio.sfx('lockOpen');
    sparkles.burst(lock, 40, '#ffd86b', 2.8);
    await house.door.popShackle();
    audio.sfx('unlock');
    gsap.to(hisCh, { tilt: 0, headPitch: 0, duration: 0.5 });
    await house.door.dropLock();
    audio.sfx('door');
    await house.door.open();
    house.openedByHim = true; // she just walks in now (no lock to pick)

    // 4. back to her: the clip goes back into her hair (side-on two-shot again)
    await walk(him, player.position.clone().addScaledVector(toward(player.position, him.position), 0.85));
    him.face(player.position);
    cam.twoShot(0.8);
    hisCh.setPose('reach');
    await wait(0.7);
    await clip.putBack(0.45);
    audio.sfx('unclip');
  }

  // 5. steps beside the door and, with a little bow, sweeps his hand toward it: "after you"
  await walk(him, door.clone().addScaledVector(front, 1.3).addScaledVector(side, -1.25));
  him.face(player.position);
  cam.twoShot(1.0); // re-framed: both of them, from the open side, not from behind her
  hisCh.poseRate = 4;
  hisCh.setPose('present');
  await gsap.to(hisCh, { headPitch: 0.25, tilt: -0.12, duration: 0.5, ease: 'power2.out' });
  sparkles.burst(above(him, 1.3), 18, '#ffd86b', 1.6);
  audio.sfx('pop');
  await wait(1.2);
  await gsap.to(hisCh, { headPitch: 0, tilt: 0, duration: 0.4 });
  hisCh.poseRate = 9;
}

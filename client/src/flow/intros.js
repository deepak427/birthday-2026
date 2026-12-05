import { Group, Quaternion } from 'three';
import gsap from 'gsap';
import { createRose, HAIR_ROSE } from '@/entities/Rose.js';
import { appearance } from '@/state/Appearance.js';
import { wait } from '@/utils/async.js';
import { above } from './carryHelpers.js';

/** Days 6-9: she does a cute namaste, he flings his arms wide open (Shah Rukh style). */
export async function namasteIntro({ him, player, audio, sparkles }) {
  const her = player.character;
  her.setPose('namaste');
  gsap.to(her, { headPitch: 0.22, duration: 0.3, yoyo: true, repeat: 1 });
  gsap.to(player, { lift: 0.12, duration: 0.18, yoyo: true, repeat: 3, ease: 'power1.out' });
  audio.sfx('pop');
  await wait(1.3);

  him.character.poseRate = 5;
  him.character.setPose('srk');
  sparkles.burst(above(him, 1.6), 26, '#ff9ec0', 2.2);
  audio.sfx('success');
  await wait(1.3);
}

/**
 * Day 10: he goes down on one knee and holds out a red rose; she's surprised (hands on her
 * cheeks, a little hop), takes it and it goes into her hair, where it stays from now on.
 */
export async function roseIntro({ him, player, audio, sparkles }) {
  const her = player.character;
  const hisCh = him.character;

  // a step closer, then down on one knee
  const toHer = player.position.clone().sub(him.position);
  him.speed = 0.8;
  await him.runTo(him.position.clone().addScaledVector(toHer, Math.max(0, 1 - 1.05 / toHer.length())), 1.4, 0.8);
  him.speed = 0;
  him.face(player.position);
  hisCh.poseRate = 4;
  await gsap.to(hisCh, { kneel: 1, duration: 0.7, ease: 'power2.out' });

  // the rose appears in his hand, held out to her
  const rose = new Group();
  rose.add(createRose());
  rose.scale.setScalar(0.01);
  hisCh.hold(rose);
  hisCh.setPose('offer');
  await wait(0.35);
  gsap.to(rose.scale, { x: 1, y: 1, z: 1, duration: 0.45, ease: 'back.out(3)' });
  audio.sfx('pop');
  sparkles.burst(above(him, 1.0), 20, '#ff6f96', 1.6);
  await wait(0.9);

  // she's surprised
  her.poseRate = 7;
  her.setPose('surprise');
  gsap.to(player, { lift: 0.2, duration: 0.17, yoyo: true, repeat: 1, ease: 'power2.out' });
  gsap.to(her, { headPitch: -0.12, duration: 0.25 });
  audio.sfx('success');
  sparkles.burst(above(player, 1.4), 40, '#ff9ec0', 2.6);
  sparkles.burst(above(player, 1.4), 18, '#ffd86b', 2.0);
  await wait(1.7);

  // she takes it... and it goes into her hair
  her.setPose('hold');
  await wait(0.45);
  her.rig.head.attach(rose); // keeps its place in the world, now moves with her head
  const q0 = rose.quaternion.clone();
  const q1 = new Quaternion().setFromEuler(rose.rotation.clone().set(...HAIR_ROSE.rot));
  const t = { k: 0 };
  hisCh.setPose(null);
  await Promise.all([
    gsap.to(rose.position, { x: HAIR_ROSE.pos[0], y: HAIR_ROSE.pos[1] - 0.26, z: HAIR_ROSE.pos[2], duration: 0.8, ease: 'power2.inOut' }),
    gsap.to(t, { k: 1, duration: 0.8, ease: 'power2.inOut', onUpdate: () => rose.quaternion.slerpQuaternions(q0, q1, t.k) }),
  ]);
  rose.removeFromParent(); // swap the long-stemmed rose for the little one tucked in her hair
  her.setHairRose(true, { animate: true });
  appearance.giveRose();
  sparkles.burst(above(player, 1.45), 26, '#ff6f96', 1.8);
  audio.sfx('pop');

  // a shy, happy little moment, then he gets up
  her.setPose('namaste');
  gsap.to(her, { headPitch: 0.18, duration: 0.4 });
  await wait(1.2);
  her.poseRate = 9;
  await gsap.to(hisCh, { kneel: 0, duration: 0.5, ease: 'power2.inOut' });
  gsap.to(her, { headPitch: 0, duration: 0.3 });
}

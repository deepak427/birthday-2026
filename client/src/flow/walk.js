import { Vector3 } from 'three';
import gsap from 'gsap';
import { surfaceUp, projectOnTangent } from '@/math/sphere.js';

const _up = new Vector3();

/** Walks the player from where she stands to `target` (world point) with the walk animation. */
export function walkTo(player, target, seconds) {
  const from = player.position.clone();
  const dir = target.clone().sub(from);
  projectOnTangent(dir, surfaceUp(from, _up));
  if (dir.lengthSq() > 1e-6) player.facing.copy(dir.normalize());

  const s = { t: 0 };
  player.autoSpeed = 1;
  return gsap
    .to(s, {
      t: 1, duration: seconds, ease: 'none',
      onUpdate: () => player.position.lerpVectors(from, target, s.t),
    })
    .then(() => (player.autoSpeed = null));
}

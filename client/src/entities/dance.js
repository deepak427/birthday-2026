/**
 * A happy party dance on the beat (APT. is ~149 BPM), blended over the normal animation by
 * `blend` (0..1). Two moves take turns every 8 beats:
 *   pump: bounce, alternate fists up, hips swaying, head bobbing
 *   clap: arms out wide on the off-beat, hands together in front on the beat, side steps
 */
const BPS = 149 / 60; // beats per second

const lerp = (a, b, t) => a + (b - a) * t;

export function applyDance(rig, t, blend) {
  const { root, head, legL, legR, armL, armR, kneeL, kneeR } = rig;
  const beat = t * BPS;
  const bounce = Math.abs(Math.sin(beat * Math.PI)); // up between beats, down on them
  const side = Math.sin(beat * Math.PI * 0.5); // -1..1 every 2 beats
  const clapMove = Math.floor(beat / 8) % 2 === 1;

  let rx; let rz; let lx; let lz;
  if (clapMove) {
    const open = (Math.cos(beat * Math.PI * 2) + 1) / 2; // 1 between beats, 0 on the beat
    rx = lerp(1.25, 0.9, open);
    rz = lerp(-0.55, 1.35, open);
    lx = rx;
    lz = -rz;
  } else {
    const up = Math.floor(beat) % 2 === 0;
    rx = up ? 2.9 : 0.5;
    rz = up ? 0.25 : 0.3;
    lx = up ? 0.5 : 2.9;
    lz = up ? -0.3 : -0.25;
  }

  armR.rotation.x = lerp(armR.rotation.x, rx, blend);
  armR.rotation.z = lerp(armR.rotation.z, rz, blend);
  armL.rotation.x = lerp(armL.rotation.x, lx, blend);
  armL.rotation.z = lerp(armL.rotation.z, lz, blend);

  const dip = (1 - bounce) * 0.35; // knees bend on the beat
  legL.rotation.x = lerp(legL.rotation.x, dip + Math.max(0, side) * 0.25, blend);
  legR.rotation.x = lerp(legR.rotation.x, dip + Math.max(0, -side) * 0.25, blend);
  kneeL.rotation.x = lerp(kneeL.rotation.x, -dip * 1.6, blend);
  kneeR.rotation.x = lerp(kneeR.rotation.x, -dip * 1.6, blend);

  root.position.y = lerp(root.position.y, bounce * 0.07 - dip * 0.12, blend);
  // (these rest at 0, so they ease back with the blend)
  root.position.x = (clapMove ? side * 0.12 : 0) * blend;
  root.rotation.y = side * 0.3 * blend;
  root.rotation.z = side * 0.06 * blend;
  head.rotation.x = lerp(head.rotation.x, (1 - bounce) * 0.12 - 0.04, blend);
  head.rotation.z = lerp(head.rotation.z, -side * 0.12, blend);
}

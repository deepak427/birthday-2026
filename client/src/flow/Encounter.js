import gsap from 'gsap';
import { config } from '@/core/config.js';
import { gameState } from '@/state/GameState.js';
import * as outdoor from './outdoor.js';
import { startPartySong } from './partyScene.js';

/**
 * Full sequence for one house visit:
 * walk up -> unlocked: pick the lock with the hair clip / acquired: kick the door open
 * -> walk in -> room (unlocked: puzzle first; acquired: straight to the photo) -> letter etc.
 * -> back outside (walking out, or thrown out gently if she failed).
 */
export class Encounter {
  constructor(deps) {
    Object.assign(this, deps);
  }

  async run(house) {
    const { game, player, camRig, input, fade, prompt } = this;
    const conquered = house.state === 'conquered';
    const ctx = {
      player, house, camRig, scene: this.scene, sparkles: this.sparkles, audio: this.audio,
    };

    input.enabled = false;
    input.clearPresses();
    prompt.hide();
    camRig.forceFollow = true;
    gsap.to(camRig, { distance: 5.5, duration: 1.2 });

    try {
      await outdoor.approachDoor(player, house);
      if (conquered) {
        await outdoor.kickDoor(ctx); // acquired: kick the door to pieces, no question inside
        await outdoor.walkInside(player, house, { brisk: true }); // straight in through the gap
      } else if (house.openedByHim) {
        startPartySong(this.audio); // day 10: the song is already playing inside as she steps in
        await outdoor.walkInside(player, house); // he already picked the lock and opened it
      } else {
        await outdoor.unlockDoor(ctx); // unlocked, not acquired: pick the lock with the clip
        await outdoor.openDoor(house, this.audio);
        await outdoor.walkInside(player, house);
      }

      await fade.out(0.45);
      game.setView('interior');
      await this.session.prepare(house, conquered);
      await fade.in(0.5);
      const outcome = await this.session.play(house, conquered);
      await fade.out(0.5);

      game.setView('world');
      this.session.view.pauseMedia(); // no video playing unseen in the background
      house.door.repair({ open: true }); // a kicked door is whole again (screen is still faded)
      // Always re-applied: after a wrong answer the gold lock is back on the door.
      house.setState(gameState.stateOf(house.day), gameState.unlockAt(house.day));
      this.hud.refresh();

      if (outcome === 'fail') {
        const shown = fade.in(0.4);
        await outdoor.ejected(ctx);
        await shown;
      } else {
        const shown = fade.in(0.5);
        await outdoor.walkOut(player, house);
        await shown;
        if (house.state === 'conquered' && !conquered) {
          this.sparkles.burst(house.marker.group.getWorldPosition(player.position.clone()), 50, '#ff9ec0', 4);
        }
      }
      house.door.close();
    } finally {
      game.setView('world');
      player.autoSpeed = null;
      player.lift = 0;
      house.door.repair(); // never leave a broken door behind, even if something failed
      house.openedByHim = false; // next visit: the usual lock again (if still not acquired)
      const ch = player.character;
      Object.assign(ch, { tilt: 0, jiggle: 0, headPitch: 0, kick: 0, poseRate: 9 });
      ch.setPose(null);
      ch.rig.hairClip?.reset(); // clip always ends up back in her hair
      input.enabled = true;
      input.clearPresses();
      camRig.forceFollow = false;
      gsap.to(camRig, {
        distance: config.camera.distance, height: config.camera.height,
        yawOffset: 0, lookHeight: 1.2, followRate: 1.5, duration: 1.2,
      });
      await fade.in(0.2);
    }
  }
}

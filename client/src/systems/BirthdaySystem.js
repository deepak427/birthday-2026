import { LOOKS } from '@/data/characters.js';
import { gameState } from '@/state/GameState.js';
import { isBirthday } from '@/state/birthday.js';
import { USE_BIRTHDAY_SONG } from '@/data/houses.js';
import { lighting } from '@/rendering/lighting.js';
import { BirthdayDecor } from '@/world/birthday/BirthdayDecor.js';

/**
 * The birthday (6 Dec, by the server clock): party wear for both, the world decorated
 * (banner, cake, bunting, balloons, confetti), optionally the birthday song; and once he's
 * given her the rose, it stays in her hair. Checked every second, so it also switches if the
 * page is open at midnight.
 */
export class BirthdaySystem {
  constructor({ player, companion, audio, planet, scene }) {
    Object.assign(this, { player, companion, audio, planet, scene });
    this.on = null;
    this.timer = 0;
    this.decor = null;
  }

  init() {
    this.#apply();
  }

  update(dt) {
    this.decor?.update(dt, lighting.night.value, this.player);
    this.timer += dt;
    if (this.timer < 1) return;
    this.timer = 0;
    if (!this.companion.busy) this.#apply(); // never swap outfits mid-scene
  }

  #apply() {
    const on = isBirthday();
    if (on !== this.on) {
      this.on = on;
      this.player.character.setLook(on ? LOOKS.herParty : LOOKS.her);
      this.companion.him.character.setLook(on ? LOOKS.himParty : LOOKS.him);
      if (USE_BIRTHDAY_SONG) this.audio.setTrack(on ? 'birthday' : 'normal');
      if (on && !this.decor) this.decor = new BirthdayDecor({ planet: this.planet, scene: this.scene });
    }
    this.player.character.setHairRose(gameState.hasRose);
  }
}

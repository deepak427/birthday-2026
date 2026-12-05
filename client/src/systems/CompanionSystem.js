import { Vector3 } from 'three';
import { gameState } from '@/state/GameState.js';
import { isBirthday } from '@/state/birthday.js';
import { latLonToDir, offsetDir } from '@/math/sphere.js';
import { config } from '@/core/config.js';
import { SPAWN } from '@/data/biomes.js';
import { Companion } from '@/entities/Companion.js';
import { carryToHouse } from '@/flow/carry.js';
import { label } from '@/ui/labels.js';

/** He shows up from this day on (this day included). */
export const COMPANION_FROM_DAY = 6;
const TALK_DISTANCE = 2.6;
const _home = new Vector3();

/**
 * Him, waiting near the start from day 6. Walk up to him and press S: he carries her to
 * today's house (the newest unlocked one). Afterwards he goes back to his spot.
 */
export class CompanionSystem {
  constructor({ planet, player, input, prompt, buttons, camRig, fade, audio, sparkles, houses }) {
    Object.assign(this, { planet, player, input, prompt, buttons, camRig, fade, audio, sparkles, houses });
    this.him = new Companion(planet);
    planet.placeEntity(this.him.object, this.#homeDir(), { yaw: 0 });
    this.busy = false;
    this.waitingAt = null; // day 10: the house he's waiting beside
    this.onFrame = null; // per-frame hook used by the carry scene
    this.showingPrompt = false;
  }

  init() {
    this.#goHome();
  }

  /** A couple of steps beside the spawn point. */
  #homeDir() {
    return offsetDir(latLonToDir(SPAWN.lat, SPAWN.lon), 2.4 / config.planetRadius, 1.9);
  }

  #goHome() {
    _home.copy(this.#homeDir()).multiplyScalar(config.planetRadius);
    const spawn = latLonToDir(SPAWN.lat, SPAWN.lon).multiplyScalar(config.planetRadius);
    this.him.placeAt(_home, spawn.sub(_home).normalize()); // faces where she starts
  }

  /**
   * Today's house = the newest day whose unlock time has come (by the server clock).
   * Not "newest non-locked": an acquired day counts as non-locked even before its date
   * (e.g. acquired while testing), which made ?day=6 pick house 9.
   */
  #todaysHouse() {
    const now = gameState.now();
    let day = 0;
    for (let d = 1; d <= gameState.total; d++) if (gameState.unlockAt(d) <= now) day = d;
    return this.planet.houses.find((h) => h.day === day) ?? null;
  }

  update(dt) {
    const present = gameState.unlockAt(COMPANION_FROM_DAY) <= gameState.now(); // from 2 Dec, by date
    this.him.object.visible = present;
    if (!present) return this.#setPrompt(false);

    this.him.update(dt);
    this.onFrame?.();
    const pressed = this.input.consumePress('carry'); // always drained
    if (this.busy) return;

    // Day 10: he waits by the door until she goes inside or walks off, then goes home.
    if (this.waitingAt) {
      const away = this.him.position.distanceTo(this.player.position) > 16;
      if (this.houses.busy || away) {
        if (away) this.sparkles.burst(this.him.position.clone().multiplyScalar(1.02), 24, '#ffd86b', 2);
        this.waitingAt = null;
        this.#goHome();
      } else {
        this.him.face(this.player.position);
        return this.#setPrompt(false); // no "take me" hint right next to the door
      }
    }
    if (this.houses.busy) return;

    const near = this.him.position.distanceTo(this.player.position) < TALK_DISTANCE;
    if (near && this.input.enabled) {
      this.him.face(this.player.position);
      this.#setPrompt(true);
      if (pressed) this.#carry();
    } else {
      this.#setPrompt(false);
    }
  }

  #setPrompt(on) {
    this.houses.promptLock = on; // keeps the house system from hiding our hint
    this.buttons.show('carry', on);
    if (on) this.prompt.show(`\u{1F496} ${label('carry')}: "Take me to today's house!"`);
    else if (this.showingPrompt) this.prompt.hide();
    this.showingPrompt = on;
  }

  async #carry() {
    const house = this.#todaysHouse();
    if (!house) return;
    const birthday = isBirthday();
    this.busy = true;
    this.houses.busy = true;
    this.#setPrompt(false);
    this.input.enabled = false;
    this.input.clearPresses();
    try {
      await carryToHouse({
        him: this.him, player: this.player, house, planet: this.planet,
        camRig: this.camRig, camera: this.camRig.camera, fade: this.fade,
        audio: this.audio, sparkles: this.sparkles,
        onFrame: (fn) => (this.onFrame = fn),
        rose: birthday && !gameState.hasRose, // the birthday: the rose, once
        finale: birthday, // the birthday: he stays, picks the lock and bows her in
      });
      if (birthday) this.waitingAt = house; // stays by the door
    } catch (err) {
      console.error('[carry] failed', err);
      this.waitingAt = null;
    } finally {
      this.onFrame = null;
      this.player.carried = false;
      this.player.lift = 0;
      Object.assign(this.player.character, { headPitch: 0, poseRate: 9 });
      this.him.character.kneel = 0;
      this.player.character.setPose(null);
      this.camRig.follow = null;
      this.camRig.forceFollow = false;
      this.him.speed = 0;
      this.him.character.setPose(null);
      Object.assign(this.him.character, { tilt: 0, headPitch: 0, jiggle: 0, poseRate: 9 });
      this.player.character.rig.hairClip?.reset(); // the clip always ends up back in her hair
      if (!this.waitingAt) this.#goHome();
      this.input.enabled = true;
      this.input.clearPresses();
      this.houses.busy = false;
      this.busy = false;
    }
  }
}

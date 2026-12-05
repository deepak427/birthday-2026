import { Vector3 } from 'three';
import { gameState } from '@/state/GameState.js';
import { dateLabel, countdownLabel } from '@/utils/timeLabels.js';
import { label } from '@/ui/labels.js';

const SYNC_EVERY = 30; // seconds between server refreshes

const NEAR = 3.0; // distance to the doorway that counts as "at the door"
const _door = new Vector3();
const _front = new Vector3();
const _to = new Vector3();

/** Keeps house states in sync with the calendar and handles walking up to doors. */
export class HouseSystem {
  constructor({ planet, player, input, prompt, hud, encounter }) {
    Object.assign(this, { planet, player, input, prompt, hud, encounter });
    this.busy = false;
    this.timer = 0;
  }

  init() {
    this.houses = this.planet.houses;
    for (const h of this.houses) h.setState(gameState.stateOf(h.day), gameState.unlockAt(h.day));
    this.hud.refresh();
  }

  /** Applies the latest known state to the houses (cheap; runs every second). */
  refresh() {
    for (const h of this.houses) {
      const state = gameState.stateOf(h.day);
      if (state !== h.state) h.setState(state, gameState.unlockAt(h.day));
    }
    this.hud.refresh();
  }

  /** Pulls fresh state from the server (DB), then applies it. */
  async sync() {
    try {
      await gameState.refresh();
    } catch (err) {
      console.warn('[sync] server unreachable, keeping last state', err.message);
    }
    if (!this.busy) this.refresh();
  }

  update(dt) {
    this.timer += dt;
    this.syncTimer = (this.syncTimer ?? 0) + dt;
    if (this.timer > 1) {
      this.timer = 0;
      if (!this.busy) this.refresh();
    }
    if (this.syncTimer > SYNC_EVERY) {
      this.syncTimer = 0;
      if (!this.busy) this.sync();
    }
    this.houses.forEach((h) => h.update(dt));
    if (!this.busy) this.#interact();
  }

  #nearest() {
    const p = this.player.position;
    let best = null;
    for (const house of this.houses) {
      house.doorPoint(_door);
      const dist = _door.distanceTo(p);
      if (dist > NEAR || (best && dist >= best.dist)) continue;
      _to.copy(p).sub(_door).normalize();
      if (_to.dot(house.frontDir(_front)) > 0.2) best = { house, dist };
    }
    return best;
  }

  #interact() {
    // Always drained, never stale. J while holding D (walking right) arrives as 'balm'.
    const confirm = this.input.consumePress('confirm');
    const chord = this.input.consumePress('balm');
    this.input.consumePress('letter');
    const pressed = confirm || chord;
    const near = this.#nearest();
    if (!near) {
      if (!this.promptLock) this.prompt.hide(); // CompanionSystem may be showing its hint
      return;
    }

    const { house } = near;
    if (house.state === 'locked') {
      const at = gameState.unlockAt(house.day);
      const left = countdownLabel(at - gameState.now());
      this.prompt.show(`\u{1F512} Opens ${dateLabel(at)}, 12:00 AM  \u00B7  in ${left}`);
    } else if (house.state === 'available') {
      this.prompt.show(house.openedByHim
        ? `\u{1F496} ${label('confirm')} to go inside`
        : `${label('confirm')} to pick the lock`);
      if (pressed) this.#start(house);
    } else {
      // Acquired: no lock any more, she kicks the door open.
      this.prompt.show(`\u{1F496} ${label('confirm')} to kick the door open`);
      if (pressed) this.#start(house);
    }
  }

  async #start(house) {
    this.busy = true;
    try {
      await this.encounter.run(house);
    } catch (err) {
      console.error('[encounter] failed', err);
    } finally {
      this.busy = false;
      this.input.clearPresses();
      this.sync();
    }
  }
}

import { api, wantsReset } from '@/net/api.js';

/**
 * Client copy of the server's game state. The server decides; this only caches it and
 * keeps time in step with the server clock, so a day opens at midnight IST even if
 * her phone's clock is wrong.
 */
class GameState {
  constructor() {
    this.days = new Map(); // day -> { unlockAt, state }
    this.offset = 0; // serverNow - Date.now()
    this.balmAppliedAt = 0;
    this.hasRose = false;
    this.loaded = false;
  }

  async load() {
    if (wantsReset) await api.resetProgress();
    await this.refresh();
  }

  /** Re-fetches from the server. Keeps the last good state if the network fails. */
  async refresh() {
    const s = await api.state();
    this.offset = s.now - Date.now();
    this.days = new Map(s.days.map((d) => [d.day, { unlockAt: d.unlockAt, state: d.state }]));
    this.hasRose = this.hasRose || s.hasRose; // never taken back once given
    // Local Date.now() time of the last lip balm (server sends its age).
    this.balmAppliedAt = s.balmAgeMs == null ? 0 : Date.now() - s.balmAgeMs;
    this.loaded = true;
  }

  now() {
    return Date.now() + this.offset;
  }

  /** 'locked' | 'available' | 'conquered'. A locked day turns available locally at its time. */
  stateOf(day) {
    const d = this.days.get(day);
    if (!d) return 'locked';
    if (d.state === 'locked' && this.now() >= d.unlockAt) return 'available';
    return d.state;
  }

  unlockAt(day) {
    return this.days.get(day)?.unlockAt ?? Infinity;
  }

  /** Called after the server confirmed a correct answer. */
  markConquered(day) {
    const d = this.days.get(day);
    if (d) d.state = 'conquered';
  }

  get total() {
    return this.days.size;
  }

  get solvedCount() {
    return [...this.days.keys()].filter((d) => this.stateOf(d) === 'conquered').length;
  }

  get openCount() {
    return [...this.days.keys()].filter((d) => this.stateOf(d) !== 'locked').length;
  }
}

export const gameState = new GameState();

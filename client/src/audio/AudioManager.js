import { SFX } from './sfx.js';
import { Music } from './Music.js';
import { isBirthday } from '@/state/birthday.js';
import { USE_BIRTHDAY_SONG } from '@/data/houses.js';

const GESTURES = ['touchend', 'pointerup', 'click', 'keydown'];

/**
 * Synth sound effects plus the background music (see Music.js). Music is preloaded during the
 * loading screen and starts on her first tap/key (browsers block sound before that).
 */
export class AudioManager {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.music = new Music(() => this.ctx);
    this.music.track = USE_BIRTHDAY_SONG && isBirthday() ? 'birthday' : 'normal';
    this.#unlockOnGestures();
  }

  #ensure() {
    if (!this.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext; // older iOS Safari
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.8;
      this.master.connect(this.ctx.destination);
      // iOS unlock: play one silent sample inside the first tap.
      const src = this.ctx.createBufferSource();
      src.buffer = this.ctx.createBuffer(1, 1, 22050);
      src.connect(this.ctx.destination);
      src.start(0);
    }
    if (this.ctx.state === 'suspended' || this.ctx.state === 'interrupted') this.ctx.resume();
  }

  sfx(name) {
    try {
      this.#ensure();
      SFX[name]?.(this.ctx, this.master);
    } catch {
      /* audio unavailable: ignore */
    }
  }

  preloadMusic() {
    return this.music.preload();
  }

  /** Must run inside a tap / key press the first time. Safe to call more than once. */
  startMusic() {
    this.#ensure();
    this.music.start();
  }

  /** 'normal' | 'birthday' (crossfades if music is already playing). */
  setTrack(name) {
    this.music.setTrack(name);
  }

  songTime(name) {
    return this.music.songTime(name);
  }

  /** Resolves `lead` s before the play-once song ends (or after `maxMs` at the latest). */
  untilSongEnd(lead, maxMs) {
    return this.music.untilEnd(lead, maxMs);
  }

  /**
   * Phones only allow sound from a "real" gesture: touchend / pointerup / click / keydown.
   * Every such gesture also re-resumes audio that iOS suspended (calls, lock screen).
   */
  #unlockOnGestures() {
    const unlock = () => {
      this.startMusic();
      if (this.ctx && this.ctx.state !== 'running') this.ctx.resume();
      this.music.resume();
    };
    for (const type of GESTURES) window.addEventListener(type, unlock, { passive: true });
    // Pause while the page is hidden (lock screen, other app), resume on return.
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.music.pause();
      else this.music.resume();
    });
  }
}

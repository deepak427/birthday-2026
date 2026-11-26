import gsap from 'gsap';
import { SFX } from './sfx.js';

const MUSIC_URL = '/assets/audio/bgm.mp3';
const MUSIC_VOLUME = 0.35;
const PRELOAD_TIMEOUT_MS = 6000;
const GESTURES = ['touchend', 'pointerup', 'click', 'keydown'];

/**
 * Synth sound effects plus one looping background song for the whole game.
 * The song is preloaded during the loading screen and starts on her first tap/key
 * (browsers block sound before that). A missing file just stays silent.
 */
export class AudioManager {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.music = null;
    this.musicStarted = false;
    this.#startMusicOnFirstGesture();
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

  /** Downloads the song so it can start instantly. Resolves even if it's missing or slow. */
  preloadMusic() {
    if (this.music) return Promise.resolve();
    const music = new Audio();
    music.loop = true;
    music.preload = 'auto';
    music.playsInline = true;
    music.setAttribute('playsinline', '');
    music.volume = 0;
    this.music = music;
    return new Promise((resolve) => {
      const done = () => {
        clearTimeout(timer);
        resolve();
      };
      const timer = setTimeout(done, PRELOAD_TIMEOUT_MS);
      music.addEventListener('canplaythrough', done, { once: true });
      // iOS doesn't preload media: it fetches a little, then "suspends". Good enough to go on.
      music.addEventListener('suspend', done, { once: true });
      music.addEventListener('loadeddata', done, { once: true });
      music.addEventListener('error', () => {
        console.warn(`[audio] no playable background music at ${MUSIC_URL}`);
        this.music = null;
        done();
      }, { once: true });
      music.src = MUSIC_URL;
      music.load();
    });
  }

  /**
   * Phones only allow sound from a "real" gesture: touchend / pointerup / click / keydown.
   * (pointerdown / touchstart do NOT count on touch screens, which is why it was silent.)
   * Every such gesture also re-resumes audio that iOS suspended (calls, lock screen).
   */
  #startMusicOnFirstGesture() {
    const unlock = () => {
      this.startMusic();
      if (this.ctx && this.ctx.state !== 'running') this.ctx.resume();
      if (this.musicStarted && this.music?.paused && !document.hidden) this.music.play().catch(() => {});
    };
    for (const type of GESTURES) window.addEventListener(type, unlock, { passive: true });

    // Pause the music while the page is hidden (lock screen, other app), resume on return.
    document.addEventListener('visibilitychange', () => {
      if (!this.music || !this.musicStarted) return;
      if (document.hidden) this.music.pause();
      else this.music.play().catch(() => {}); // may need the next tap on iOS; `unlock` covers it
    });
  }

  /**
   * Must run inside a tap / key press the first time (play() is called synchronously there).
   * Safe to call more than once. If the browser still refuses, the next tap retries.
   */
  startMusic() {
    if (this.musicStarted) return;
    this.musicStarted = true;
    this.#ensure();
    if (!this.music) this.preloadMusic(); // normally already preloaded behind the loading screen
    const music = this.music;
    if (!music) return;
    music.play()
      .then(() => gsap.to(music, { volume: MUSIC_VOLUME, duration: 3 })) // iOS ignores volume
      .catch((err) => {
        console.warn('[audio] music could not start yet', err.message);
        this.musicStarted = false;
      });
  }
}

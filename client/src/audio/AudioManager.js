import gsap from 'gsap';
import { SFX } from './sfx.js';

const MUSIC_URL = '/assets/audio/bgm.mp3';
const MUSIC_VOLUME = 0.35;
const PRELOAD_TIMEOUT_MS = 15000;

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
      this.ctx = new AudioContext();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.8;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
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
    music.volume = 0;
    this.music = music;
    return new Promise((resolve) => {
      const done = () => {
        clearTimeout(timer);
        resolve();
      };
      const timer = setTimeout(done, PRELOAD_TIMEOUT_MS);
      music.addEventListener('canplaythrough', done, { once: true });
      music.addEventListener('error', () => {
        console.warn(`[audio] no playable background music at ${MUSIC_URL}`);
        this.music = null;
        done();
      }, { once: true });
      music.src = MUSIC_URL;
      music.load();
    });
  }

  #startMusicOnFirstGesture() {
    const start = () => {
      window.removeEventListener('keydown', start);
      window.removeEventListener('pointerdown', start);
      this.startMusic();
    };
    window.addEventListener('keydown', start);
    window.addEventListener('pointerdown', start);
  }

  /** Must run inside a key press / tap the first time. Safe to call more than once. */
  async startMusic() {
    if (this.musicStarted) return;
    this.musicStarted = true;
    this.#ensure();
    if (!this.music) await this.preloadMusic();
    if (!this.music) return;
    try {
      await this.music.play();
      gsap.to(this.music, { volume: MUSIC_VOLUME, duration: 3 });
    } catch (err) {
      console.warn('[audio] music could not start', err.message);
      this.musicStarted = false;
    }
  }
}

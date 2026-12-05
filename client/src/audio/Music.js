import gsap from 'gsap';

/**
 * Background tracks. `edge`: a real song (not a seamless loop) fades in over its first
 * seconds and out over its last ones. `loop: false` plays it once (the day 10 party song,
 * ~20 s, while he dances).
 */
export const TRACKS = {
  normal: { url: '/assets/audio/bgm.mp3', volume: 0.35, loop: true },
  birthday: { url: '/assets/audio/bgm-day10.mp3', volume: 0.45, loop: false, edge: { in: 2, out: 1.5 } },
  story: { url: '/assets/audio/story.mp3', volume: 0.45, loop: false, edge: { in: 4, out: 4 } },
};
const PRELOAD_TIMEOUT_MS = 6000;
const TICK_MS = 100;

const clamp01 = (v) => Math.min(1, Math.max(0, v));

/**
 * One looping music track at a time. Volume goes through a Web Audio gain node (iOS ignores
 * `audio.volume`), so the song is really low and the fades really happen on iPhones too.
 */
export class Music {
  constructor(getCtx) {
    this.getCtx = getCtx;
    this.track = 'normal';
    this.el = null;
    this.gain = null;
    this.level = 0; // 0..1 overall fade (start, crossfades)
    this.started = false;
    this.timer = null;
  }

  #create(name) {
    const el = new Audio();
    Object.assign(el, { preload: 'auto', playsInline: true, crossOrigin: 'anonymous' });
    el.setAttribute('playsinline', '');
    el.volume = 0;
    this.#load(el, name);
    return el;
  }

  #load(el, name) {
    el.loop = TRACKS[name].loop;
    el.dataset.track = name;
    el.src = TRACKS[name].url;
  }

  /** Downloads the current track. Falls back to the normal one if the birthday song is missing. */
  preload() {
    if (this.el) return Promise.resolve();
    const el = this.#create(this.track);
    this.el = el;
    return new Promise((resolve) => {
      const done = () => {
        clearTimeout(timer);
        resolve();
      };
      const timer = setTimeout(done, PRELOAD_TIMEOUT_MS);
      for (const ev of ['canplaythrough', 'suspend', 'loadeddata']) el.addEventListener(ev, done, { once: true });
      el.addEventListener('error', () => {
        if (this.el !== el) return done();
        console.warn(`[audio] no playable music at ${TRACKS[el.dataset.track].url}`);
        this.el = null;
        if (this.track === 'birthday') {
          this.track = 'normal'; // keep the usual music rather than silence
          this.preload().then(done);
        } else done();
      }, { once: true });
      el.load();
    });
  }

  /** Inside a gesture the first time. Retries on the next gesture if the browser refused. */
  start() {
    if (this.started) return;
    this.started = true;
    if (!this.el) this.preload();
    const el = this.el;
    if (!el) return;
    this.#route(el);
    el.play()
      .then(() => {
        this.#tickStart();
        gsap.to(this, { level: 1, duration: 3, overwrite: true });
      })
      .catch((err) => {
        console.warn('[audio] music could not start yet', err.message);
        this.started = false;
      });
  }

  /** Switch tracks: fade the old one out (`fadeOut` s), then start the new one. */
  setTrack(name, fadeOut = 1.5) {
    if (!TRACKS[name] || name === this.track) return;
    this.track = name;
    const old = this.el;
    if (!this.started) {
      old?.pause();
      this.el = null; // preload()/start() will pick up the new track
      return;
    }
    gsap.to(this, {
      level: 0, duration: fadeOut, overwrite: true,
      onComplete: () => {
        if (!old) {
          this.started = false;
          this.start();
          return;
        }
        // Same element, new song: phones let an element that already played (after her tap)
        // keep playing, and it keeps its Web Audio route. A brand-new one could be blocked.
        old.pause();
        this.#load(old, name);
        old.play()
          .then(() => gsap.to(this, { level: 1, duration: 1.5, overwrite: true }))
          .catch((err) => {
            console.warn(`[audio] could not play ${name}`, err.message);
            if (name !== 'normal') this.setTrack('normal');
          });
      },
    });
  }

  /**
   * Resolves when the current (play-once) track is `lead` seconds from its end, or has ended,
   * failed, or been switched away from; never later than `maxMs` (e.g. sound blocked).
   */
  untilEnd(lead, maxMs) {
    const name = this.track;
    const since = Date.now();
    return new Promise((resolve) => {
      const check = setInterval(() => {
        const el = this.el?.dataset.track === name ? this.el : null;
        const near = el && el.duration > 0 && (el.ended || el.currentTime >= el.duration - lead);
        if (near || this.track !== name || Date.now() - since > maxMs) {
          clearInterval(check);
          resolve();
        }
      }, TICK_MS);
    });
  }

  /** Playback position of track `name` in seconds (null while another track is on). */
  songTime(name) {
    const el = this.el;
    return el && this.track === name && el.dataset.track === name ? el.currentTime : null;
  }

  pause() {
    this.el?.pause();
  }

  resume() {
    if (this.started && this.el?.paused && !this.el.ended && !document.hidden) this.el.play().catch(() => {});
  }

  /** Music element -> gain -> speakers. If Web Audio isn't available, plain volume is used. */
  #route(el) {
    const ctx = this.getCtx();
    this.gain = null;
    if (!ctx) return;
    try {
      const src = ctx.createMediaElementSource(el);
      const gain = ctx.createGain();
      gain.gain.value = 0;
      src.connect(gain).connect(ctx.destination);
      this.gain = gain;
      el.volume = 1;
    } catch (err) {
      console.warn('[audio] using plain volume', err.message);
    }
  }

  /** ~10x a second: track volume x overall fade x song-edge fades. */
  #tickStart() {
    if (this.timer) return;
    this.timer = setInterval(() => {
      const el = this.el;
      if (!el) return;
      const t = TRACKS[el.dataset.track];
      let edge = 1;
      if (t.edge && el.duration > t.edge.in + t.edge.out) {
        edge = clamp01(Math.min(el.currentTime / t.edge.in, (el.duration - el.currentTime) / t.edge.out));
      }
      const v = t.volume * this.level * edge;
      const ctx = this.getCtx();
      if (this.gain && ctx) this.gain.gain.setTargetAtTime(v, ctx.currentTime, 0.08);
      else el.volume = clamp01(v);
    }, TICK_MS);
  }
}
